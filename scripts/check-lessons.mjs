// Checks every lesson under lessons/: the track file, each lesson.json against the lesson format, and that every
// file a lesson names is there. A lesson's solution folder holds the code a learner ends with, and every source
// check must pass on it. Run by CI, and by `pnpm check-lessons`.
import fs from 'node:fs'
import path from 'node:path'
import { evaluate, findText, lessonProblems, MAX_VIDEO_BYTES, parseLinks, textProblems, visualFiles } from '../packages/learn/src/index.ts'

const readJson = (file) => {
  try {
    return { value: JSON.parse(fs.readFileSync(file, 'utf8')) }
  } catch (error) {
    return { problem: fs.existsSync(file) ? `is not valid JSON: ${error.message}` : 'is missing' }
  }
}

/** Every problem under a lessons folder, each with the file it is in. */
export function checkLessons(root) {
  const problems = []
  const ids = new Map()
  const tracks = fs.existsSync(root) ? fs.readdirSync(root, { withFileTypes: true }).filter((entry) => entry.isDirectory()) : []
  if (tracks.length === 0) problems.push(`${root}: has no tracks`)
  for (const { name: trackName } of tracks) {
    const trackFile = path.join(root, trackName, 'track.json')
    const track = readJson(trackFile)
    if (track.problem) {
      problems.push(`${trackFile}: ${track.problem}`)
      continue
    }
    const { id, title, lessons, shared } = track.value ?? {}
    if (id !== trackName) problems.push(`${trackFile}: id must be the folder name ${trackName}`)
    if (typeof title !== 'string' || !title.trim()) problems.push(`${trackFile}: title must be text`)
    if (shared !== undefined && !(typeof shared === 'string' && fs.existsSync(path.join(root, shared, 'shared')))) problems.push(`${trackFile}: shared must name a track that has a shared folder`)
    // Where the files handed to the learner are: the track's own shared folder, then the one it names
    const sharedFolders = [trackName, ...(typeof shared === 'string' ? [shared] : [])].map((name) => path.join(root, name, 'shared'))
    const listed = Array.isArray(lessons) && lessons.every((l) => typeof l === 'string') ? lessons : []
    if (listed.length === 0) problems.push(`${trackFile}: lessons must list at least one lesson folder`)
    const folders = fs.readdirSync(path.join(root, trackName), { withFileTypes: true }).filter((entry) => entry.isDirectory() && !['shared', 'layouts'].includes(entry.name)).map((entry) => entry.name)
    for (const folder of folders) if (!listed.includes(folder)) problems.push(`${trackFile}: lessons does not list the folder ${folder}`)

    const earlier = new Set()
    // The lesson before, whose finished code the next lesson's checkpoint must be
    let previous
    for (const folder of listed) {
      const lessonFile = path.join(root, trackName, folder, 'lesson.json')
      const lesson = readJson(lessonFile)
      if (lesson.problem) {
        problems.push(`${lessonFile}: ${lesson.problem}`)
        continue
      }
      const found = lessonProblems(lesson.value)
      problems.push(...found.map((problem) => `${lessonFile}: ${problem}`))
      if (found.length) continue
      const value = lesson.value
      if (ids.has(value.id)) problems.push(`${lessonFile}: id ${value.id} is also used by ${ids.get(value.id)}`)
      ids.set(value.id, lessonFile)
      for (const needed of value.prerequisites ?? []) {
        if (!earlier.has(needed)) problems.push(`${lessonFile}: prerequisite ${needed} is not an earlier lesson of this track`)
      }
      earlier.add(value.id)
      const checkpoint = {}
      for (const file of value.checkpoint ?? []) {
        // A file every lesson starts with is kept once, under the track's shared folder
        const stored = [path.join(root, trackName, folder, 'checkpoint', file), ...sharedFolders.map((dir) => path.join(dir, file))].find((candidate) => fs.existsSync(candidate))
        if (stored) checkpoint[file] = fs.readFileSync(stored, 'utf8')
        else problems.push(`${lessonFile}: checkpoint names ${file}, which neither the checkpoint folder nor the track's shared folder has`)
      }
      // A standalone lesson neither continues the lesson before it nor hands its code to the next one
      if (value.standalone) {
        const solution = (file) => path.join(root, trackName, folder, 'solution', file)
        const changed = Object.keys(checkpoint).filter((file) => fs.existsSync(solution(file)) && fs.readFileSync(solution(file), 'utf8') !== checkpoint[file])
        if (!changed.length) problems.push(`${lessonFile}: is standalone, so its solution folder must have a checkpoint file that differs from the checkpoint`)
      }
      if (value.checkpoint && previous && !value.standalone && !previous.standalone) {
        for (const step of previous.steps) {
          for (const check of step.checks ?? []) {
            if (check.type === 'source' && check.file in checkpoint && !evaluate(check, { files: checkpoint }).passed) problems.push(`${lessonFile}: the checkpoint fails a source check of ${previous.id}, step ${step.id}`)
          }
        }
      }
      previous = value
      const media = path.join(root, trackName, folder, 'media')
      const unused = new Set(fs.existsSync(media) ? fs.readdirSync(media) : [])
      for (const file of unused) {
        const { size } = fs.statSync(path.join(media, file))
        if (size > MAX_VIDEO_BYTES) problems.push(`${path.join(media, file)}: is ${(size / 1e6).toFixed(1)} MB, and a video can have ${MAX_VIDEO_BYTES / 1e6} MB`)
      }
      for (const step of value.steps) {
        const textFile = path.join(root, trackName, folder, step.text)
        if (!fs.existsSync(textFile)) problems.push(`${lessonFile}: step ${step.id} names ${step.text}, which is missing`)
        else {
          const text = fs.readFileSync(textFile, 'utf8')
          if (!text.startsWith('# ')) problems.push(`${textFile}: must start with a "# " heading`)
          problems.push(...textProblems(text).map((problem) => `${textFile}: ${problem}`))
          for (const [name, link] of parseLinks(text).links) {
            if (link.kind !== 'code') continue
            // The code a learner has at some point of the lesson
            const stored = [...['solution', 'checkpoint'].map((dir) => path.join(root, trackName, folder, dir)), ...sharedFolders].map((dir) => path.join(dir, link.file)).filter((candidate) => fs.existsSync(candidate))
            if (!stored.length) problems.push(`${textFile}: the link ${name} names ${link.file}, which neither the solution, the checkpoint nor the track's shared folder has`)
            else if (!stored.some((file) => findText(fs.readFileSync(file, 'utf8'), link.text))) problems.push(`${textFile}: the link ${name} looks for "${link.text}", which is not in ${link.file}`)
          }
          for (const file of visualFiles(text)) {
            if (!fs.existsSync(path.join(root, trackName, folder, file))) problems.push(`${textFile}: shows ${file}, which is missing`)
            unused.delete(path.basename(file))
          }
        }
        for (const action of step.actions ?? []) {
          if (action.type === 'add' && !fs.existsSync(path.join(root, trackName, folder, action.from))) problems.push(`${lessonFile}: step ${step.id} adds ${action.from}, which is missing`)
          if (action.type === 'layout') {
            const layoutFile = path.join(root, trackName, 'layouts', `${action.name}.json`)
            const layout = readJson(layoutFile)
            if (layout.problem) problems.push(`${lessonFile}: step ${step.id} opens the layout ${action.name}, and ${layoutFile} ${layout.problem}`)
            // The state AdvantageScope Lite saves and restores
            else if (!Array.isArray(layout.value?.tabs?.tabs) || typeof layout.value.sidebar !== 'object') problems.push(`${layoutFile}: is not an AdvantageScope layout`)
          }
        }
        for (const check of step.checks ?? []) {
          if (check.type !== 'source') continue
          const solution = path.join(root, trackName, folder, 'solution', check.file)
          if (!fs.existsSync(solution)) problems.push(`${lessonFile}: step ${step.id} checks ${check.file}, which the solution folder does not have`)
          else if (!evaluate(check, { files: { [check.file]: fs.readFileSync(solution, 'utf8') } }).passed) problems.push(`${lessonFile}: step ${step.id} has a source check that fails on the solution`)
        }
      }
      for (const file of unused) problems.push(`${path.join(media, file)}: no step shows it`)
    }
  }
  return problems
}

if (import.meta.filename === path.resolve(process.argv[1] ?? '')) {
  const root = path.resolve(import.meta.dirname, '..', 'lessons')
  const problems = checkLessons(root)
  for (const problem of problems) console.error(path.relative(path.dirname(root), problem))
  console.log(problems.length ? `${problems.length} lesson problem${problems.length === 1 ? '' : 's'}` : 'lessons are valid')
  process.exit(problems.length ? 1 : 0)
}
