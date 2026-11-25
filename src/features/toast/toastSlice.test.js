import { describe, expect, it } from 'vitest'
import reducer, { addToast, removeToast } from './toastSlice'

const initial = reducer(undefined, { type: 'init' })

describe('toastSlice', () => {
  it('starts empty', () => {
    expect(initial.items).toEqual([])
  })

  it('adds a toast with an id, tone and message', () => {
    const state = reducer(initial, addToast('success', 'Saved.'))
    expect(state.items).toHaveLength(1)
    expect(state.items[0]).toMatchObject({ tone: 'success', message: 'Saved.' })
    expect(typeof state.items[0].id).toBe('string')
  })

  it('keeps at most three toasts, dropping the oldest', () => {
    let state = initial
    for (const message of ['one', 'two', 'three', 'four']) {
      state = reducer(state, addToast('info', message))
    }
    expect(state.items.map((toast) => toast.message)).toEqual(['two', 'three', 'four'])
  })

  it('removes a toast by id', () => {
    let state = reducer(initial, addToast('error', 'First'))
    state = reducer(state, addToast('error', 'Second'))
    state = reducer(state, removeToast(state.items[0].id))
    expect(state.items.map((toast) => toast.message)).toEqual(['Second'])
  })
})