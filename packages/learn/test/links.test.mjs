import assert from 'node:assert/strict'
import { test } from 'node:test'
import { findText, parseLinks, renderMarkdown, textProblems } from '../src/index.ts'

const links = (...lines) => ['```links', ...lines, '```'].join('\n')
const robot = '```visual robot-3d\ndescription: D.\n```'

test('words that point at something become buttons, and the block is not shown', () => {
  const html = renderMarkdown(`The [**big** \`launcher\`][roller] spins.\n\n- See [it][volts].\n\n${links('roller: part launcher', 'volts: code a/Fuel.java launcher.setVolts(1)')}`)
  assert.equal(html, '<p>The <button type="button" class="lesson-word" data-link="roller"><strong>big</strong> <code>launcher</code></button> spins.</p>\n<ul><li>See <button type="button" class="lesson-word" data-link="volts">it</button>.</li></ul>')
})

test('brackets that point at nothing stay text, and markup is escaped', () => {
  assert.equal(renderMarkdown('An [array][other] and `x[a][b]` and [0][1].'), '<p>An [array][other] and <code>x[a][b]</code> and [0][1].</p>')
  assert.equal(renderMarkdown(`[<b>][a] <i>\n\n${links('a: part launcher')}`), '<p><button type="button" class="lesson-word" data-link="a">&lt;b&gt;</button> &lt;i&gt;</p>')
})

test('a code link has a file and a text in it', () => {
  const { links: found, problems } = parseLinks(links('a: code src/A.java int speed = 3;', 'b: part feeder'))
  assert.deepEqual([[...found], problems], [[['a', { kind: 'code', file: 'src/A.java', text: 'int speed = 3;' }], ['b', { kind: 'part', part: 'feeder' }]], []])
})

test('a text is found with other spaces, and its signs are not a pattern', () => {
  const source = 'int a;\nlauncher\n  .setVolts(1.0);'
  assert.deepEqual(findText(source, 'launcher .setVolts(1.0)'), { start: 7, end: 32 })
  assert.equal(findText(source, 'setVolts(1x0)'), undefined)
  assert.equal(findText(source, ' '), undefined)
})

test('mistakes are named', () => {
  const wrong = [
    [`[x][gone]`, /points at gone, which no links block has/],
    [links('a: part launcher'), /the link a is not used/],
    [`[x][a]\n\n${links('a: part launcher')}`, /a points at the part launcher, which no visual of this step has/],
    [`[x][a]\n\n${robot}\n\n${links('a: part arm')}`, /the part arm/],
    [`[x][a]\n\n${links('a: code ../secret x')}`, /line 4: a code link needs a file/],
    [`[x][a]\n\n${links('a: code src/A.java')}`, /line 4: a code link needs a file/],
    [`[x][a]\n\n${links('a: line 12')}`, /line 4: write name: code/],
    [`[x][a]\n\n${links('a: code A.java x', 'a: code A.java y')}`, /line 5: the link a is given twice/]
  ]
  for (const [source, message] of wrong) assert.match(textProblems(source).join('\n'), message, source)
  assert.deepEqual(textProblems(`# A\n\n[x][a] and \`y[b][c]\`\n\n\`\`\`java\nz[d][e]\n\`\`\`\n\n${robot}\n\n${links('a: part gyro')}`), [])
})
