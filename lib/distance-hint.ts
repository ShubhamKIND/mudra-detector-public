import type { HandQualityStatus } from './geometric-features.ts'

export type DistanceHint = 'too_close' | 'too_far'

export const DISTANCE_HINT_DELAY_MS = 1200
export const DISTANCE_HINT_HOLD_MS = 800

export type DistanceHintInput = {
  qualityStatus: HandQualityStatus | null | undefined
  hasHand: boolean
  recognized: boolean
  msSinceHandAppeared: number
  msSinceLastRecognized: number
  currentHint?: DistanceHint | null
  msSinceHintShown?: number | null
}

/**
 * Pure helper that decides whether to show a calm distance adjustment hint
 * ("too_close" or "too_far") when a hand is present without recognition.
 */
export function getDistanceHint({
  qualityStatus,
  hasHand,
  recognized,
  msSinceHandAppeared,
  msSinceLastRecognized,
  currentHint = null,
  msSinceHintShown = null,
}: DistanceHintInput): DistanceHint | null {
  if (!hasHand || recognized) {
    return null
  }

  if (
    msSinceHandAppeared < DISTANCE_HINT_DELAY_MS ||
    msSinceLastRecognized < DISTANCE_HINT_DELAY_MS
  ) {
    return null
  }

  const rawHint: DistanceHint | null =
    qualityStatus === 'edge_truncated'
      ? 'too_close'
      : qualityStatus === 'too_far'
        ? 'too_far'
        : null

  if (rawHint !== null) {
    return rawHint
  }

  if (
    currentHint !== null &&
    typeof msSinceHintShown === 'number' &&
    msSinceHintShown < DISTANCE_HINT_HOLD_MS
  ) {
    return currentHint
  }

  return null
}
