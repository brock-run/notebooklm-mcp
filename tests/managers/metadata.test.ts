import { MetadataManager } from '../../src/managers/metadata'
import { MetadataStore } from '../../src/storage/metadata-store'
import { CacheManager } from '../../src/cache/manager'
import { GoogleDocsClient } from '../../src/clients/google-docs'
import { NotebookLMClient } from '../../src/clients/notebooklm'
import * as fs from 'fs'
import * as path from 'path'
import * as os from 'os'

describe('MetadataManager', () => {
  let manager: MetadataManager
  let store: MetadataStore
  let cache: CacheManager
  let testDir: string

  beforeEach(async () => {
    testDir = fs.mkdtempSync(path.join(os.tmpdir(), 'metadata-mgr-test-'))
    store = new MetadataStore(testDir)
    cache = new CacheManager()

    const mockToken = 'test-token'
    const googleDocs = new GoogleDocsClient(mockToken)
    const notebookLM = new NotebookLMClient(mockToken)

    await store.load()

    manager = new MetadataManager(store, cache, googleDocs, notebookLM)
  })

  afterEach(() => {
    if (fs.existsSync(testDir)) {
      fs.rmSync(testDir, { recursive: true })
    }
  })

  describe('getNotebookMetadata', () => {
    test('returns metadata from local store', async () => {
      store.setNotebook('nb_123', {
        project: 'palomino-nas',
        status: 'active',
        area: 'vocation/spreetail'
      })

      const metadata = await manager.getNotebookMetadata('nb_123')

      expect(metadata).toEqual({
        project: 'palomino-nas',
        status: 'active',
        area: 'vocation/spreetail'
      })
    })

    test('caches metadata on read', async () => {
      store.setNotebook('nb_123', { project: 'test', status: 'active' })

      await manager.getNotebookMetadata('nb_123')
      const cached = cache.get('metadata-notebook-nb_123')

      expect(cached).toEqual({ project: 'test', status: 'active' })
    })

    test('returns cached metadata on subsequent reads', async () => {
      store.setNotebook('nb_123', { project: 'test', status: 'active' })

      // First read
      await manager.getNotebookMetadata('nb_123')

      // Modify store (should not affect cached result)
      store.setNotebook('nb_123', { project: 'changed', status: 'archived' })

      // Second read (should return cached)
      const metadata = await manager.getNotebookMetadata('nb_123')

      expect(metadata?.project).toBe('test')
      expect(metadata?.status).toBe('active')
    })

    test('returns null for non-existent notebook', async () => {
      const metadata = await manager.getNotebookMetadata('nonexistent')

      expect(metadata).toBeNull()
    })
  })

  describe('setNotebookMetadata', () => {
    test('updates local store', async () => {
      await manager.setNotebookMetadata('nb_123', {
        project: 'palomino-nas',
        status: 'active',
        area: 'vocation/spreetail'
      })

      const metadata = store.getNotebook('nb_123')

      expect(metadata).toEqual({
        project: 'palomino-nas',
        status: 'active',
        area: 'vocation/spreetail'
      })
    })

    test('invalidates cache on write', async () => {
      // Set initial metadata and cache it
      store.setNotebook('nb_123', { project: 'old', status: 'active' })
      await manager.getNotebookMetadata('nb_123')

      // Update metadata
      await manager.setNotebookMetadata('nb_123', { project: 'new', status: 'archived' })

      // Cache should be invalidated
      const cached = cache.get('metadata-notebook-nb_123')
      expect(cached).toBeNull()
    })

    test('persists to disk', async () => {
      await manager.setNotebookMetadata('nb_123', { project: 'test', status: 'active' })

      await store.save()

      // Reload from disk
      const newStore = new MetadataStore(testDir)
      await newStore.load()

      expect(newStore.getNotebook('nb_123')).toEqual({ project: 'test', status: 'active' })
    })
  })

  describe('validateMetadata', () => {
    test('validates metadata using MetadataValidator', async () => {
      const result = await manager.validateMetadata({
        type: 'notebook-source',
        project: 'palomino-nas',
        status: 'active'
      })

      expect(result.valid).toBe(true)
      expect(result.errors).toEqual([])
    })

    test('returns validation errors for invalid metadata', async () => {
      const result = await manager.validateMetadata({
        project: 'test'
        // Missing type and status
      })

      expect(result.valid).toBe(false)
      expect(result.errors.length).toBeGreaterThan(0)
    })
  })

  describe('queryNotebooks', () => {
    test('queries notebooks by metadata filter', async () => {
      store.setNotebook('nb_1', { project: 'palomino-nas', status: 'active' })
      store.setNotebook('nb_2', { project: 'other-project', status: 'active' })
      store.setNotebook('nb_3', { project: 'palomino-nas', status: 'archived' })

      const results = await manager.queryNotebooks({ project: 'palomino-nas' })

      expect(results.length).toBe(2)
      expect(results.map((r: any) => r.id)).toContain('nb_1')
      expect(results.map((r: any) => r.id)).toContain('nb_3')
    })

    test('returns empty array if no matches', async () => {
      store.setNotebook('nb_1', { project: 'test', status: 'active' })

      const results = await manager.queryNotebooks({ project: 'nonexistent' })

      expect(results).toEqual([])
    })
  })
})
