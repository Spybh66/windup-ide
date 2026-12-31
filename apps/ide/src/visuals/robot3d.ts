import { KITBOT_PARTS, type KitbotPart, type Visual } from '@frc-dev-wasm/learn'
import { button, every, html, say, says, slider } from './kit'
import modelFile from './kitbot.bin?url'
import { KITBOT, readModel, type ModelPart } from './kitbotModel.ts'
import { partCode, type PartCode } from './partCode.ts'
import { createScene, type Color, type Scene } from './scene'
import { camera, pick } from './solid.ts'
import type { Drawing } from './index'
import type { World } from './world'

const SIZE = { width: 480, height: 400 }
const READ_DELAY_MS = 600
const THEME: Record<ModelPart['color'] | 'mark', string> = {
  orange: 'var(--vscode-charts-orange)',
  blue: 'var(--vscode-charts-blue)',
  green: 'var(--vscode-charts-green)',
  gray: 'color-mix(in srgb, var(--vscode-foreground) 45%, var(--vscode-editor-background))',
  dark: 'color-mix(in srgb, var(--vscode-foreground) 75%, var(--vscode-editor-background))',
  mark: 'var(--vscode-charts-red)'
}

/** Reads the theme's colors as numbers, through an element that has them and a canvas that turns any form into bytes. */
function themeColors(box: HTMLElement): Record<keyof typeof THEME, Color> {
  const probe = box.appendChild(html('span'))
  const context = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })!
  const read = Object.entries(THEME).map(([name, css]) => {
    probe.style.color = css
    context.fillStyle = getComputedStyle(probe).color
    context.fillRect(0, 0, 1, 1)
    const [red, green, blue] = context.getImageData(0, 0, 1, 1).data
    return [name, [red / 255, green / 255, blue / 255]]
  })
  probe.remove()
  return Object.fromEntries(read) as Record<keyof typeof THEME, Color>
}

