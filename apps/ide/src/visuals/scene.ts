import { normals, type Triangles } from './solid.ts'

// Draws triangles with plain WebGL. The project has no 3D library, and this needs none.

export type Color = readonly [red: number, green: number, blue: number]

export interface Scene {
  /** Draws every solid in its color. The marked one also shows through what is in front of it. */
  draw(matrix: number[], colors: Color[], marked: number, mark: Color): void
  dispose(): void
}

const VERTEX = `attribute vec3 at; attribute vec3 normal; uniform mat4 view; varying float light;
void main() { gl_Position = view * vec4(at, 1.0); light = 0.74 + 0.3 * dot(normal, normalize(vec3(0.5, 0.35, 0.8))); }`
const FRAGMENT = `precision mediump float; uniform vec4 color; varying float light;
void main() { gl_FragColor = vec4(color.rgb * light * color.a, color.a); }`

/** Undefined where the browser has no WebGL. */
export function createScene(canvas: HTMLCanvasElement, solids: Triangles[]): Scene | undefined {
  const gl = canvas.getContext('webgl', { antialias: true })
  if (!gl) return undefined
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)
    if (!shader) return undefined
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return undefined
  gl.useProgram(program)
  for (const [name, values] of [['at', solids.flat()], ['normal', solids.flatMap(normals)]] as const) {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(values), gl.STATIC_DRAW)
    const place = gl.getAttribLocation(program, name)
    gl.enableVertexAttribArray(place)
    gl.vertexAttribPointer(place, 3, gl.FLOAT, false, 0, 0)
  }
  const view = gl.getUniformLocation(program, 'view')
  const color = gl.getUniformLocation(program, 'color')
  let start = 0
  const ranges = solids.map((triangles) => {
    const range = { start, count: triangles.length / 3 }
    start += range.count
    return range
  })
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  return {
    draw(matrix, colors, marked, mark) {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.uniformMatrix4fv(view, false, matrix)
      const solid = (index: number, [red, green, blue]: Color, alpha: number) => {
        gl.uniform4f(color, red, green, blue, alpha)
        gl.drawArrays(gl.TRIANGLES, ranges[index].start, ranges[index].count)
      }
      gl.enable(gl.DEPTH_TEST)
      solids.forEach((_, i) => solid(i, i === marked ? mark : colors[i], 1))
      if (marked < 0) return
      gl.disable(gl.DEPTH_TEST)
      solid(marked, mark, 0.45)
    },
    dispose: () => gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
