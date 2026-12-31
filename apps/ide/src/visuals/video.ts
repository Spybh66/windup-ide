import type { Visual } from '@frc-dev-wasm/learn'
import { html, reducedMotion } from './kit'
import type { World } from './world'

/** A short video from the lesson's folder. It loops without sound, and the browser's controls pause it. */
export function video(box: HTMLElement, { words, description }: Visual, world: World): () => void {
  const element = html('video')
  const failed = () => element.replaceWith(html('p', 'lesson-note', 'This video could not be loaded. The text below says what it shows.'))
  box.append(element)
  const address = world.media(words.file)
  if (!address) {
    failed()
    return () => undefined
  }
  Object.assign(element, { muted: true, loop: true, playsInline: true, controls: true, preload: 'metadata', src: address })
  element.setAttribute('aria-label', description)
  element.addEventListener('error', failed)
  // A browser may refuse to start it. The controls still can
  if (!reducedMotion()) element.play().catch(() => undefined)
  return () => {
    element.removeEventListener('error', failed)
    element.pause()
    element.removeAttribute('src')
    element.load()
  }
}
