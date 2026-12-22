// Minimal, XSS-safe Markdown -> HTML renderer for AI build plans.
// Supports headings, bold/italic, inline code, fenced code blocks, links,
// blockquotes, bullet/numbered lists, horizontal rules and GFM tables.
// Raw HTML from the model is escaped; only <br> inside cells is re-enabled.

export const PLAN_MARKDOWN_CSS = `
.ai-plan-md { font-size: var(--text-sm, 0.875rem); line-height: 1.75; color: var(--color-text, #111827); overflow-wrap: anywhere; }
.ai-plan-md > :first-child { margin-top: 0; }
.ai-plan-md p { margin: 0.45rem 0; }
.ai-plan-md strong { font-weight: 700; color: var(--color-text, inherit); }
.ai-plan-md a { color: var(--color-primary, #2563eb); text-decoration: underline; }
.ai-plan-md code { background: var(--color-surface-2, #f3f4f6); padding: 1px 5px; border-radius: 4px; font-size: 0.85em; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
.ai-plan-md pre { background: var(--color-surface-2, #f3f4f6); border: 1px solid var(--color-border, #e5e7eb); border-radius: 8px; padding: 0.75rem 0.9rem; overflow-x: auto; margin: 0.75rem 0; }
.ai-plan-md pre code { background: transparent; padding: 0; font-size: 0.8rem; }
.ai-plan-md h3.md-h1, .ai-plan-md h3.md-h2 { font-size: var(--text-base, 1rem); font-weight: 800; letter-spacing: -0.01em; margin: 1.35rem 0 0.5rem; color: var(--color-primary, #2563eb); border-bottom: 1px solid var(--color-border, #e5e7eb); padding-bottom: 0.3rem; }
.ai-plan-md h4.md-h3 { font-size: var(--text-sm, 0.9rem); font-weight: 700; margin: 1.05rem 0 0.3rem; color: var(--color-text, #111827); }
.ai-plan-md h5.md-h4 { font-size: var(--text-sm, 0.875rem); font-weight: 600; margin: 0.85rem 0 0.2rem; color: var(--color-text, #111827); }
.ai-plan-md ul, .ai-plan-md ol { margin: 0.4rem 0; padding-left: 1.3rem; }
.ai-plan-md li { margin: 0.25rem 0; padding-left: 0.1rem; }
.ai-plan-md li::marker { color: var(--color-primary, #2563eb); font-weight: 700; }
.ai-plan-md li.md-indent-1 { margin-left: 1rem; }
.ai-plan-md li.md-indent-2 { margin-left: 2rem; }
.ai-plan-md li.md-indent-3 { margin-left: 3rem; }
.ai-plan-md blockquote { border-left: 3px solid var(--color-primary, #2563eb); padding: 0.35rem 0 0.35rem 0.75rem; margin: 0.6rem 0; color: var(--color-text-muted, #6b7280); font-style: italic; font-size: var(--text-xs, 0.8rem); }
.ai-plan-md hr { border: none; border-top: 1px solid var(--color-border, #e5e7eb); margin: 1rem 0; }
.ai-plan-md .md-table-scroll { overflow-x: auto; margin: 0.85rem 0; border: 1px solid var(--color-border, #e5e7eb); border-radius: 10px; -webkit-overflow-scrolling: touch; }
.ai-plan-md .md-table { width: 100%; border-collapse: collapse; font-size: var(--text-xs, 0.78rem); line-height: 1.55; }
.ai-plan-md .md-table.md-table-wide { min-width: 560px; }
.ai-plan-md .md-table th { background: var(--color-surface-2, #f3f4f6); font-weight: 700; text-align: left; padding: 0.55rem 0.65rem; border-bottom: 1px solid var(--color-border, #e5e7eb); color: var(--color-text, #111827); white-space: nowrap; }
.ai-plan-md .md-table td { padding: 0.5rem 0.65rem; border-top: 1px solid var(--color-border, #e5e7eb); vertical-align: top; }
.ai-plan-md .md-table th + th, .ai-plan-md .md-table td + td { border-left: 1px solid var(--color-border, #e5e7eb); }
.ai-plan-md .md-table tbody tr:nth-child(even) { background: rgba(148, 163, 184, 0.08); }
`

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function renderInline(input: string): string {
  // Protect inline code first so bold/italic/link rules don't touch it
  const codeSpans: string[] = []
  let text = input.replace(/`([^`\n]+)`/g, (_m, code: string) => {
    codeSpans.push(`<code>${escapeHtml(code)}</code>`)
    return `\u0000CODE${codeSpans.length - 1}\u0000`
  })

  text = escapeHtml(text)
  // Models often use <br> inside table cells for multi-line lists
  text = text.replace(/&lt;br\s*\/?&gt;/gi, '<br />')

  // Links — only allow http(s)
  text = text.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_m, label: string, url: string) =>
    `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`
  )

  text = text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  text = text.replace(/__(.+?)__/g, '<strong>$1</strong>')
  text = text.replace(/(^|[^*])\*(?!\s)([^*\n]+?)\*(?!\*)/g, '$1<em>$2</em>')

  // eslint-disable-next-line no-control-regex
  text = text.replace(/\u0000CODE(\d+)\u0000/g, (_m, i: string) => codeSpans[Number(i)] ?? '')
  return text
}

type TableAlign = 'left' | 'center' | 'right'

function splitTableRow(line: string): string[] {
  let row = line.trim()
  if (row.startsWith('|')) row = row.slice(1)
  if (row.endsWith('|') && !row.endsWith('\\|')) row = row.slice(0, -1)

  const cells: string[] = []
  let cur = ''
  for (let i = 0; i < row.length; i++) {
    const ch = row[i]
    if (ch === '\\' && row[i + 1] === '|') {
      cur += '|'
      i++
      continue
    }
    if (ch === '|') {
      cells.push(cur.trim())
      cur = ''
      continue
    }
    cur += ch
  }
  cells.push(cur.trim())
  return cells
}

function parseSeparator(line: string): TableAlign[] | null {
  if (!line.includes('|')) return null
  const cells = splitTableRow(line)
  if (!cells.length) return null
  if (!cells.every((c) => /^:?-+:?$/.test(c))) return null
  return cells.map<TableAlign>((c) =>
    c.startsWith(':') && c.endsWith(':') ? 'center' : c.endsWith(':') ? 'right' : 'left'
  )
}

export function markdownToHtml(markdown: string): string {
  if (!markdown) return ''
  const lines = markdown.replace(/\r\n?/g, '\n').split('\n')
  const html: string[] = []
  let i = 0

  const isTableStart = (idx: number): boolean => {
    const cur = lines[idx]?.trim() ?? ''
    if (!cur.includes('|')) return false
    const next = lines[idx + 1]?.trim() ?? ''
    if (parseSeparator(next)) return true
    // Fallback for tables without a separator row
    return cur.startsWith('|') && next.startsWith('|')
  }

  while (i < lines.length) {
    const raw = lines[i]
    const line = raw.trim()

    if (!line) {
      i++
      continue
    }

    // Leaked plan markers (e.g. from older truncated responses)
    if (/^---(?:PLAN:(?:PLACEMENT|HACKATHON|STARTUP)|END)---$/i.test(line)) {
      i++
      continue
    }

    // Fenced code block
    if (line.startsWith('```')) {
      const lang = line.slice(3).trim()
      const buf: string[] = []
      i++
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        buf.push(lines[i])
        i++
      }
      if (i < lines.length) i++
      html.push(
        `<pre><code${lang ? ` class="lang-${escapeHtml(lang)}"` : ''}>${escapeHtml(buf.join('\n'))}</code></pre>`
      )
      continue
    }

    // GFM-style table
    if (isTableStart(i)) {
      const headerCells = splitTableRow(lines[i])
      i++
      let aligns: TableAlign[] = headerCells.map(() => 'left')
      const sep = parseSeparator(lines[i] ?? '')
      if (sep) {
        aligns = sep
        i++
      }

      const bodyRows: string[][] = []
      while (i < lines.length) {
        const t = lines[i].trim()
        if (!t) break
        if (parseSeparator(t)) {
          i++
          continue
        }
        if (!t.startsWith('|') && !(t.includes('|') && splitTableRow(t).length > 1)) break
        bodyRows.push(splitTableRow(t))
        i++
      }
      const cleanBody = bodyRows.filter((r) => !(r.length === 1 && r[0] === ''))
      const cols = Math.max(headerCells.length, ...cleanBody.map((r) => r.length), 1)
      const alignAttr = (ci: number) =>
        aligns[ci] && aligns[ci] !== 'left' ? ` style="text-align:${aligns[ci]}"` : ''

      const wideClass = cols >= 4 ? ' md-table-wide' : ''
      let table = `<div class="md-table-scroll"><table class="md-table${wideClass}"><thead><tr>`
      for (let ci = 0; ci < cols; ci++) {
        table += `<th${alignAttr(ci)}>${renderInline(headerCells[ci] ?? '')}</th>`
      }
      table += '</tr></thead>'
      if (cleanBody.length) {
        table += '<tbody>'
        for (const row of cleanBody) {
          table += '<tr>'
          for (let ci = 0; ci < cols; ci++) {
            table += `<td${alignAttr(ci)}>${renderInline(row[ci] ?? '')}</td>`
          }
          table += '</tr>'
        }
        table += '</tbody>'
      }
      table += '</table></div>'
      html.push(table)
      continue
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line)) {
      html.push('<hr />')
      i++
      continue
    }

    // Headings (# .. ####)
    const heading = raw.match(/^\s{0,3}(#{1,4})\s+(.+)$/)
    if (heading) {
      const level = heading[1].length
      const text = heading[2].replace(/\s+#+\s*$/, '').trim()
      const tag = level <= 2 ? 'h3' : level === 3 ? 'h4' : 'h5'
      html.push(`<${tag} class="md-h${level}">${renderInline(text)}</${tag}>`)
      i++
      continue
    }

    // Blockquote (merge consecutive > lines)
    if (/^\s*>\s?/.test(raw)) {
      const parts: string[] = []
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
        parts.push(lines[i].replace(/^\s*>\s?/, ''))
        i++
      }
      html.push(`<blockquote>${parts.map((p) => renderInline(p)).join('<br />')}</blockquote>`)
      continue
    }

    // Bullet list
    if (/^\s*[*\-•]\s+/.test(raw)) {
      const items: { depth: number; text: string }[] = []
      while (i < lines.length && /^\s*[*\-•]\s+/.test(lines[i])) {
        const m = lines[i].match(/^(\s*)[*\-•]\s+(.*)$/)!
        const depth = Math.min(Math.floor(m[1].replace(/\t/g, '  ').length / 2), 3)
        items.push({ depth, text: m[2] })
        i++
      }
      html.push(
        '<ul>' +
          items
            .map((it) => `<li${it.depth ? ` class="md-indent-${it.depth}"` : ''}>${renderInline(it.text)}</li>`)
            .join('') +
          '</ul>'
      )
      continue
    }

    // Numbered list
    if (/^\s*\d+[.)]\s+/.test(raw)) {
      const items: { depth: number; text: string }[] = []
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
        const m = lines[i].match(/^(\s*)\d+[.)]\s+(.*)$/)!
        const depth = Math.min(Math.floor(m[1].replace(/\t/g, '  ').length / 2), 3)
        items.push({ depth, text: m[2] })
        i++
      }
      html.push(
        '<ol>' +
          items
            .map((it) => `<li${it.depth ? ` class="md-indent-${it.depth}"` : ''}>${renderInline(it.text)}</li>`)
            .join('') +
          '</ol>'
      )
      continue
    }

    // Plain paragraph line
    html.push(`<p>${renderInline(line)}</p>`)
    i++
  }

  return html.join('\n')
}
