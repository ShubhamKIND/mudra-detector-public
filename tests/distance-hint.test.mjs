import test from 'node:test'
import assert from 'node:assert/strict'
import { getDistanceHint } from '../lib/distance-hint.ts'

test('1. Returns null when no hand is present', () => {
  assert.equal(
    getDistanceHint({
      qualityStatus: 'edge_truncated',
      hasHand: false,
      recognized: false,
      msSinceHandAppeared: 2000,
      msSinceLastRecognized: 2000,
      currentHint: 'too_close',
      msSinceHintShown: 100,
    }),
    null,
  )
})

test('2. Returns null immediately when a mudra is recognized', () => {
  assert.equal(
    getDistanceHint({
      qualityStatus: 'too_far',
      hasHand: true,
      recognized: true,
      msSinceHandAppeared: 2500,
      msSinceLastRecognized: 2500,
      currentHint: 'too_far',
      msSinceHintShown: 200,
    }),
    null,
  )
})

test('3. Returns null before 1200 ms without recognition', () => {
  assert.equal(
    getDistanceHint({
      qualityStatus: 'edge_truncated',
      hasHand: true,
      recognized: false,
      msSinceHandAppeared: 1199,
      msSinceLastRecognized: 1500,
    }),
    null,
  )
  assert.equal(
    getDistanceHint({
      qualityStatus: 'too_far',
      hasHand: true,
      recognized: false,
      msSinceHandAppeared: 2000,
      msSinceLastRecognized: 1199,
    }),
    null,
  )
})

test('4. Returns too_close and too_far after 1200 ms without recognition', () => {
  assert.equal(
    getDistanceHint({
      qualityStatus: 'edge_truncated',
      hasHand: true,
      recognized: false,
      msSinceHandAppeared: 1200,
      msSinceLastRecognized: 1200,
    }),
    'too_close',
  )
  assert.equal(
    getDistanceHint({
      qualityStatus: 'too_far',
      hasHand: true,
      recognized: false,
      msSinceHandAppeared: 1200,
      msSinceLastRecognized: 1200,
    }),
    'too_far',
  )
  assert.equal(
    getDistanceHint({
      qualityStatus: 'optimal',
      hasHand: true,
      recognized: false,
      msSinceHandAppeared: 1500,
      msSinceLastRecognized: 1500,
    }),
    null,
  )
})

test('5. Hysteresis holds hint for at least 800 ms, then clears, and clears immediately on recognition', () => {
  // Held while < 800 ms even when qualityStatus recovers to optimal
  assert.equal(
    getDistanceHint({
      qualityStatus: 'optimal',
      hasHand: true,
      recognized: false,
      msSinceHandAppeared: 2000,
      msSinceLastRecognized: 2000,
      currentHint: 'too_close',
      msSinceHintShown: 799,
    }),
    'too_close',
  )

  // Clears once >= 800 ms and qualityStatus is optimal
  assert.equal(
    getDistanceHint({
      qualityStatus: 'optimal',
      hasHand: true,
      recognized: false,
      msSinceHandAppeared: 2500,
      msSinceLastRecognized: 2500,
      currentHint: 'too_close',
      msSinceHintShown: 800,
    }),
    null,
  )

  // Clears immediately on recognition even before 800 ms
  assert.equal(
    getDistanceHint({
      qualityStatus: 'too_far',
      hasHand: true,
      recognized: true,
      msSinceHandAppeared: 2000,
      msSinceLastRecognized: 0,
      currentHint: 'too_far',
      msSinceHintShown: 100,
    }),
    null,
  )
})
