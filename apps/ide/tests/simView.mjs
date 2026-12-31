// The wpilib.simView setting and the messages of AdvantageScope's host control.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { hostMessage, isReadyMessage, simViews } from '../src/frc/advantageScopeHost.ts'

test('a setting value picks the views to open', () => {
  assert.deepEqual(simViews('simgui'), { simGui: true, advantageScope: false })
  assert.deepEqual(simViews('advantagescope'), { simGui: false, advantageScope: true })
  assert.deepEqual(simViews('both'), { simGui: true, advantageScope: true })
})

test('an unknown setting value means the Sim GUI', () => {
  for (const value of [undefined, '', 'glass', 3]) assert.deepEqual(simViews(value), { simGui: true, advantageScope: false })
})

test('host messages are addressed to AdvantageScope', () => {
  assert.deepEqual(hostMessage('connect'), { target: 'advantagescope', type: 'connect' })
  assert.deepEqual(hostMessage('load-layout', { state: { tabs: [] } }), { target: 'advantagescope', type: 'load-layout', state: { tabs: [] } })
  assert.deepEqual(hostMessage('default-preferences', { preferences: { coordinateSystem: 'center-red' } }), {
    target: 'advantagescope',
    type: 'default-preferences',
    preferences: { coordinateSystem: 'center-red' }
  })
})

test('only the ready message of AdvantageScope counts as ready', () => {
  assert.equal(isReadyMessage({ source: 'advantagescope', type: 'ready' }), true)
  for (const data of [null, 'ready', { type: 'ready' }, { source: 'advantagescope', type: 'other' }]) assert.equal(isReadyMessage(data), false)
})
