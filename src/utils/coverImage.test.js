import { describe, expect, it } from 'vitest'
import { COVER_MAX_BYTES, COVER_MAX_INPUT_BYTES, validateCoverFile } from './coverImage'

describe('validateCoverFile', () => {
  it('accepts JPG, PNG and WebP within the size limit', () => {
    for (const type of ['image/jpeg', 'image/png', 'image/webp']) {
      expect(validateCoverFile({ type, size: 1000 })).toBeNull()
    }
  })

  it('accepts a file exactly at the limit', () => {
    expect(validateCoverFile({ type: 'image/png', size: COVER_MAX_BYTES })).toBeNull()
  })

  it('rejects other file types (including SVG and GIF)', () => {
    expect(validateCoverFile({ type: 'image/gif', size: 1000 })).toMatch(/JPG, PNG, or WebP/)
    expect(validateCoverFile({ type: 'image/svg+xml', size: 1000 })).toMatch(/JPG, PNG, or WebP/)
  })

  it('rejects files over the limit and names it', () => {
    expect(validateCoverFile({ type: 'image/png', size: COVER_MAX_BYTES + 1 })).toMatch(/too large.*2 MB/i)
  })

  it('supports a looser limit for the original before resizing', () => {
    const file = { type: 'image/jpeg', size: COVER_MAX_BYTES + 1 }
    expect(validateCoverFile(file, COVER_MAX_INPUT_BYTES)).toBeNull()
    expect(validateCoverFile({ ...file, size: COVER_MAX_INPUT_BYTES + 1 }, COVER_MAX_INPUT_BYTES)).toMatch(/15 MB/)
  })
})