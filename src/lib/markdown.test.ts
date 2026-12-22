import { describe, expect, it } from 'vitest'
import { escapeHtml, markdownToHtml } from './markdown'

describe('escapeHtml', () => {
  it('escapes all HTML metacharacters', () => {
    expect(escapeHtml(`<img src="x" onerror='alert(1)'>&`)).toBe(
      '&lt;img src=&quot;x&quot; onerror=&#39;alert(1)&#39;&gt;&amp;'
    )
  })
})

describe('markdownToHtml', () => {
  it('renders common markdown blocks', () => {
    const html = markdownToHtml('# Title\n\n**Bold** and `code`\n\n- one\n- two')
    expect(html).toContain('<h3 class="md-h1">Title</h3>')
    expect(html).toContain('<strong>Bold</strong>')
    expect(html).toContain('<code>code</code>')
    expect(html).toContain('<li>one</li>')
  })

  it('escapes raw HTML and script payloads', () => {
    const html = markdownToHtml('<script>alert("xss")</script>\n\n<img src=x onerror=alert(1)>')
    expect(html).not.toContain('<script>')
    expect(html).not.toContain('<img')
    expect(html).toContain('&lt;script&gt;')
  })

  it('only linkifies http(s) urls', () => {
    const html = markdownToHtml('[safe](https://example.com) [bad](javascript:alert(1))')
    expect(html).toContain(
      '<a href="https://example.com" target="_blank" rel="noopener noreferrer">safe</a>'
    )
    expect(html).not.toContain('href="javascript:')
  })

  it('renders GFM tables', () => {
    const html = markdownToHtml('| Name | Value |\n| --- | :---: |\n| A | 1 |')
    expect(html).toContain('<table class="md-table">')
    expect(html).toContain('style="text-align:center"')
  })
})