/** The KitBot to turn around. A part that is chosen says what it does, its port and its line of code. */
export function robot3d(box: HTMLElement, { words: options }: Visual, world: World): Drawing {
  const parts = KITBOT_PARTS.map((id) => KITBOT.parts[id])
  let meshes = parts.map((part) => part.mesh)
  const canvas = html('canvas')
  Object.assign(canvas, SIZE)
  canvas.setAttribute('aria-hidden', 'true')
  let scene: Scene | undefined
  const view = { turn: 35, tilt: 25, aspect: SIZE.width / SIZE.height }
  let chosen = KITBOT_PARTS.indexOf((options.part ?? 'feeder') as KitbotPart)
  let hovered = -1
  let pointed = -1
  let colors = themeColors(box)
  const draw = () => scene?.draw(camera(view), parts.map((part) => colors[part.color]), hovered >= 0 ? hovered : pointed >= 0 ? pointed : chosen, colors.mark)

  const words = says()
  const port = html('p', 'visual-numbers')
  let code: PartCode | undefined
  const open = button('', () => code?.at && world.open(code.at))
  const list = html('select')
  list.append(...parts.map((part, i) => new Option(part.name, String(i))))
  list.addEventListener('change', () => choose(Number(list.value)))

  let latest = 0
  const readCode = async () => {
    const mine = ++latest
    const project = await world.project().catch(() => undefined)
    if (mine !== latest || !project) return
    code = partCode(parts[chosen].code, project)
    say(port, code.says)
    open.textContent = code.line ? `Show ${code.line}` : ''
    open.style.visibility = code.at ? 'visible' : 'hidden'
  }
  const choose = (index: number) => {
    chosen = index
    list.value = String(index)
    say(words, `${parts[index].name}: ${parts[index].does}`)
    draw()
    void readCode()
  }

  const at = (event: PointerEvent) => {
    const { left, top, width, height } = canvas.getBoundingClientRect()
    return pick(camera(view), meshes, ((event.clientX - left) / width) * 2 - 1, 1 - ((event.clientY - top) / height) * 2)
  }
  let drag: { x: number; y: number; moved: boolean } | undefined
  let looking = 0
  canvas.addEventListener('pointerdown', (event) => {
    drag = { x: event.clientX, y: event.clientY, moved: false }
    canvas.setPointerCapture(event.pointerId)
  })
  canvas.addEventListener('pointermove', (event) => {
    if (!drag) {
      // Once for each picture, however often the pointer reports
      cancelAnimationFrame(looking)
      looking = requestAnimationFrame(() => {
        const under = drag ? -1 : at(event)
        if (under === hovered) return
        hovered = under
        canvas.title = parts[hovered]?.name ?? ''
        draw()
      })
      return
    }
    const [dx, dy] = [event.clientX - drag.x, event.clientY - drag.y]
    if (!drag.moved && Math.hypot(dx, dy) < 4) return
    Object.assign(drag, { x: event.clientX, y: event.clientY, moved: true })
    canvas.classList.add('dragged')
    hovered = -1
    turn.set(Math.round((view.turn = ((((view.turn - dx * 0.7 + 180) % 360) + 360) % 360) - 180)))
    tilt.set(Math.round((view.tilt = Math.max(0, Math.min(85, view.tilt + dy * 0.5)))))
    draw()
  })
  const drop = (event: PointerEvent) => {
    const part = drag && !drag.moved && event.type === 'pointerup' ? at(event) : -1
    drag = undefined
    canvas.classList.remove('dragged')
    if (part >= 0) choose(part)
  }
  canvas.addEventListener('pointerup', drop)
  canvas.addEventListener('pointercancel', drop)
  canvas.addEventListener('pointerleave', () => {
    cancelAnimationFrame(looking)
    hovered = -1
    draw()
  })

  const turn = slider('Turn', { min: -180, max: 180, step: 5, value: view.turn, unit: '\u00B0' }, (value) => ((view.turn = value), draw()))
  const tilt = slider('Tilt', { min: 0, max: 85, step: 5, value: view.tilt, unit: '\u00B0' }, (value) => ((view.tilt = value), draw()))
  const picture = html('div', '', canvas)
  const noPicture = (why: string) => picture.replaceChildren(html('p', 'lesson-note', `${why} The list below still names every part.`))
  canvas.addEventListener('webglcontextlost', () => noPicture('This browser stopped drawing the model.'))
  let disposed = false
  const load = async () => {
    const response = await fetch(modelFile)
    if (!response.ok) throw new Error(`${response.status}`)
    const shapes = readModel(await response.arrayBuffer())
    if (disposed) return
    meshes = KITBOT_PARTS.map((id, i) => [...(shapes[id] ?? []), ...parts[i].mesh])
    scene = createScene(canvas, meshes)
    if (scene) draw()
    else noPicture('This browser cannot draw the model.')
  }
  load().catch(() => disposed || noPicture('The model could not be loaded.'))
  box.append(picture, html('div', 'visual-row', turn, tilt), html('div', 'visual-row', html('label', '', 'Part', list)), words, port, html('div', 'visual-row', open), html('p', 'lesson-note', KITBOT.note))
  choose(chosen)

  let timer = 0
  const stopCode = world.onCodeChange(() => {
    window.clearTimeout(timer)
    timer = window.setTimeout(() => void readCode(), READ_DELAY_MS)
  })
  // The theme can change while the step is open
  const stopTheme = every(1000, () => {
    const now = themeColors(box)
    if (JSON.stringify(now) === JSON.stringify(colors)) return
    colors = now
    draw()
  })
  const indexOf = (part: string | undefined) => KITBOT_PARTS.indexOf(part as KitbotPart)
  return {
    mark(part) {
      pointed = indexOf(part)
      draw()
    },
    choose: (part) => choose(indexOf(part)),
    dispose() {
      disposed = true
      latest = Infinity
      cancelAnimationFrame(looking)
      window.clearTimeout(timer)
      stopCode()
      stopTheme()
      scene?.dispose()
    }
  }
}
