// tests/converters.spec.js
import { describe, it, expect } from 'vitest'
import { htmlToMarkdown, markdownToHtml } from '../converter.js'

describe('Converter Utils', () => {
  it('should have converter functions defined', () => {
    expect(typeof htmlToMarkdown).toBe('function')
    expect(typeof markdownToHtml).toBe('function')
  })

  it('should convert simple HTML to Markdown correctly', () => {
    const html = '<h1>Title</h1><p>Paragraph with <strong>bold</strong> and <em>italic</em>.</p>'
    const md = htmlToMarkdown(html).trim()
    expect(md).toContain('# Title')
    expect(md).toContain('Paragraph with **bold** and _italic_.')
  })

  it('should convert Markdown back to HTML correctly', () => {
    const md = '# Heading\n\nHere is a [link](https://example.com) and `code`.'
    const html = markdownToHtml(md)
    // Showdown may add id attributes to headings in GFM mode
    expect(html).toMatch(/<h1.*?>Heading<\/h1>/)
    expect(html).toContain('<a href="https://example.com">link</a>')
    expect(html).toContain('<code>code</code>')
  })

  it('should round‑trip HTML → Markdown → HTML without losing core content', () => {
    const originalHtml = '<p>Test <a href="https://test.com">link</a> and <em>emphasis</em>.</p>'
    const md = htmlToMarkdown(originalHtml).trim()
    const roundtripHtml = markdownToHtml(md)
    // Markdown should render the link syntax
    expect(md).toBe('Test [link](https://test.com) and _emphasis_.')
    // Round‑trip HTML must contain the original link and emphasis
    expect(roundtripHtml).toContain('<a href="https://test.com">link</a>')
    expect(roundtripHtml).toContain('<em>emphasis</em>')
  })
})
