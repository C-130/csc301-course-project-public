// utils/converters.js

import TurndownService from 'turndown'
import { gfm }           from 'turndown-plugin-gfm'
import showdown          from 'showdown'

// — HTML → Markdown —
const turndownService = new TurndownService({
  headingStyle:     'atx',     
  codeBlockStyle:   'fenced',  
  bulletListMarker: '-',       
  emDelimiter:      '*',       
})
turndownService.use(gfm)

// turndownService.addRule('imageHtml', {
//   filter: 'img',
//   replacement: (content, node) => node.outerHTML
// })

turndownService.addRule('blankLine', {
  filter: node => {
    const html = node.innerHTML.trim().toLowerCase();
    return node.nodeName.toLowerCase() === 'p' && (html === '<br>' || html === '');
  },
  replacement: () => '\n\n'
});

turndownService.addRule('inlineStyle', {
  filter: node => {
    const name = node.nodeName.toLowerCase()
    return (name === 'span' || name === 'font') && (
      node.getAttribute('style') !== null || node.getAttribute('color') !== null
    )
  },
  replacement: (content, node) => {
    const styles = []
    const styleAttr = node.getAttribute('style')
    const colorAttr = node.getAttribute('color')
    if (styleAttr) styles.push(styleAttr)
    if (colorAttr) styles.push(`color: ${colorAttr}`)
    const styleString = styles.join('; ')
    return `<span style="${styleString}">${content}</span>`
  }
})

turndownService.addRule('blockquote', {
  filter: 'blockquote',
  replacement: (content) => {
    // prefix each line with >
    const lines = content.trim().split('\n')
    return lines.map(line => `> ${line}`).join('\n') + '\n'
  }
})


/**
 * Convert an HTML string to Markdown
 * @param {string} html
 * @returns {string} markdown
 */
export function htmlToMarkdown(html) {
  return turndownService.turndown(html)
}

// — Markdown → HTML —
const mdConverter = new showdown.Converter({
  tables:       true,  // GFM tables
  strikethrough:true,
  tasklists:    true,
  ghCompatibleHeaderId: true
})

/**
 * Convert a Markdown string back to HTML
 * @param {string} markdown
 * @returns {string} HTML
 */
export function markdownToHtml(markdown) {
  return mdConverter.makeHtml(markdown)
}
