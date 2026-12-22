export interface DescriptionListItem {
  text: string
  nested?: boolean
}

export type DescriptionBlock =
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: DescriptionListItem[] }

// Section labels that appear inline in longer problem descriptions (mostly
// imported hackathon statements). Longest labels are matched first so
// "Expected Outcomes" never gets split into "Expected Outcome" + "s".
const SECTION_LABELS = [
  'Detailed Description',
  'Problem Description',
  'Problem Statement',
  'Functional Requirements',
  'Relevant Stakeholders / Beneficiaries',
  'Impact / Why this problem needs to be solved',
  'Technical Feasibility',
  'Expected Outcomes',
  'Expected Outcome',
  'Expected Solution',
  'Expected Output',
  'Description',
  'Requirements',
  'Deliverables',
  'Features',
  'Solution',
  'Objective',
  'Background',
] as const

const LABEL_DISPLAY: Record<string, string | null> = {
  // The detail page already has a "Problem Description" section heading, so
  // don't repeat it as a sub-heading inside the body.
  'problem description': null,
  'problem statement': null,
  description: null,
  'detailed description': 'Details',
  'expected outcome': 'Expected Outcome',
  'expected outcomes': 'Expected Outcomes',
  'expected solution': 'Expected Solution',
  'expected output': 'Expected Output',
  'technical feasibility': 'Technical Feasibility',
  'functional requirements': 'Functional Requirements',
  'impact / why this problem needs to be solved': 'Why It Matters',
  'relevant stakeholders / beneficiaries': 'Relevant Stakeholders',
  features: 'Features',
  requirements: 'Requirements',
  deliverables: 'Deliverables',
  solution: 'Solution',
  objective: 'Objective',
  background: 'Background',
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

const LABEL_RE = new RegExp(
  `(?:^|\\n|(?<=[.!?])\\s+)(${[...SECTION_LABELS]
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp)
    .join('|')})(?:\\s*:\\s*|\\s+)`,
  'gi'
)

function normalizeDescriptionText(raw: string): string {
  return String(raw ?? '')
    .replace(/\r\n?/g, '\n')
    // Some imported statements use markdown-escaped or Unicode inline bullets.
    .replace(/[ \t]*\\-[ \t]+/g, '\n- ')
    .replace(/[ \t]*\u2022[ \t]*/g, '\n- ')
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

interface RawSection {
  label: string | null
  body: string
}

function splitSections(text: string): RawSection[] {
  const matches = Array.from(text.matchAll(LABEL_RE))
  if (matches.length === 0) return [{ label: null, body: text }]

  const sections: RawSection[] = []
  let cursor = 0
  let pendingLabel: string | null = null

  for (const match of matches) {
    const index = match.index ?? 0
    const body = text.slice(cursor, index).trim()
    if (body) sections.push({ label: pendingLabel, body })
    pendingLabel = match[1] ?? null
    cursor = index + match[0].length
  }

  const tail = text.slice(cursor).trim()
  if (tail) sections.push({ label: pendingLabel, body: tail })
  return sections
}

function splitSentences(text: string): string[] {
  const placeholder = '\u0001'
  // Protect common abbreviations (e.g. "e.g. Soil Grids", "vs. manual") from
  // being treated as sentence ends.
  const protectedText = text.replace(
    /\b(e\.g|i\.e|etc|vs|Mr|Mrs|Ms|Dr|Prof|St|No|Fig|approx)\.(?=\s)/gi,
    (_match, abbr: string) => `${abbr}${placeholder}`
  )
  return protectedText
    .split(/(?<=[.!?])\s+(?=[A-Z0-9"'“”‘(])/)
    .map((sentence) => sentence.split(placeholder).join('.').trim())
    .filter(Boolean)
}

function normalizeListItem(text: string): string {
  let result = text.trim().replace(/;+$/, '').trim()
  // Lists in imported statements are inconsistent about trailing punctuation.
  // Drop a sentence-ending period, but keep abbreviations like "etc.".
  if (/\.$/.test(result) && !/(?:\betc|e\.g|i\.e|vs|Mr|Mrs|Ms|Dr|Prof)\.$/i.test(result)) {
    result = result.slice(0, -1).trim()
  }
  // Capitalize plain lowercase starts while leaving camelCase names (iOS, pH) alone.
  result = result.replace(/^([a-z])(?![A-Z])/, (_match, letter: string) => letter.toUpperCase())
  return result
}

function cleanListItem(text: string): string {
  return normalizeListItem(text.trim().replace(/^and\s+/i, ''))
}

function processSectionBody(body: string): DescriptionBlock[] {
  const blocks: DescriptionBlock[] = []
  const lines = body
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

  let sentenceBuffer: string[] = []
  let sentenceBufferChars = 0
  let listItems: DescriptionListItem[] = []

  const flushParagraph = () => {
    if (sentenceBuffer.length === 0) return
    blocks.push({ type: 'paragraph', text: sentenceBuffer.join(' ') })
    sentenceBuffer = []
    sentenceBufferChars = 0
  }

  const flushList = () => {
    if (listItems.length === 0) return
    blocks.push({ type: 'list', items: listItems })
    listItems = []
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const bullet = /^(?:[-*]|\d+[.)])\s+(.+)$/.exec(line)

    if (bullet) {
      flushParagraph()
      const content = bullet[1].trim()
      // "• Certificate checker that: – Uses OCR – Matches records" style
      // nested bullets use an en dash inside the parent bullet line.
      const nestedParts = content.split(/\s+\u2013\s+/).map((part) => part.trim()).filter(Boolean)
      if (nestedParts.length > 1) {
        listItems.push({ text: cleanListItem(nestedParts[0]) })
        for (const part of nestedParts.slice(1)) {
          listItems.push({ text: cleanListItem(part), nested: true })
        }
      } else {
        listItems.push({ text: cleanListItem(content) })
      }
      continue
    }

    flushList()

    const nextLine = lines[i + 1] ?? ''
    const nextIsBullet = /^(?:[-*]|\d+[.)])\s+/.test(nextLine)
    if (nextIsBullet && line.length <= 80 && !/[.!?:]$/.test(line)) {
      flushParagraph()
      blocks.push({ type: 'heading', text: line.replace(/:\s*$/, '') })
      continue
    }

    for (const sentence of splitSentences(line)) {
      const semicolonCount = (sentence.match(/;/g) ?? []).length
      if (semicolonCount >= 2) {
        flushParagraph()
        const items = sentence
          .split(';')
          .map(cleanListItem)
          .filter(Boolean)
        if (items.length >= 2) {
          blocks.push({ type: 'list', items: items.map((text) => ({ text })) })
          continue
        }
      }

      sentenceBuffer.push(sentence)
      sentenceBufferChars += sentence.length
      if (sentenceBuffer.length >= 3 || sentenceBufferChars >= 320) {
        flushParagraph()
      }
    }

    // Preserve explicit line breaks as paragraph boundaries.
    flushParagraph()
  }

  flushList()
  flushParagraph()
  return blocks
}

function getDisplayLabel(label: string | null): string | null {
  if (!label) return null
  const key = label.toLowerCase().replace(/\s+/g, ' ').trim()
  if (key in LABEL_DISPLAY) return LABEL_DISPLAY[key]
  return label
}

export function parseProblemDescription(raw: string): DescriptionBlock[] {
  const normalized = normalizeDescriptionText(raw)
  if (!normalized) return []

  const blocks: DescriptionBlock[] = []
  for (const section of splitSections(normalized)) {
    const heading = getDisplayLabel(section.label)
    if (heading) blocks.push({ type: 'heading', text: heading })
    blocks.push(...processSectionBody(section.body))
  }
  return blocks
}

// Single-line plain text for card previews and other compact spots.
export function toPlainProblemDescription(raw: string): string {
  return parseProblemDescription(raw)
    .flatMap((block) => {
      if (block.type === 'heading') return []
      if (block.type === 'list') return [block.items.map((item) => item.text).join('; ')]
      return [block.text]
    })
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
}
