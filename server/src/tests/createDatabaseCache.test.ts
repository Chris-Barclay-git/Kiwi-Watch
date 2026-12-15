import knex from 'knex'
import type { Knex } from 'knex'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createTables } from '../db/createTables'
import { createDatabaseCache } from '../lib/createDatabaseCache'

const ONE_MINUTE = 60_000

// Each test gets its own database that lives only in memory, with our tables in it.
let db: Knex
const getDatabase = async () => db

beforeEach(async () => {
  db = knex({
    client: 'better-sqlite3',
    connection: { filename: ':memory:' },
    useNullAsDefault: true,
  })
  await createTables(db)
  vi.spyOn(console, 'error').mockImplementation(() => {}) // keep test output quiet
})

afterEach(async () => {
  vi.restoreAllMocks()
  await db.destroy()
})

describe('createDatabaseCache', () => {
  it('is empty before anything is saved', async () => {
    // Arrange
    const cache = createDatabaseCache<string>(getDatabase, 'planes', ONE_MINUTE)

    // Act
    const value = await cache.get()

    // Assert
    expect(value).toBeNull()
  })

  it('remembers the value after the server restarts', async () => {
    // Arrange
    await createDatabaseCache(getDatabase, 'planes', ONE_MINUTE, () => 0).set([
      'ANZ1',
    ])
    const cacheAfterRestart = createDatabaseCache<string[]>(
      getDatabase,
      'planes',
      ONE_MINUTE,
      () => 1000,
    )

    // Act
    const value = await cacheAfterRestart.get()

    // Assert
    expect(value).toEqual(['ANZ1'])
  })

  it('forgets the value once it is too old', async () => {
    // Arrange
    let now = 0
    const cache = createDatabaseCache(
      getDatabase,
      'planes',
      ONE_MINUTE,
      () => now,
    )
    await cache.set('old')

    // Act
    now = ONE_MINUTE
    const value = await cache.get()

    // Assert
    expect(value).toBeNull()
  })

  it('picks up a newer value saved by another copy of the server', async () => {
    // Arrange: both copies start with the same value, then the second saves a newer one
    let now = 0
    const first = createDatabaseCache(
      getDatabase,
      'planes',
      ONE_MINUTE,
      () => now,
    )
    const second = createDatabaseCache(
      getDatabase,
      'planes',
      ONE_MINUTE,
      () => now,
    )
    await first.set('old')
    now = ONE_MINUTE + 1
    await second.set('new')

    // Act
    const value = await first.get()

    // Assert
    expect(value).toBe('new')
  })

  it('keeps each name separate', async () => {
    // Arrange
    await createDatabaseCache(getDatabase, 'planes', ONE_MINUTE).set('planes')
    const tides = createDatabaseCache(getDatabase, 'tides', ONE_MINUTE)

    // Act
    const value = await tides.get()

    // Assert
    expect(value).toBeNull()
  })

  it('carries on in memory when the database is down', async () => {
    // Arrange
    const brokenDatabase = async (): Promise<Knex> => {
      throw new Error('Database is down')
    }
    const cache = createDatabaseCache(
      brokenDatabase,
      'planes',
      ONE_MINUTE,
      () => 0,
    )

    // Act
    await cache.set('in memory')
    const value = await cache.get()

    // Assert
    expect(value).toBe('in memory')
  })
})
