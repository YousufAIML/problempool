// Generates static route-level and per-problem HTML files with unique titles,
// descriptions, canonical URLs, and share metadata so crawlers and social
// scrapers see accurate content without executing JS. Also writes the full
// sitemap, including every approved problem.
import fs from 'node:fs'
import path from 'node:path'

const distDir = path.resolve('dist')
const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8')

const SITE_URL = 'https://problempool.tech'
// Bump when the static route copy/meta changes.
const STATIC_LASTMOD = '2026-12-22'
const FALLBACK_PROBLEM_COUNT = 141

function loadEnvFile(file) {
  if (!fs.existsSync(file)) return {}
  const out = {}
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eq = trimmed.indexOf('=')
    if (eq === -1) continue
    let value = trimmed.slice(eq + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    out[trimmed.slice(0, eq).trim()] = value
  }
  return out
}

function getEnv(name) {
  if (process.env[name]) return process.env[name]
  const local = loadEnvFile('.env.local')
  if (local[name]) return local[name]
  const base = loadEnvFile('.env')
  return base[name]
}

function cleanText(value) {
  return String(value ?? '')
    .replace(/\s+/g, ' ')
    .trim()
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function escapeXml(str) {
  return escapeHtml(str).replaceAll('&#39;', '&apos;')
}

function replaceMeta(html, selectorPattern, content) {
  const escaped = escapeHtml(content)
  const re = new RegExp(`(<meta\\s+${selectorPattern}\\s+content=")[^"]*(")`)
  if (!re.test(html)) throw new Error(`Meta tag not found: ${selectorPattern}`)
  return html.replace(re, (_match, prefix, suffix) => `${prefix}${escaped}${suffix}`)
}

function replaceCanonical(html, url) {
  const re = /(<link\s+rel="canonical"\s+href=")[^"]*(")/
  if (!re.test(html)) throw new Error('Canonical link not found')
  return html.replace(re, (_match, prefix, suffix) => `${prefix}${escapeHtml(url)}${suffix}`)
}

function buildPage({ routePath, title, description, ogType = 'website', structuredData }) {
  const escTitle = escapeHtml(title)
  const url = `${SITE_URL}${routePath}`

  let html = indexHtml
  html = html.replace(/<title>.*?<\/title>/s, `<title>${escTitle}</title>`)
  html = replaceMeta(html, 'name="description"', description)
  html = replaceMeta(html, 'property="og:type"', ogType)
  html = replaceMeta(html, 'property="og:title"', title)
  html = replaceMeta(html, 'property="og:description"', description)
  html = replaceMeta(html, 'property="og:url"', url)
  html = replaceMeta(html, 'name="twitter:title"', title)
  html = replaceMeta(html, 'name="twitter:description"', description)
  html = replaceCanonical(html, url)

  if (structuredData) {
    const json = JSON.stringify(structuredData).replace(/</g, '\\u003c')
    html = html.replace(
      '</head>',
      `  <script type="application/ld+json" data-page-structured-data>\n${json}\n  </script>\n  </head>`
    )
  }

  return html
}

function buildProblemDescription(problem) {
  const clean = cleanText(problem.description)
  if (!clean) return `Explore ${cleanText(problem.title)} — a real-world problem statement on ProblemPool.`
  return clean.length > 155 ? `${clean.slice(0, 152)}...` : clean
}

function buildProblemStructuredData(problem, description) {
  const url = `${SITE_URL}/problems/${problem.id}`
  const published = problem.created_at || STATIC_LASTMOD
  const domainName = cleanText(problem.domain?.name)
  const article = {
    '@type': 'Article',
    '@id': `${url}#article`,
    headline: cleanText(problem.title),
    description,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    datePublished: published,
    dateModified: published,
    author: { '@type': 'Organization', name: 'ProblemPool', url: SITE_URL },
    publisher: {
      '@type': 'Organization',
      name: 'ProblemPool',
      url: SITE_URL,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo-512.svg` },
    },
    image: `${SITE_URL}/og-image.png`,
    isPartOf: { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: 'ProblemPool', url: SITE_URL },
  }
  if (domainName) article.articleSection = domainName

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Problems', item: `${SITE_URL}/problems` },
          { '@type': 'ListItem', position: 3, name: cleanText(problem.title), item: url },
        ],
      },
      article,
    ],
  }
}

function buildStaticPages(problemCount) {
  return [
    {
      route: 'problems',
      path: '/problems',
      title: `Problem Library — ${problemCount} Real-World Project Ideas | ProblemPool`,
      description: `Browse ${problemCount} curated problem statements across 9 global domains — AgriTech, FinTech, EdTech, HealthTech, GovTech, CleanTech, Logistics, RetailTech and SocialImpact — with AI build plans for portfolio projects, hackathons and startups.`,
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
}

async function fetchApprovedProblems() {
  const supabaseUrl = (getEnv('VITE_SUPABASE_URL') || '').replace(/\/+$/, '')
  const anonKey = getEnv('VITE_SUPABASE_ANON_KEY') || ''
  if (!supabaseUrl || !anonKey) {
    console.warn(
      'SEO: VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY not set — skipping per-problem pages and problem sitemap entries.'
    )
    return { problems: [], fetched: false }
  }

  try {
    const select = 'id,title,description,created_at,domain:domains(name)'
    const query =
      `select=${encodeURIComponent(select)}` +
      '&is_approved=eq.true&order=created_at.desc&limit=1000'
    const resp = await fetch(`${supabaseUrl}/rest/v1/problems?${query}`, {
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
      },
    })
    if (!resp.ok) {
      console.warn(`SEO: failed to fetch approved problems (HTTP ${resp.status}) — skipping per-problem pages.`)
      return { problems: [], fetched: false }
    }
    const rows = await resp.json()
    if (!Array.isArray(rows)) {
      console.warn('SEO: unexpected problems response — skipping per-problem pages.')
      return { problems: [], fetched: false }
    }
    const problems = rows.filter(
      (p) =>
        p &&
        typeof p.id === 'string' &&
        /^[A-Za-z0-9_-]+$/.test(p.id) &&
        typeof p.title === 'string' &&
        p.title.trim()
    )
    return { problems, fetched: true }
  } catch (err) {
    console.warn(`SEO: error fetching approved problems (${err?.message || err}) — skipping per-problem pages.`)
    return { problems: [], fetched: false }
  }
}

function formatLastmod(value, fallback = STATIC_LASTMOD) {
  if (!value) return fallback
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? fallback : date.toISOString().slice(0, 10)
}

function buildSitemap(problems) {
  const entries = [
    { loc: '/', lastmod: STATIC_LASTMOD, changefreq: 'daily', priority: '1.0' },
    { loc: '/problems', lastmod: STATIC_LASTMOD, changefreq: 'daily', priority: '0.9' },
    { loc: '/submit', lastmod: STATIC_LASTMOD, changefreq: 'monthly', priority: '0.6' },
    { loc: '/privacy', lastmod: STATIC_LASTMOD, changefreq: 'yearly', priority: '0.3' },
    { loc: '/terms', lastmod: STATIC_LASTMOD, changefreq: 'yearly', priority: '0.3' },
    ...problems.map((problem) => ({
      loc: `/problems/${problem.id}`,
      lastmod: formatLastmod(problem.created_at),
      changefreq: 'weekly',
      priority: '0.7',
    })),
  ]

  const urls = entries
    .map(
      (entry) => `  <url>
    <loc>${escapeXml(`${SITE_URL}${entry.loc}`)}</loc>
    <lastmod>${entry.lastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
    )
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`
}

function updateHomepageCount(html, count) {
  return html
    .replace(/\b\d+ curated problem statements/g, `${count} curated problem statements`)
    .replace(/\b\d+ curated real-world problem statements/g, `${count} curated real-world problem statements`)
}

const { problems, fetched } = await fetchApprovedProblems()
const problemCount = problems.length > 0 ? String(problems.length) : String(FALLBACK_PROBLEM_COUNT)
const pages = buildStaticPages(problemCount)

if (fetched) {
  fs.writeFileSync(path.join(distDir, 'index.html'), updateHomepageCount(indexHtml, problemCount), 'utf8')
}

for (const page of pages) {
  const dir = path.join(distDir, page.route)
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, 'index.html'), buildPage({ ...page, routePath: page.path }), 'utf8')
  console.log(`SEO page generated: dist/${page.route}/index.html`)
}

for (const problem of problems) {
  const title = `${cleanText(problem.title)} — ProblemPool`
  const description = buildProblemDescription(problem)
  const html = buildPage({
    routePath: `/problems/${problem.id}`,
    title,
    description,
    ogType: 'article',
    structuredData: buildProblemStructuredData(problem, description),
  })
  const dir = path.join(distDir, 'problems', problem.id)
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf8')
}
console.log(
  fetched
    ? `SEO problem pages generated: ${problems.length}`
    : 'SEO problem pages skipped (approved problems unavailable at build time)'
)

fs.writeFileSync(path.join(distDir, 'sitemap.xml'), buildSitemap(problems), 'utf8')
console.log(`Sitemap generated: dist/sitemap.xml (${pages.length + 1 + problems.length} URLs)`)
