import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseVisuals, renderMarkdown, textProblems, visualFiles } from '../src/index.ts'

const block = (name, ...lines) => ['```visual ' + name, ...lines, '```'].join('\n')

test('a visual becomes a figure with its description, and code beside it stays code', () => {
  const source = `# A\n\n\`\`\`java\n// visual x-stance\n\`\`\`\n\n${block('x-stance', 'description: A robot is **pushed**.', 'push: 90')}\n\nAfter.`
  const [{ visual, problems, line }] = parseVisuals(source)
  assert.deepEqual([visual.name, visual.numbers, problems, line], ['x-stance', { push: 90 }, [], 7])
  assert.match(renderMarkdown(source), /<\/pre>\n<figure class="lesson-visual" data-visual="0"><figcaption>A robot is <strong>pushed<\/strong>\.<\/figcaption><\/figure>\n<p>After\.<\/p>$/)
})

test('markup in a visual is shown as text', () => {
  const html = renderMarkdown(block('"><script>', 'description: <img src=x onerror=alert(1)>', 'x: <b>'))
  assert.equal(html, '<figure class="lesson-visual" data-visual="0"><figcaption>&lt;img src=x onerror=alert(1)&gt;</figcaption></figure>')
})

test('visuals are numbered alike by the reader and the renderer', () => {
  const source = `${block('x-stance', 'description: One.')}\n\n\`\`\`\ncode\n\`\`\`\n${block('nothing')}\n${block('field-relative', 'description: Three.')}`
  assert.deepEqual(parseVisuals(source).map((v) => v.visual.name), ['x-stance', 'nothing', 'field-relative'])
  assert.deepEqual([...renderMarkdown(source).matchAll(/data-visual="(\d)"/g)].map((m) => m[1]), ['0', '1', '2'])
})

test('steps of a timeline', () => {
  const [{ visual, problems }] = parseVisuals(block('command-timeline', 'description: D.', 'step: Spin up, 1, the launcher turns, the feeder waits', 'step: Feed, 2.5, fuel goes in'))
  assert.deepEqual(problems, [])
  assert.deepEqual(visual.steps, [{ name: 'Spin up', seconds: 1, does: 'the launcher turns, the feeder waits' }, { name: 'Feed', seconds: 2.5, does: 'fuel goes in' }])
})

test('mistakes are named', () => {
  const wrong = [
    [block('spinner', 'description: D.'), /line 1: unknown visual spinner, use one of field-relative/],
    [block('', 'description: D.'), /unknown visual \(no name\)/],
    [block('constructor', 'description: D.'), /unknown visual constructor/],
    [block('x-stance'), /needs a description/],
    [block('x-stance', 'description: D.', 'heading: 3'), /x-stance has no option heading/],
    [block('x-stance', 'description: D.', 'push: left'), /push must be a number/],
    [block('x-stance', 'description: D.', 'push: 1', 'push: 2'), /push is given twice/],
    [block('x-stance', 'description: D.', 'push hard'), /"push hard" is not an option/],
    [block('command-timeline', 'description: D.', 'step: Only one, 1, does a thing'), /needs 2 to 8 lines with step/],
    [block('command-timeline', 'description: D.', 'step: A, soon, x', 'step: B, 1, y', 'step: C, 1, z'), /step must be a name, seconds/]
  ]
  for (const [source, message] of wrong) assert.match(textProblems(source).join('\n'), message, source)
  assert.deepEqual(textProblems('# No visual\n\n```java\nint a;\n```'), [])
})

test('an option that is one of several words', () => {
  assert.deepEqual(parseVisuals(block('robot-3d', 'description: D.', 'part: front-left-wheel'))[0].visual.words, { part: 'front-left-wheel' })
  assert.match(textProblems(block('robot-3d', 'description: D.', 'part: arm')).join(), /part must be one of launcher, intake/)
})

test('a video is a file in the media folder of the lesson', () => {
  const good = block('video', 'description: D.', 'file: media/launch.webm')
  assert.deepEqual([textProblems(good), visualFiles(good)], [[], ['media/launch.webm']])
  for (const file of ['https://example.com/a.webm', 'media/../a.webm', 'media/a.gif', '/media/a.webm']) assert.match(textProblems(block('video', 'description: D.', `file: ${file}`)).join(), /file must be a \.webm or \.mp4 file/, file)
  assert.match(textProblems(block('video', 'description: D.')).join(), /needs a file/)
})
