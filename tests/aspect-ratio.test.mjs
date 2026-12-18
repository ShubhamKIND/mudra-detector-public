import test from 'node:test'
import assert from 'node:assert/strict'
import { extractHandFeatures } from '../lib/geometric-features.ts'
import { evaluateMudraRulesDetailed } from '../lib/mudra-rules.ts'
import { MudraEngine } from '../lib/mudra-engine.ts'

// Canonical pose helpers matching tests/mudra-rules.test.mjs
function makeBaseHand() {
  const lm = []
  lm[0] = { x: 0.5, y: 0.8, z: 0 }
  lm[1] = { x: 0.44, y: 0.74, z: 0 }
  lm[2] = { x: 0.4, y: 0.67, z: 0 }
  lm[3] = { x: 0.38, y: 0.61, z: 0 }
  lm[4] = { x: 0.37, y: 0.56, z: 0 }
  lm[5] = { x: 0.44, y: 0.55, z: 0 }
  lm[6] = { x: 0.44, y: 0.45, z: 0 }
  lm[7] = { x: 0.44, y: 0.37, z: 0 }
  lm[8] = { x: 0.44, y: 0.3, z: 0 }
  lm[9] = { x: 0.5, y: 0.54, z: 0 }
  lm[10] = { x: 0.5, y: 0.43, z: 0 }
  lm[11] = { x: 0.5, y: 0.34, z: 0 }
  lm[12] = { x: 0.5, y: 0.27, z: 0 }
  lm[13] = { x: 0.56, y: 0.55, z: 0 }
  lm[14] = { x: 0.56, y: 0.45, z: 0 }
  lm[15] = { x: 0.56, y: 0.37, z: 0 }
  lm[16] = { x: 0.56, y: 0.3, z: 0 }
  lm[17] = { x: 0.61, y: 0.58, z: 0 }
  lm[18] = { x: 0.61, y: 0.5, z: 0 }
  lm[19] = { x: 0.61, y: 0.43, z: 0 }
  lm[20] = { x: 0.61, y: 0.37, z: 0 }
  return lm
}

function curlFinger(lm, mcpIdx, pipIdx, dipIdx, tipIdx) {
  const mcp = lm[mcpIdx]
  lm[pipIdx] = { x: mcp.x, y: mcp.y + 0.04, z: 0.02 }
  lm[dipIdx] = { x: mcp.x, y: mcp.y + 0.07, z: 0.05 }
  lm[tipIdx] = { x: mcp.x, y: mcp.y + 0.05, z: 0.07 }
}

