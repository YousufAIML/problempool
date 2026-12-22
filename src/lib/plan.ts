export type BuildContext = 'placement' | 'hackathon' | 'startup'

const PLAN_MARKERS: Record<BuildContext, string> = {
  placement: '---PLAN:PLACEMENT---',
  hackathon: '---PLAN:HACKATHON---',
  startup: '---PLAN:STARTUP---',
}

const PLAN_BOUNDARIES = [
  '---PLAN:PLACEMENT---',
  '---PLAN:HACKATHON---',
  '---PLAN:STARTUP---',
  '---END---',
]

export function getPlanForContext(content: string, context: string): string {
  const startMarker = PLAN_MARKERS[context as BuildContext]
  if (!startMarker) return content
  const start = content.indexOf(startMarker)
  // Missing section (e.g. truncated response) — return empty so the UI can
  // show a regenerate prompt instead of dumping all sections raw.
  if (start === -1) return ''

  const planStart = start + startMarker.length

  // Find the nearest section boundary after planStart (next marker or ---END---)
  let end = content.length
  for (const marker of PLAN_BOUNDARIES) {
    const idx = content.indexOf(marker, planStart)
    if (idx !== -1 && idx < end) end = idx
  }
  return content.slice(planStart, end).trim()
}
