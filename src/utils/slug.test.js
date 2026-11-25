import { describe, expect, it } from 'vitest'
import { generateSlug, slugify } from './slug'

describe('slugify', () => {
  it('lowercases and joins words with hyphens', () => {
    expect(slugify('My First Post')).toBe('my-first-post')
  })

  it('strips accents and punctuation', () => {
    expect(slugify('Café & Co!')).toBe('cafe-co')
  })

  it('trims leading and trailing separators', () => {
    expect(slugify('  --Hello--  ')).toBe('hello')
  })

  it('returns an empty string when nothing usable remains', () => {
    expect(slugify('!!!')).toBe('')
    expect(slugify('नमस्ते')).toBe('')
  })

  it('respects the max length without leaving a trailing hyphen', () => {
    expect(slugify('aaaa bbbb cccc', 9)).toBe('aaaa-bbbb')
    expect(slugify('aaaa bbbb cccc', 5)).toBe('aaaa')
  })
})

describe('generateSlug', () => {
  it('appends an 8-character hex suffix', () => {
    expect(generateSlug('My First Post')).toMatch(/^my-first-post-[0-9a-f]{8}$/)
  })

  it('falls back to "post" when the title has no usable characters', () => {
    expect(generateSlug('!!!')).toMatch(/^post-[0-9a-f]{8}$/)
  })

  it('gives different slugs for the same title', () => {
    expect(generateSlug('Same title')).not.toBe(generateSlug('Same title'))
  })
})