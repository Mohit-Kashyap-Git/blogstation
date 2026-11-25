import { describe, expect, it } from 'vitest'
import { getMissingForPublish, getSaveMessage } from './postRules'

describe('getMissingForPublish', () => {
  it('lists everything missing from an empty post', () => {
    expect(getMissingForPublish({})).toEqual(['a category', 'an excerpt', 'content'])
  })

  it('treats whitespace-only fields as missing', () => {
    expect(getMissingForPublish({ categorySlug: 'tech', excerpt: '   ', content: 'Hello' })).toEqual(['an excerpt'])
  })

  it('returns nothing for a complete post', () => {
    expect(getMissingForPublish({ categorySlug: 'tech', excerpt: 'Short', content: 'Hello' })).toEqual([])
  })
})

describe('getSaveMessage', () => {
  it.each([
    [null, 'published', 'Post published.'],
    ['draft', 'published', 'Post published.'],
    ['published', 'published', 'Changes saved.'],
    [null, 'draft', 'Draft saved.'],
    ['draft', 'draft', 'Draft saved.'],
    ['published', 'draft', 'Post moved to drafts.'],
  ])('(%s -> %s) says "%s"', (previous, next, message) => {
    expect(getSaveMessage(previous, next)).toBe(message)
  })
})