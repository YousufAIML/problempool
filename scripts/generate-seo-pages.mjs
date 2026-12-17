// Generates static route-level HTML files with unique titles, descriptions,
// and canonical URLs so search crawlers see accurate metadata without JS.
import fs from 'node:fs'
import path from 'node:path'

const distDir = path.resolve('dist')
const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8')

const SITE_URL = 'https://problempool.tech'

const pages = [
  {
    route: 'problems',
    path: '/problems',
    title: 'Problem Library — 146 Real-World Project Ideas | ProblemPool',
    description:
      'Browse 146 curated problem statements across 9 global domains — AgriTech, FinTech, EdTech, HealthTech, GovTech, CleanTech, Logistics, RetailTech and SocialImpact — with AI build plans for portfolio projects, hackathons and startups.',
  },
  {
    route: 'submit',
    path: '/submit',
    title: 'Submit a Problem — ProblemPool',
    description:
      'Found a real problem worth solving? Submit it to ProblemPool to get an AI validation score and share it with builders worldwide.',
  },
  {
    route: 'privacy',
    path: '/privacy',
    title: 'Privacy Policy — ProblemPool',
    description:
      'Learn how ProblemPool collects, uses, and protects your data, including AI processing, cookies, and third-party services.',
  },
  {
    route: 'terms',
    path: '/terms',
    title: 'Terms of Service — ProblemPool',
    description:
      'Read the terms and conditions for using ProblemPool, including acceptable use, user submissions, and AI-generated content.',
  },
]

function escapeHtml(str) {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function replaceMeta(html, selectorPattern, content) {
  const escaped = escapeHtml(content)
  const re = new RegExp(`(<meta\\s+${selectorPattern}\\s+content=")[^"]*(")`)
  if (!re.test(html)) throw new Error(`Meta tag not found: ${selectorPattern}`)
  return html.replace(re, `$1${escaped}$2`)
}

function buildPage({ path: routePath, title, description }) {
  const escTitle = escapeHtml(title)
  const escDesc = escapeHtml(description)
  const url = `${SITE_URL}${routePath}`

  let html = indexHtml
  html = html.replace(/<title>.*?<\/title>/s, `<title>${escTitle}</title>`)
  html = replaceMeta(html, 'name="description"', description)
  html = replaceMeta(html, 'property="og:title"', title)
  html = replaceMeta(html, 'property="og:description"', description)
  html = replaceMeta(html, 'property="og:url"', url)
  html = replaceMeta(html, 'name="twitter:title"', title)
  html = replaceMeta(html, 'name="twitter:description"', description)
  html = html.replace(/(<link\s+rel="canonical"\s+href=")[^"]*(")/, `$1${url}$2`)
  return html
}

for (const page of pages) {
  const dir = path.join(distDir, page.route)
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, 'index.html'), buildPage(page), 'utf8')
  console.log(`SEO page generated: dist/${page.route}/index.html`)
}
