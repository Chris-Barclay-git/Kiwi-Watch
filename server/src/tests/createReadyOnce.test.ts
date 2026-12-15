import { describe, expect, it } from 'vitest'
import { createReadyOnce } from '../lib/createReadyOnce'

describe('createReadyOnce', () => {
  it('runs the task only once, however often it is asked', async () => {
    // Arrange
    let runs = 0
    const getReady = createReadyOnce(async () => ++runs)

    // Act
    const results = await Promise.all([getReady(), getReady()])
    const later = await getReady()

    // Assert
    expect(results).toEqual([1, 1])
    expect(later).toBe(1)
    expect(runs).toBe(1)
  })

  it('tries again on the next ask after a failure', async () => {
    // Arrange
    let runs = 0
    const getReady = createReadyOnce(async () => {
      runs++
      if (runs === 1) throw new Error('Database is down')
      return 'ready'
    })

    // Act
    await expect(getReady()).rejects.toThrow('Database is down')
    const second = await getReady()

    // Assert
    expect(second).toBe('ready')
    expect(runs).toBe(2)
  })
})