function buildCanonicalPoses() {
  const poses = {}

  // 1. Pataka
  {
    const lm = makeBaseHand()
    lm[4] = { x: 0.41, y: 0.57, z: 0 }
    poses.pataka = lm
  }
  // 2. Ardhachandra
  {
    const lm = makeBaseHand()
    lm[1] = { x: 0.44, y: 0.74, z: 0 }
    lm[2] = { x: 0.36, y: 0.73, z: 0 }
    lm[3] = { x: 0.27, y: 0.72, z: 0 }
    lm[4] = { x: 0.18, y: 0.72, z: 0 }
    poses.ardhachandra = lm
  }
  // 3. Musti
  {
    const lm = makeBaseHand()
    curlFinger(lm, 5, 6, 7, 8)
    curlFinger(lm, 9, 10, 11, 12)
    curlFinger(lm, 13, 14, 15, 16)
    curlFinger(lm, 17, 18, 19, 20)
    lm[1] = { x: 0.44, y: 0.74, z: 0 }
    lm[2] = { x: 0.42, y: 0.68, z: 0 }
    lm[3] = { x: 0.44, y: 0.63, z: 0.05 }
    lm[4] = { x: 0.47, y: 0.6, z: 0.06 }
    poses.musti = lm
  }
  // 4. Shikhara
  {
    const lm = makeBaseHand()
    curlFinger(lm, 5, 6, 7, 8)
    curlFinger(lm, 9, 10, 11, 12)
    curlFinger(lm, 13, 14, 15, 16)
    curlFinger(lm, 17, 18, 19, 20)
    lm[1] = { x: 0.45, y: 0.75, z: 0 }
    lm[2] = { x: 0.45, y: 0.68, z: 0 }
    lm[3] = { x: 0.45, y: 0.58, z: 0 }
    lm[4] = { x: 0.45, y: 0.48, z: 0 }
    poses.shikhara = lm
  }
  // 5. Suchi
  {
    const lm = makeBaseHand()
    curlFinger(lm, 9, 10, 11, 12)
    curlFinger(lm, 13, 14, 15, 16)
    curlFinger(lm, 17, 18, 19, 20)
    lm[4] = { x: 0.48, y: 0.62, z: 0.05 }
    poses.suchi = lm
  }
  // 6. Tripataka
  {
    const lm = makeBaseHand()
    curlFinger(lm, 13, 14, 15, 16)
    poses.tripataka = lm
  }
  // 7. Ardhapataka
  {
    const lm = makeBaseHand()
    curlFinger(lm, 13, 14, 15, 16)
    curlFinger(lm, 17, 18, 19, 20)
    poses.ardhapataka = lm
  }
  // 8. Alapadma
  {
    const lm = makeBaseHand()
    lm[6] = { x: 0.41, y: 0.46, z: 0 }
    lm[7] = { x: 0.38, y: 0.38, z: 0 }
    lm[8] = { x: 0.35, y: 0.32, z: 0 }
    lm[10] = { x: 0.49, y: 0.44, z: 0 }
    lm[11] = { x: 0.48, y: 0.35, z: 0 }
    lm[12] = { x: 0.48, y: 0.27, z: 0 }
    lm[14] = { x: 0.58, y: 0.46, z: 0 }
    lm[15] = { x: 0.6, y: 0.38, z: 0 }
    lm[16] = { x: 0.62, y: 0.31, z: 0 }
    lm[18] = { x: 0.65, y: 0.51, z: 0 }
    lm[19] = { x: 0.7, y: 0.44, z: 0 }
    lm[20] = { x: 0.74, y: 0.38, z: 0 }
    lm[4] = { x: 0.22, y: 0.65, z: 0 }
    poses.alapadma = lm
  }
  // 9. Mayura
  {
    const lm = makeBaseHand()
    lm[1] = { x: 0.44, y: 0.74, z: 0 }
    lm[2] = { x: 0.43, y: 0.67, z: 0 }
    lm[3] = { x: 0.44, y: 0.61, z: 0 }
    lm[4] = { x: 0.46, y: 0.55, z: 0 }
    lm[5] = { x: 0.44, y: 0.55, z: 0 }
    lm[6] = { x: 0.43, y: 0.45, z: 0 }
    lm[7] = { x: 0.42, y: 0.37, z: 0 }
    lm[8] = { x: 0.41, y: 0.3, z: 0 }
    lm[9] = { x: 0.5, y: 0.54, z: 0 }
    lm[10] = { x: 0.5, y: 0.43, z: 0 }
    lm[11] = { x: 0.5, y: 0.34, z: 0 }
    lm[12] = { x: 0.5, y: 0.27, z: 0 }
    lm[13] = { x: 0.56, y: 0.55, z: 0 }
    lm[14] = { x: 0.52, y: 0.53, z: 0.02 }
    lm[15] = { x: 0.48, y: 0.54, z: 0.03 }
    lm[16] = { x: 0.46, y: 0.55, z: 0 }
    lm[17] = { x: 0.61, y: 0.58, z: 0 }
    lm[18] = { x: 0.62, y: 0.5, z: 0 }
    lm[19] = { x: 0.63, y: 0.43, z: 0 }
    lm[20] = { x: 0.64, y: 0.37, z: 0 }
    poses.mayura = lm
  }
  // 10. Mukula
  {
    const lm = makeBaseHand()
    const bc = { x: 0.5, y: 0.45, z: 0.05 }
    lm[4] = { x: bc.x - 0.02, y: bc.y + 0.02, z: bc.z }
    lm[8] = { x: bc.x - 0.01, y: bc.y - 0.02, z: bc.z }
    lm[12] = { x: bc.x, y: bc.y - 0.03, z: bc.z }
    lm[16] = { x: bc.x + 0.02, y: bc.y - 0.01, z: bc.z }
    lm[20] = { x: bc.x + 0.02, y: bc.y + 0.02, z: bc.z }
    lm[6] = { x: 0.46, y: 0.52, z: 0.02 }
    lm[7] = { x: 0.47, y: 0.48, z: 0.04 }
    lm[10] = { x: 0.5, y: 0.51, z: 0.02 }
    lm[11] = { x: 0.5, y: 0.48, z: 0.04 }
    lm[14] = { x: 0.54, y: 0.52, z: 0.02 }
    lm[15] = { x: 0.53, y: 0.48, z: 0.04 }
    poses.mukula = lm
  }

  return poses
}

function rotate90InPlane(lm) {
  const w = lm[0]
  return lm.map((p) => ({
    x: 0.5 - (p.y - w.y),
    y: 0.5 + (p.x - w.x),
    z: p.z ?? 0,
  }))
}

