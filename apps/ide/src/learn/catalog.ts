import { lessonProblems, type Lesson } from '@frc-dev-wasm/learn'

// The lessons under /lessons, bundled at build time. scripts/check-lessons.mjs validates the same files in CI.
const lessonFiles = import.meta.glob<Lesson>('../../../../lessons/*/*/lesson.json', { eager: true, import: 'default' })
const trackFiles = import.meta.glob<{ id: string; title: string; lessons: string[] }>('../../../../lessons/*/track.json', { eager: true, import: 'default' })
const stepFiles = import.meta.glob<string>('../../../../lessons/*/*/steps/*.md', { eager: true, query: '?raw', import: 'default' })

export interface CatalogLesson {
  lesson: Lesson
  track: string
  /** The Markdown of a step. */
  text(stepId: string): string
}

/** Every valid lesson, in track order. */
export function catalog(): CatalogLesson[] {
  const out: CatalogLesson[] = []
  for (const [trackPath, track] of Object.entries(trackFiles)) {
    const trackDir = trackPath.slice(0, -'track.json'.length)
    for (const folder of track.lessons) {
      const dir = `${trackDir}${folder}/`
      const lesson = lessonFiles[`${dir}lesson.json`]
      if (!lesson || lessonProblems(lesson).length) continue
      out.push({
        lesson,
        track: track.title,
        text: (stepId) => stepFiles[dir + (lesson.steps.find((step) => step.id === stepId)?.text ?? '')] ?? ''
      })
    }
  }
  return out
}

export const findLesson = (id: string): CatalogLesson | undefined => catalog().find((entry) => entry.lesson.id === id)
