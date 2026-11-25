import { describe, expect, it } from 'vitest'
import {
  categoryNameRules,
  confirmPasswordRules,
  emailRules,
  maxLengthRule,
  nameRules,
  newPasswordRules,
} from './validation'

describe('emailRules', () => {
  const { pattern, setValueAs } = emailRules

  it.each(['a@b.co', 'first.last@example.com'])('accepts %s', (email) => {
    expect(pattern.value.test(email)).toBe(true)
  })

  it.each(['', 'plain', 'a@b', 'a b@c.com', '@x.com'])('rejects "%s"', (email) => {
    expect(pattern.value.test(email)).toBe(false)
  })

  it('trims surrounding whitespace', () => {
    expect(setValueAs('  a@b.co ')).toBe('a@b.co')
  })
})

describe('nameRules', () => {
  it('trims the value and limits its length', () => {
    expect(nameRules.setValueAs('  Ada ')).toBe('Ada')
    expect(nameRules.minLength.value).toBe(2)
    expect(nameRules.maxLength).toEqual({ value: 50, message: 'Name must be 50 characters or fewer' })
  })
})

describe('newPasswordRules', () => {
  // Keep these in sync with your Appwrite password policy.
  it('requires 8 to 256 characters', () => {
    expect(newPasswordRules.minLength.value).toBe(8)
    expect(newPasswordRules.maxLength.value).toBe(256)
  })
})

describe('confirmPasswordRules', () => {
  const rules = confirmPasswordRules(() => 'secret123')

  it('passes when the passwords match', () => {
    expect(rules.validate('secret123')).toBe(true)
  })

  it('returns a message when they differ', () => {
    expect(rules.validate('different')).toBe('Passwords do not match')
  })
})

describe('categoryNameRules', () => {
  it('accepts names that produce a usable slug', () => {
    expect(categoryNameRules.validate('Café')).toBe(true)
  })

  it('rejects names with no letters or numbers', () => {
    expect(categoryNameRules.validate('!!!')).toMatch(/at least one letter or number/i)
  })
})

describe('maxLengthRule', () => {
  it('builds a rule with a readable message', () => {
    expect(maxLengthRule(10, 'Title')).toEqual({
      value: 10,
      message: 'Title must be 10 characters or fewer',
    })
  })
})