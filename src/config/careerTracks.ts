export const CAREER_TRACK_LABELS: Record<string, string> = {
  mern: 'MERN Stack',
  data_science: 'Data Science',
  data_engineering: 'Data Engineering',
  data_analysis: 'Data Analysis',
  coding_practice: 'Coding Practice',
  project_based: 'Project Based',
}

// Tracks users can filter by in the problem library. `project_based` is an
// internal grouping tag and is intentionally hidden from badges and filters.
export const CAREER_TRACK_OPTIONS = [
  { value: 'mern', label: 'MERN Stack' },
  { value: 'data_science', label: 'Data Science' },
  { value: 'data_engineering', label: 'Data Engineering' },
  { value: 'data_analysis', label: 'Data Analysis' },
  { value: 'coding_practice', label: 'Coding Practice' },
] as const
