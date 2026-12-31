import { evaluate, type CheckResult, type Evidence } from './checks.ts'
import type { Lesson, Step } from './lesson.ts'

// A learner's place in one lesson. Plain data, so it can be stored in the browser and exported as JSON. Every
// function returns a new state.
export interface Progress {
  lesson: string
  version: number
  /** Index of the step on screen. */
  step: number
  /** Ids of the steps whose checks have passed. */
  done: string[]
  /** How many hints are shown, by step id. */
  hints: Record<string, number>
}

export function start(lesson: Lesson): Progress {
  return { lesson: lesson.id, version: lesson.version, step: 0, done: [], hints: {} }
}

export const currentStep = (lesson: Lesson, progress: Progress): Step => lesson.steps[progress.step]

/** A step with no checks is reading only, and counts as done once it is shown. */
export function isStepDone(lesson: Lesson, progress: Progress, index = progress.step): boolean {
  const step = lesson.steps[index]
  return !step.checks?.length || progress.done.includes(step.id)
}

export const isComplete = (lesson: Lesson, progress: Progress): boolean => lesson.steps.every((_, index) => isStepDone(lesson, progress, index))

/** Runs the checks of the step on screen against what the IDE collected. */
export function check(lesson: Lesson, progress: Progress, evidence: Evidence): { progress: Progress; results: CheckResult[]; passed: boolean } {
  const step = currentStep(lesson, progress)
  const results = (step.checks ?? []).map((c) => evaluate(c, evidence))
  const passed = results.every((r) => r.passed)
  const done = passed && !progress.done.includes(step.id) ? [...progress.done, step.id] : progress.done
  return { progress: { ...progress, done }, results, passed }
}

/** Moves on when the step on screen is done. Otherwise the state is returned unchanged. */
export function next(lesson: Lesson, progress: Progress): Progress {
  if (!isStepDone(lesson, progress) || progress.step >= lesson.steps.length - 1) return progress
  return { ...progress, step: progress.step + 1 }
}

export function back(progress: Progress): Progress {
  return progress.step === 0 ? progress : { ...progress, step: progress.step - 1 }
}

/** Shows one more hint of the step on screen. Returns the hints to show. */
export function hint(lesson: Lesson, progress: Progress): { progress: Progress; hints: string[] } {
  const step = currentStep(lesson, progress)
  const all = step.hints ?? []
  const shown = Math.min(all.length, (progress.hints[step.id] ?? 0) + 1)
  return { progress: { ...progress, hints: { ...progress.hints, [step.id]: shown } }, hints: all.slice(0, shown) }
}

/** Forgets that the step on screen was done, for "reset this step". */
export function resetStep(lesson: Lesson, progress: Progress): Progress {
  const id = currentStep(lesson, progress).id
  const { [id]: _, ...hints } = progress.hints
  return { ...progress, done: progress.done.filter((d) => d !== id), hints }
}

/**
 * Fits stored progress to the lesson as it is now. A lesson that changed keeps the steps that still exist, and the
 * learner lands on the first step that is not done. Anything that is not progress for this lesson starts over.
 */
export function restore(lesson: Lesson, saved: unknown): Progress {
  const value = saved as Partial<Progress> | null
  if (!value || typeof value !== 'object' || value.lesson !== lesson.id || !Array.isArray(value.done)) return start(lesson)
  const ids = new Set(lesson.steps.map((s) => s.id))
  const done = value.done.filter((id): id is string => typeof id === 'string' && ids.has(id))
  const hints: Record<string, number> = {}
  if (value.hints && typeof value.hints === 'object') {
    for (const [id, count] of Object.entries(value.hints)) if (ids.has(id) && Number.isInteger(count) && count > 0) hints[id] = count
  }
  const progress: Progress = { lesson: lesson.id, version: lesson.version, step: 0, done, hints }
  if (value.version === lesson.version && Number.isInteger(value.step) && value.step! >= 0 && value.step! < lesson.steps.length) {
    return { ...progress, step: value.step! }
  }
  const firstOpen = lesson.steps.findIndex((_, index) => !isStepDone(lesson, progress, index))
  return { ...progress, step: firstOpen === -1 ? lesson.steps.length - 1 : firstOpen }
}

export type LessonState = 'new' | 'started' | 'done'

/** How far stored progress has taken a lesson, for a list of lessons. Done means every check passed and the last step was reached. */
export function lessonState(lesson: Lesson, saved: unknown): LessonState {
  const value = saved as Partial<Progress> | null
  if (!value || typeof value !== 'object' || value.lesson !== lesson.id) return 'new'
  const progress = restore(lesson, saved)
  if (isComplete(lesson, progress) && progress.step === lesson.steps.length - 1) return 'done'
  return progress.done.length || progress.step > 0 ? 'started' : 'new'
}

const PROGRESS_FORMAT = 'frc-dev-wasm-lesson-progress'

/** The text of a progress file: what a learner has done in each lesson they have started. */
export function exportProgress(saved: Record<string, Progress>, when: Date = new Date()): string {
  return `${JSON.stringify({ format: PROGRESS_FORMAT, version: 1, exported: when.toISOString(), lessons: saved }, null, 2)}\n`
}

/**
 * Reads a progress file. Only lessons this site has are taken, and each is passed through `restore`, so a file that
 * was edited by hand or written for other lesson versions cannot put the lesson view in a state it does not know.
 */
export function importProgress(text: string, lessons: Lesson[]): { progress: Record<string, Progress>; skipped: number } | { problem: string } {
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch {
    return { problem: 'The file is not a progress file: it could not be read as JSON.' }
  }
  const file = value as { format?: unknown; lessons?: unknown } | null
  if (!file || typeof file !== 'object' || file.format !== PROGRESS_FORMAT || !file.lessons || typeof file.lessons !== 'object') return { problem: 'The file is not a lesson progress file.' }
  const known = new Map(lessons.map((lesson) => [lesson.id, lesson]))
  const progress: Record<string, Progress> = {}
  let skipped = 0
  for (const [id, saved] of Object.entries(file.lessons)) {
    const lesson = known.get(id)
    // restore starts a lesson over when the saved value is not for it, which here means the entry is no good
    if (!lesson || (saved as { lesson?: unknown } | null)?.lesson !== id) skipped += 1
    else progress[id] = restore(lesson, saved)
  }
  return { progress, skipped }
}