/**
 * Simulates raw MediaPipe normalized coordinates from a true physical hand
 * projected onto a camera frame of size (w, h):
 *   x_raw = X / w, y_raw = Y / h, z_raw = Z / w
 */
function projectToCameraFrame(trueLm, w, h) {
  const s = Math.min(w, h)
  const w0 = trueLm[0]
  return trueLm.map((p) => {
    const X = (p.x - w0.x) * s
    const Y = (p.y - w0.y) * s
    const Z = (p.z ?? 0) * s
    return {
      x: 0.5 + X / w,
      y: 0.5 + Y / h,
      z: Z / w,
    }
  })
}

const RATIOS = [
  { label: '9:16', w: 720, h: 1280 },
  { label: '3:4', w: 480, h: 640 },
  { label: '1:1', w: 720, h: 720 },
  { label: '4:3', w: 640, h: 480 },
  { label: '16:9', w: 1280, h: 720 },
]

test('1. Omitting aspectRatio or passing invalid values matches default aspectRatio=1', () => {
  const poses = buildCanonicalPoses()
  for (const lm of Object.values(poses)) {
    const base = extractHandFeatures(lm)
    assert.ok(base)
    for (const invalid of [undefined, 1, 0, -1, NaN, Infinity, -Infinity]) {
      const feat = extractHandFeatures(lm, invalid)
      assert.deepStrictEqual(feat, base)
    }
  }
})

test('2. All 10 canonical poses recognize identically across 9:16, 3:4, 1:1, 4:3, and 16:9', () => {
  const poses = buildCanonicalPoses()
  for (const [mudraId, trueLm] of Object.entries(poses)) {
    const recognizedAcrossRatios = []
    for (const { label, w, h } of RATIOS) {
      const rawLm = projectToCameraFrame(trueLm, w, h)
      const feat = extractHandFeatures(rawLm, w / h)
      assert.ok(feat, `${mudraId} @ ${label} should extract features`)
      const detailed = evaluateMudraRulesDetailed(feat)
      assert.equal(
        detailed.result.status,
        'recognized',
        `${mudraId} @ ${label} expected recognized, got ${detailed.result.status}`,
      )
      assert.equal(
        detailed.result.mudra,
        mudraId,
        `${mudraId} @ ${label} expected ${mudraId}, got ${detailed.result.mudra}`,
      )
      recognizedAcrossRatios.push(detailed.result.mudra)
    }
    assert.ok(
      recognizedAcrossRatios.every((m) => m === mudraId),
      `${mudraId} should be invariant across all 5 ratios`,
    )
  }
})

test('3. Pataka, Ardhachandra, and Alapadma rotated 90 degrees recognize across all 5 ratios', () => {
  const poses = buildCanonicalPoses()
  for (const mudraId of ['pataka', 'ardhachandra', 'alapadma']) {
    const rotated = rotate90InPlane(poses[mudraId])
    for (const { label, w, h } of RATIOS) {
      const rawLm = projectToCameraFrame(rotated, w, h)
      const feat = extractHandFeatures(rawLm, w / h)
      assert.ok(feat, `${mudraId} rot90 @ ${label} should extract features`)
      const detailed = evaluateMudraRulesDetailed(feat)
      assert.equal(
        detailed.result.status,
        'recognized',
        `${mudraId} rot90 @ ${label} expected recognized, got ${detailed.result.status}`,
      )
      assert.equal(
        detailed.result.mudra,
        mudraId,
        `${mudraId} rot90 @ ${label} expected ${mudraId}, got ${detailed.result.mudra}`,
      )
    }
  }
})

test('4. MudraEngine follows aspectRatio changes between consecutive frames (mid-session rotation)', () => {
  const poses = buildCanonicalPoses()
  const engine = new MudraEngine({ windowSize: 1, consensusThreshold: 1, hysteresisHold: 0 })

  // Frame 1: portrait 9:16 (720x1280)
  const frame1Raw = projectToCameraFrame(poses.pataka, 720, 1280)
  const out1 = engine.processFrame(frame1Raw, null, 720 / 1280)
  assert.equal(out1.stabilized.status, 'recognized')
  assert.equal(out1.stabilized.mudra, 'pataka')

  // Frame 2: device rotated to landscape 16:9 (1280x720)
  const frame2Raw = projectToCameraFrame(poses.ardhachandra, 1280, 720)
  const out2 = engine.processFrame(frame2Raw, null, 1280 / 720)
  assert.equal(out2.stabilized.status, 'recognized')
  assert.equal(out2.stabilized.mudra, 'ardhachandra')
})
