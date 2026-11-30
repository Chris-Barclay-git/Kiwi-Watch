import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createFileCache } from '../lib/createFileCache'

let folder: string
let filePath: string

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'kiwi-watch-'))
  filePath = join(folder, 'inside', 'cache.json')
})

afterEach(() => {
  rmSync(folder, { recursive: true })
})

describe('createFileCache', () => {
  it('is empty when there is no file', () => {
    // Arrange
    const cache = createFileCache<string>(filePath, 1000)

    // Act
    const value = cache.get()

    // Assert
    expect(value).toBeNull()
  })

  it('remembers the value after a restart', () => {
    // Arrange
    createFileCache<string>(filePath, 1000, () => 0).set('hello')
    const cacheAfterRestart = createFileCache<string>(filePath, 1000, () => 999)

    // Act
    const value = cacheAfterRestart.get()

    // Assert
    expect(value).toBe('hello')
  })

  it('forgets the value once it is too old', () => {
    // Arrange
    createFileCache<string>(filePath, 1000, () => 0).set('hello')
    const cacheAfterRestart = createFileCache<string>(filePath, 1000, () => 1000)

    // Act
    const value = cacheAfterRestart.get()

    // Assert
    expect(value).toBeNull()
  })

  it('is empty when the file cannot be read', () => {
    // Arrange
    const brokenPath = join(folder, 'broken.json')
    writeFileSync(brokenPath, 'not json')
    const cache = createFileCache<string>(brokenPath, 1000)

    // Act
    const value = cache.get()

    // Assert
    expect(value).toBeNull()
  })
})
