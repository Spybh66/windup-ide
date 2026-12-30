/** A NetworkTables value, `t` seconds after the robot was enabled. */
export interface Sample {
  t: number
  value: unknown
}

const MAX_SAMPLES = 3000

/**
 * Adds a sample to a topic's list. A full list loses a sample from its middle, so a long run keeps both what
 * happened first and what the value is now.
 */
export function addSample(list: Sample[], sample: Sample, max = MAX_SAMPLES): void {
  if (list.length >= max) list.splice(Math.floor(max / 2), 1)
  list.push(sample)
}

// Samples come every 100 ms. Over a longer gap nobody saw the value, so it does not count as held.
const MAX_GAP_SECONDS = 1

/** True when the value matched without a break for some seconds. With `latest`, up to the newest sample. */
export function heldFor(samples: Sample[], seconds: number, matches: (value: unknown) => boolean, latest = false): boolean {
  let from: number | undefined
  let before: number | undefined
  let held = false
  for (const { t, value } of samples) {
    if (!matches(value)) from = undefined
    else if (from === undefined || t - before! > MAX_GAP_SECONDS) from = t
    before = t
    const now = from !== undefined && t - from >= seconds
    held = latest ? now : held || now
  }
  return held
}
