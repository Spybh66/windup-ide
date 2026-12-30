// The Driver Station's state rules, its bridge messages and keyboard driving.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { DISABLED, DsKeys, KeyboardJoystick, describe, dsMessage, formatElapsed, gamepadMessage, isDriveKey, practicePhase, practiceSeconds, reduce, sameJoystick, tunableNumbers } from '../src/driverstation/core.ts'

test('enable, disable and e-stop follow the real Driver Station', () => {
  const teleop = reduce(DISABLED, { type: 'enable', mode: 'teleoperated' })
  assert.deepEqual(teleop, { mode: 'teleoperated', enabled: true, estopped: false })
  assert.equal(reduce(teleop, { type: 'disable' }).enabled, false)
  const stopped = reduce(teleop, { type: 'estop' })
  assert.deepEqual(stopped, { mode: 'teleoperated', enabled: false, estopped: true })
  // An e-stop holds until the robot program restarts
  assert.deepEqual(reduce(stopped, { type: 'enable', mode: 'autonomous' }), stopped)
  assert.deepEqual(reduce(stopped, { type: 'reset' }), DISABLED)
})

test('the DriverStation message attaches the station and carries the mode', () => {
  const auto = reduce(DISABLED, { type: 'enable', mode: 'autonomous' })
  assert.deepEqual(dsMessage(auto), {
    type: 'DriverStation',
    device: '',
    data: { '>ds': true, '>robotMode': 1, '>enabled': true, '>estop': false, '>new_data': true }
  })
  assert.equal(dsMessage(reduce(DISABLED, { type: 'enable', mode: 'teleoperated' })).data['>robotMode'], 2)
  assert.equal(dsMessage(reduce(DISABLED, { type: 'enable', mode: 'test' })).data['>robotMode'], 3)
  assert.equal(dsMessage(DISABLED).data['>enabled'], false)
})

test('the status line names the state', () => {
  assert.equal(describe(DISABLED), 'Disabled')
  assert.equal(describe(reduce(DISABLED, { type: 'enable', mode: 'teleoperated' })), 'Teleop')
  assert.equal(describe(reduce(DISABLED, { type: 'estop' })), 'E-Stopped')
})

test('held keys become gamepad axes and buttons', () => {
  const stick = new KeyboardJoystick()
  assert.deepEqual(stick.message().data['>axes'], [0, 0, 0, 0, 0, 0])
  assert.equal(stick.set('KeyW', true), true)
  // A key that repeats while held changes nothing
  assert.equal(stick.set('KeyW', true), false)
  stick.set('KeyD', true)
  stick.set('ArrowLeft', true)
  stick.set('KeyE', true)
  stick.set('KeyJ', true)
  stick.set('KeyP', true)
  const message = stick.message(2)
  assert.equal(message.type, 'Joystick')
  assert.equal(message.device, '2')
  // Forward on a stick is negative Y. The right stick is axes 2 and 3, the triggers 4 and 5
  assert.deepEqual(message.data['>axes'], [1, -1, -1, 0, 0, 1])
  // Face down (A) is button 0, the right bumper button 10
  assert.deepEqual(message.data['>buttons'], [true, false, false, false, false, false, false, false, false, false, true])
  assert.deepEqual(message.data['>povs'], [0])
  // Opposite keys cancel
  stick.set('KeyS', true)
  assert.equal(stick.message().data['>axes'][1], 0)
  assert.equal(stick.clear(), true)
  assert.deepEqual(stick.message().data['>axes'], [0, 0, 0, 0, 0, 0])
  assert.equal(stick.clear(), false)
})

test('keys that are not driving keys are left alone', () => {
  const stick = new KeyboardJoystick()
  assert.equal(isDriveKey('KeyZ'), false)
  assert.equal(stick.set('KeyZ', true), false)
  assert.equal(isDriveKey('Enter'), false)
})

test('Driver Station keys: Enter disables, Space e-stops, the three brackets enable', () => {
  const keys = new DsKeys()
  assert.equal(keys.set('Enter', true), 'disable')
  assert.equal(keys.set('Enter', true), undefined)
  keys.set('Enter', false)
  assert.equal(keys.set('Space', true), 'estop')
  assert.equal(keys.set('BracketLeft', true), undefined)
  assert.equal(keys.set('BracketRight', true), undefined)
  assert.equal(keys.set('Backslash', true), 'enable')
  keys.set('Backslash', false)
  assert.equal(keys.set('Backslash', true), 'enable')
  keys.clear()
  assert.equal(keys.set('Backslash', true), undefined)
})

test('the station is sent only when one was picked', () => {
  assert.equal('>station' in dsMessage(DISABLED).data, false)
  const data = dsMessage(DISABLED, 'blue2').data
  assert.equal(data['>station'], 'blue2')
  // The robot applies a message when it reads new_data, so that key stays last
  assert.equal(Object.keys(data).at(-1), '>new_data')
})

