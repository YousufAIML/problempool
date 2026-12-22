import { describe, expect, it } from 'vitest'
import { parseProblemDescription, toPlainProblemDescription } from './description'

describe('parseProblemDescription', () => {
  it('returns an empty list for blank input', () => {
    expect(parseProblemDescription('   ')).toEqual([])
  })

  it('keeps a short description as one paragraph', () => {
    const blocks = parseProblemDescription(
      'Students in rural areas lack reliable after-class teacher support. Their doubts remain stuck across chat threads.'
    )
    expect(blocks).toEqual([
      {
        type: 'paragraph',
        text: 'Students in rural areas lack reliable after-class teacher support. Their doubts remain stuck across chat threads.',
      },
    ])
  })

  it('splits long prose into readable paragraphs', () => {
    const blocks = parseProblemDescription(
      'First sentence here. Second sentence follows. Third sentence adds detail. Fourth sentence closes the thought.'
    )
    expect(blocks).toHaveLength(2)
    expect(blocks[0]).toEqual({
      type: 'paragraph',
      text: 'First sentence here. Second sentence follows. Third sentence adds detail.',
    })
    expect(blocks[1]).toEqual({
      type: 'paragraph',
      text: 'Fourth sentence closes the thought.',
    })
  })

  it('detects inline section labels and semicolon feature lists', () => {
    const blocks = parseProblemDescription(
      'In many clinics, diet charts are prescribed by hand. Features: scientifically calculated nutrient data for diverse food categories; a dynamic food database of 8,000+ items; automated diet chart generation; and printable reports.'
    )
    expect(blocks).toEqual([
      { type: 'paragraph', text: 'In many clinics, diet charts are prescribed by hand.' },
      { type: 'heading', text: 'Features' },
      {
        type: 'list',
        items: [
          { text: 'Scientifically calculated nutrient data for diverse food categories' },
          { text: 'A dynamic food database of 8,000+ items' },
          { text: 'Automated diet chart generation' },
          { text: 'Printable reports' },
        ],
      },
    ])
  })

  it('handles Description, Expected Outcome and Technical Feasibility labels', () => {
    const blocks = parseProblemDescription(
      'Description Design an IoT waste system. Expected Outcome A prototype device with 90% accuracy. Technical Feasibility Uses affordable sensors and ML models.'
    )
    expect(blocks).toEqual([
      { type: 'paragraph', text: 'Design an IoT waste system.' },
      { type: 'heading', text: 'Expected Outcome' },
      { type: 'paragraph', text: 'A prototype device with 90% accuracy.' },
      { type: 'heading', text: 'Technical Feasibility' },
      { type: 'paragraph', text: 'Uses affordable sensors and ML models.' },
    ])
  })

  it('converts inline Unicode bullets and escaped markdown bullets into a list', () => {
    const blocks = parseProblemDescription(
      'It should detect anomalies such as: \\- Tampered grades or photos \\- Forged seals or signatures • Invalid certificate numbers • Duplicate documents'
    )
    expect(blocks).toEqual([
      { type: 'paragraph', text: 'It should detect anomalies such as:' },
      {
        type: 'list',
        items: [
          { text: 'Tampered grades or photos' },
          { text: 'Forged seals or signatures' },
          { text: 'Invalid certificate numbers' },
          { text: 'Duplicate documents' },
        ],
      },
    ])
  })

  it('handles inline bullets followed by a new section heading', () => {
    const blocks = parseProblemDescription(
      'Farmers need a portal. Expected Outcomes • Enhanced farmer awareness. • Improved risk management.'
    )
    expect(blocks).toEqual([
      { type: 'paragraph', text: 'Farmers need a portal.' },
      { type: 'heading', text: 'Expected Outcomes' },
      {
        type: 'list',
        items: [
          { text: 'Enhanced farmer awareness' },
          { text: 'Improved risk management' },
        ],
      },
    ])
  })

  it('normalizes bullet casing without mangling camelCase or abbreviations', () => {
    const blocks = parseProblemDescription(
      'Features: iOS and Android apps; uses e.g. OCR; supports etc.'
    )
    expect(blocks).toEqual([
      { type: 'heading', text: 'Features' },
      {
        type: 'list',
        items: [
          { text: 'iOS and Android apps' },
          { text: 'Uses e.g. OCR' },
          { text: 'Supports etc.' },
        ],
      },
    ])
  })

  it('handles nested en-dash bullets inside a Unicode bullet', () => {
    const blocks = parseProblemDescription(
      'It includes: • Certificate checker that: – Uses OCR to extract details – Matches against a verified database – Flags mismatches • Alert system'
    )
    expect(blocks).toEqual([
      { type: 'paragraph', text: 'It includes:' },
      {
        type: 'list',
        items: [
          { text: 'Certificate checker that:' },
          { text: 'Uses OCR to extract details', nested: true },
          { text: 'Matches against a verified database', nested: true },
          { text: 'Flags mismatches', nested: true },
          { text: 'Alert system' },
        ],
      },
    ])
  })

  it('does not split sentences inside common abbreviations', () => {
    const blocks = parseProblemDescription(
      'The system can use satellite data (e.g. Soil Grids) or IoT sensors. It also supports local languages.'
    )
    expect(blocks).toEqual([
      {
        type: 'paragraph',
        text: 'The system can use satellite data (e.g. Soil Grids) or IoT sensors. It also supports local languages.',
      },
    ])
  })

  it('treats explicit newlines as paragraph boundaries', () => {
    const blocks = parseProblemDescription('First paragraph.\n\nSecond paragraph.')
    expect(blocks).toEqual([
      { type: 'paragraph', text: 'First paragraph.' },
      { type: 'paragraph', text: 'Second paragraph.' },
    ])
  })
})

describe('toPlainProblemDescription', () => {
  it('drops headings and flattens lists for compact previews', () => {
    const text = toPlainProblemDescription(
      'Description Design an IoT waste system. Expected Outcome A prototype device; a mobile app; incentives for recycling.'
    )
    expect(text).toBe('Design an IoT waste system. A prototype device; A mobile app; Incentives for recycling')
  })
})
