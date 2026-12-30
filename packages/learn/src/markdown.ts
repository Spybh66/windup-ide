import { VISUAL_FENCE, parseVisual } from './visuals.ts'

// Turns the Markdown of a lesson step into HTML. It covers what lesson text uses and nothing more: headings,
// paragraphs, bullet and numbered lists, fenced code, inline code, bold and the places of visuals. All text is escaped, so a lesson file cannot put
// markup or script into the page.

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
export const escapeHtml = (text: string): string => text.replace(/[&<>"']/g, (c) => ESCAPES[c])

/** One line of lesson text, with inline code and bold. */
export function renderInline(text: string): string {
  // Code spans first, so that ** inside code stays as typed
  return text
    .split(/(`[^`]+`)/)
    .map((part) =>
      part.length > 2 && part.startsWith('`') && part.endsWith('`')
        ? `<code>${escapeHtml(part.slice(1, -1))}</code>`
        : escapeHtml(part).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    )
    .join('')
}

export function renderMarkdown(source: string): string {
  const lines = source.replace(/\r\n?/g, '\n').split('\n')
  const out: string[] = []
  let paragraph: string[] = []
  let items: string[] | undefined
  let ordered = false
  let visuals = 0

  const endParagraph = () => {
    if (paragraph.length) out.push(`<p>${renderInline(paragraph.join(' '))}</p>`)
    paragraph = []
  }
  const endList = () => {
    const tag = ordered ? 'ol' : 'ul'
    if (items) out.push(`<${tag}>${items.map((item) => `<li>${renderInline(item)}</li>`).join('')}</${tag}>`)
    items = undefined
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (line.startsWith('```')) {
      endParagraph()
      endList()
      const code: string[] = []
      for (i++; i < lines.length && !lines[i].startsWith('```'); i++) code.push(lines[i])
      const fence = VISUAL_FENCE.exec(line)
      if (fence) {
        // The IDE draws into the figure. Until then, and where it cannot, the description stands alone
        const { visual } = parseVisual((fence[1] ?? '').trim(), code)
        out.push(`<figure class="lesson-visual" data-visual="${visuals++}"><figcaption>${renderInline(visual.description)}</figcaption></figure>`)
        continue
      }
      out.push(`<pre><code>${escapeHtml(code.join('\n'))}</code></pre>`)
      continue
    }
    const heading = /^(#{1,3}) (.+)$/.exec(line)
    if (heading) {
      endParagraph()
      endList()
      out.push(`<h${heading[1].length}>${renderInline(heading[2])}</h${heading[1].length}>`)
    } else if (line.startsWith('- ') || /^\d{1,2}\. /.test(line)) {
      endParagraph()
      const numbered = !line.startsWith('- ')
      // A bullet after a numbered item, or the reverse, starts a new list
      if (items && numbered !== ordered) endList()
      ordered = numbered
      ;(items ??= []).push(line.replace(/^(- |\d{1,2}\. )/, ''))
    } else if (line.trim() === '') {
      endParagraph()
      endList()
    } else if (items && /^\s+\S/.test(line)) {
      // An indented line continues the bullet above it
      items[items.length - 1] += ` ${line.trim()}`
    } else {
      endList()
      paragraph.push(line.trim())
    }
  }
  endParagraph()
  endList()
  return out.join('\n')
}