test('elapsed time reads as minutes and seconds', () => {
  assert.equal(formatElapsed(0), '0:00')
  assert.equal(formatElapsed(7.9), '0:07')
  assert.equal(formatElapsed(75), '1:15')
  assert.equal(formatElapsed(-3), '0:00')
})

test('a real controller is sent in the layout WPILib reads', () => {
  const button = (pressed, value = pressed ? 1 : 0) => ({ pressed, value })
  const buttons = Array.from({ length: 17 }, () => button(false))
  buttons[0] = button(true) // A
  buttons[5] = button(true) // right bumper
  buttons[6] = button(true, 0.5) // left trigger, half pulled
  buttons[9] = button(true) // start
  buttons[12] = button(true) // D-pad up
  buttons[16] = button(true) // guide
  const message = gamepadMessage({ mapping: 'standard', axes: [0.004, -1, 0.257, 1.2], buttons })
  assert.equal(message.type, 'Joystick')
  assert.equal(message.device, '0')
  // Sticks first, then the triggers as axes 4 and 5. A resting stick rounds to zero and a value past 1 is held to 1.
  assert.deepEqual(message.data['>axes'], [0, -1, 0.26, 1, 0.5, 0])
  const pressed = message.data['>buttons'].flatMap((down, index) => (down ? [index] : []))
  // Face down 0, guide 5, start 6, right bumper 10, D-pad up 11
  assert.deepEqual(pressed, [0, 5, 6, 10, 11])
  assert.equal(message.data['>buttons'].length, 15)
  assert.equal(gamepadMessage({ axes: [], buttons: [] }, 1).device, '1')
})

test('a controller that has not moved is not sent again', () => {
  const pad = { axes: [0.5, 0, 0, 0], buttons: [] }
  const first = gamepadMessage(pad)
  assert.equal(sameJoystick(undefined, first), false)
  assert.equal(sameJoystick(first, gamepadMessage({ axes: [0.501, 0, 0, 0], buttons: [] })), true)
  assert.equal(sameJoystick(first, gamepadMessage({ axes: [0.6, 0, 0, 0], buttons: [] })), false)
  assert.equal(sameJoystick(first, gamepadMessage(pad, 1)), false)
})

test('a practice match runs autonomous, a pause, then teleop', () => {
  const times = { autonomous: 15, gap: 1, teleop: 135 }
  assert.deepEqual(practicePhase(0, times), { name: 'autonomous', mode: 'autonomous', enabled: true, remaining: 15 })
  assert.deepEqual(practicePhase(14.5, times), { name: 'autonomous', mode: 'autonomous', enabled: true, remaining: 0.5 })
  // The robot is disabled between the two, as on a real field
  assert.deepEqual(practicePhase(15, times), { name: 'gap', mode: 'teleoperated', enabled: false, remaining: 1 })
  assert.deepEqual(practicePhase(16, times), { name: 'teleop', mode: 'teleoperated', enabled: true, remaining: 135 })
  assert.deepEqual(practicePhase(151, times), { name: 'done', mode: 'teleoperated', enabled: false, remaining: 0 })
  assert.equal(practicePhase(-3, times).remaining, 15)
  // With no autonomous and no pause the match starts in teleop
  assert.equal(practicePhase(0, { autonomous: 0, gap: 0, teleop: 10 }).name, 'teleop')
})

test('a typed practice length is held to sensible whole seconds', () => {
  assert.equal(practiceSeconds('20', 15), 20)
  assert.equal(practiceSeconds('12.6', 15), 13)
  assert.equal(practiceSeconds('-4', 15), 0)
  assert.equal(practiceSeconds('99999', 15), 600)
  assert.equal(practiceSeconds('', 15), 15)
  assert.equal(practiceSeconds('soon', 15), 15)
})

test('the tunable numbers are the number topics under /Tunables, sorted by name', () => {
  const found = tunableNumbers([
    { name: '/Tunables/Tuning/Launcher/RotationsPerSecond', type: 'double', value: 70 },
    { name: '/Tunables/Tuning/Auto/Choice', type: 'double', value: 1 },
    { name: '/Tunables/Other', type: 'double', value: 2 },
    { name: '/Tunables/Tuning/Name', type: 'string', value: 'x' },
    { name: '/Tunables/Tuning/Unset', type: 'double' },
    { name: '/AdvantageKit/RealOutputs/Speed', type: 'double', value: 3 }
  ])
  assert.deepEqual(found, [
    { topic: '/Tunables/Tuning/Auto/Choice', label: 'Auto/Choice', value: 1 },
    { topic: '/Tunables/Tuning/Launcher/RotationsPerSecond', label: 'Launcher/RotationsPerSecond', value: 70 },
    { topic: '/Tunables/Other', label: 'Other', value: 2 }
  ])
})
