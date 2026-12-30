import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderMarkdown } from '../src/index.ts'

test('headings, paragraphs, lists and code', () => {
  const html = renderMarkdown('# Title\n\nOne line\nthat wraps.\n\n- first **bold**\n- second `code`\n  continues\n\n```java\nint a = 1 < 2;\n```\n')
  assert.equal(
    html,
    ['<h1>Title</h1>', '<p>One line that wraps.</p>', '<ul><li>first <strong>bold</strong></li><li>second <code>code</code> continues</li></ul>', '<pre><code>int a = 1 &lt; 2;</code></pre>'].join('\n')
  )
})

test('markup in a lesson file is shown as text', () => {
  const html = renderMarkdown('<img src=x onerror=alert(1)>\n\n`<script>` and **<b>**\n\n```\n</code></pre><script>\n```')
  assert.ok(!/<(img|script|b)[ >]/.test(html), html)
  assert.match(html, /&lt;img src=x onerror=alert\(1\)&gt;/)
  assert.match(html, /<code>&lt;script&gt;<\/code>/)
})

test('code keeps its stars, and a list ends at a paragraph', () => {
  assert.equal(renderMarkdown('`a ** b ** c`'), '<p><code>a ** b ** c</code></p>')
  assert.equal(renderMarkdown('- item\nnext'), '<ul><li>item</li></ul>\n<p>next</p>')
  assert.equal(renderMarkdown('```\nunclosed'), '<pre><code>unclosed</code></pre>')
  assert.equal(renderMarkdown(''), '')
})
