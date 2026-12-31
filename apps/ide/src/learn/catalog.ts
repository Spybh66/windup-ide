import { lessonProblems, type Lesson } from '@frc-dev-wasm/learn'

// The lessons under /lessons, bundled at build time. scripts/check-lessons.mjs validates the same files in CI.
const lessonFiles = import.meta.glob<Lesson>('../../../../lessons/*/*/lesson.json', { eager: true, import: 'default' })
const trackFiles = import.meta.glob<{ id: string; title: string; lessons: string[]; /** Another track whose shared folder this one uses too */ shared?: string }>('../../../../lessons/*/track.json', { eager: true, import: 'default' })
const stepFiles = import.meta.glob<string>('../../../../lessons/*/*/steps/*.md', { eager: true, query: '?raw', import: 'default' })
const checkpointFiles = import.meta.glob<string>('../../../../lessons/*/*/checkpoint/**', { eager: true, query: '?raw', import: 'default' })
// Files every lesson of a track starts with, kept once under the track's shared folder
const sharedFiles = import.meta.glob<string>('../../../../lessons/*/shared/**', { eager: true, query: '?raw', import: 'default' })
// AdvantageScope layouts, for the layout action
const layoutFiles = import.meta.glob<object>('../../../../lessons/*/layouts/*.json', { eager: true, import: 'default' })
// Only their addresses are bundled. A video loads when its step is shown
const mediaFiles = import.meta.glob<string>('../../../../lessons/*/*/media/*.{webm,mp4}', { eager: true, query: '?url', import: 'default' })
const solutionFiles = import.meta.glob<string>('../../../../lessons/*/*/solution/**', { eager: true, query: '?raw', import: 'default' })
const starterFiles = import.meta.glob<string>('../../../../lessons/*/*/starter/**', { eager: true, query: '?raw', import: 'default' })

export interface CatalogLesson {
  lesson: Lesson
  track: string
  /** The Markdown of a step. */
  text(stepId: string): string
  /** The contents of a file in the lesson's starter folder, named as `starter/...`. */
  starter(from: string): string | undefined
  /** The contents of a project file as it stands when the lesson starts. */
  checkpoint(file: string): string | undefined
  /** The contents of a project file as it stands when the lesson is finished, for the files the lesson changes. */
  solution(file: string): string | undefined
  /** Whether a checkpoint file comes from a shared folder: code handed to the learner, the same in every lesson. */
  shared(file: string): boolean
  /** An AdvantageScope layout of the track. */
  layout(name: string): object | undefined
  /** The address of a video in the lesson's folder, named as `media/...`. */
  media(file: string): string | undefined
}

/** Every valid lesson, in track order. */
export function catalog(): CatalogLesson[] {
  const out: CatalogLesson[] = []
  for (const [trackPath, track] of Object.entries(trackFiles)) {
    const trackDir = trackPath.slice(0, -'track.json'.length)
    const handedOut = (file: string) => sharedFiles[`${trackDir}shared/${file}`] ?? (track.shared && sharedFiles[`../../../../lessons/${track.shared}/shared/${file}`])
    for (const folder of track.lessons) {
      const dir = `${trackDir}${folder}/`
      const lesson = lessonFiles[`${dir}lesson.json`]
      if (!lesson || lessonProblems(lesson).length) continue
      out.push({
        lesson,
        track: track.title,
        text: (stepId) => stepFiles[dir + (lesson.steps.find((step) => step.id === stepId)?.text ?? '')] ?? '',
        starter: (from) => starterFiles[dir + from],
        checkpoint: (file) => checkpointFiles[`${dir}checkpoint/${file}`] ?? handedOut(file),
        solution: (file) => solutionFiles[`${dir}solution/${file}`],
        shared: (file) => checkpointFiles[`${dir}checkpoint/${file}`] === undefined && handedOut(file) !== undefined,
        layout: (name) => layoutFiles[`${trackDir}layouts/${name}.json`],
        media: (file) => mediaFiles[dir + file]
      })
    }
  }
  return out
}

export const findLesson = (id: string): CatalogLesson | undefined => catalog().find((entry) => entry.lesson.id === id)
