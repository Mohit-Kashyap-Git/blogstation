import { describe, expect, it } from 'vitest'
import { estimateReadTime } from './readTime'

const words = (count) => 'word '.repeat(count)

describe('estimateReadTime', () => {
  it('is at least one minute, even for empty text', () => {
    expect(estimateReadTime('')).toBe(1)
    expect(estimateReadTime('   ')).toBe(1)
  })

  it('assumes about 200 words per minute', () => {
    expect(estimateReadTime(words(200))).toBe(1)
    expect(estimateReadTime(words(201))).toBe(2)
    expect(estimateReadTime(words(1000))).toBe(5)
  })
})