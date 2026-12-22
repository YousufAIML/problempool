const SITE_URL = 'https://problempool.tech'

export const DEFAULT_TITLE = 'ProblemPool — Real-World Project Ideas for Students, Hackathons & Builders'
export const DEFAULT_DESCRIPTION = '141 curated problem statements across 9 global domains — AgriTech, FinTech, EdTech, HealthTech, GovTech, CleanTech, Logistics, RetailTech, SocialImpact. Get AI build plans with tech stack and MVP roadmap. Built for students, developers, and founders.'

export interface SeoInput {
  title: string
  description?: string
  path?: string
  noindex?: boolean
}

function setMeta(selector: string, attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

export function setSeo({ title, description, path, noindex }: SeoInput) {
  document.title = title

  if (description) {
    setMeta('meta[name="description"]', 'name', 'description', description)
    setMeta('meta[property="og:description"]', 'property', 'og:description', description)
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description)
  }

  setMeta('meta[property="og:title"]', 'property', 'og:title', title)
  setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title)

  if (path !== undefined) {
    const url = `${SITE_URL}${path}`
    setMeta('meta[property="og:url"]', 'property', 'og:url', url)
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.setAttribute('rel', 'canonical')
      document.head.appendChild(canonical)
    }
    canonical.setAttribute('href', url)
  }

  setMeta('meta[name="robots"]', 'name', 'robots', noindex ? 'noindex, follow' : 'index, follow')
}
