import { MetadataStore } from '../../src/storage/metadata-store'
import * as fs from 'fs'
import * as path from 'path'
import * as os from 'os'

describe('MetadataStore', () => {
  let store: MetadataStore
  let testDir: string

  beforeEach(() => {
    // Create temp directory for tests
    testDir = fs.mkdtempSync(path.join(os.tmpdir(), 'notebooklm-test-'))
    store = new MetadataStore(testDir)
  })

  afterEach(() => {
    // Cleanup temp directory
    if (fs.existsSync(testDir)) {
      fs.rmSync(testDir, { recursive: true })
    }
  })

  describe('load', () => {
    test('creates empty structure if file does not exist', async () => {
      await store.load()

      const data = store.getData()
      expect(data).toEqual({
        version: '1.0',
        notebooks: {},
        sources: {}
      })
    })

    test('loads existing metadata from disk', async () => {
      const metadataPath = path.join(testDir, 'metadata.json')
      const testData = {
        version: '1.0',
        notebooks: {
          'nb_123': {
            project: 'test-project',
            status: 'active'
          }
        },
        sources: {}
      }

      fs.writeFileSync(metadataPath, JSON.stringify(testData, null, 2))

      await store.load()

      expect(store.getData()).toEqual(testData)
    })

    test('handles corrupted JSON by creating backup', async () => {
      const metadataPath = path.join(testDir, 'metadata.json')
      fs.writeFileSync(metadataPath, 'invalid json {')

      await store.load()

      // Should create backup file
      const backupPath = path.join(testDir, 'metadata.json.backup')
      expect(fs.existsSync(backupPath)).toBe(true)

      // Should initialize with empty structure
      expect(store.getData()).toEqual({
        version: '1.0',
        notebooks: {},
        sources: {}
      })
    })
  })

  describe('save', () => {
    test('saves metadata to disk atomically', async () => {
      await store.load()

      store.setNotebook('nb_123', {
        project: 'test-project',
        status: 'active'
      })

      await store.save()

      const metadataPath = path.join(testDir, 'metadata.json')
      expect(fs.existsSync(metadataPath)).toBe(true)

      const saved = JSON.parse(fs.readFileSync(metadataPath, 'utf-8'))
      expect(saved.notebooks['nb_123']).toEqual({
        project: 'test-project',
        status: 'active'
      })
    })

    test('overwrites existing file with new data', async () => {
      await store.load()

      store.setNotebook('nb_123', { project: 'test1', status: 'active' })
      await store.save()

      store.setNotebook('nb_123', { project: 'test2', status: 'archived' })
      await store.save()

      const metadataPath = path.join(testDir, 'metadata.json')
      const saved = JSON.parse(fs.readFileSync(metadataPath, 'utf-8'))

      expect(saved.notebooks['nb_123'].project).toBe('test2')
      expect(saved.notebooks['nb_123'].status).toBe('archived')
    })
  })

  describe('getNotebook', () => {
    test('returns notebook metadata by ID', async () => {
      await store.load()

      store.setNotebook('nb_123', {
        project: 'test-project',
        status: 'active',
        tags: ['test']
      })

      const metadata = store.getNotebook('nb_123')

      expect(metadata).toEqual({
        project: 'test-project',
        status: 'active',
        tags: ['test']
      })
    })

    test('returns null for non-existent notebook', async () => {
      await store.load()

      const metadata = store.getNotebook('nonexistent')

      expect(metadata).toBeNull()
    })
  })

  describe('setNotebook', () => {
    test('sets notebook metadata', async () => {
      await store.load()

      store.setNotebook('nb_123', {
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

    test('updates existing notebook metadata', async () => {
      await store.load()

      store.setNotebook('nb_123', { project: 'old', status: 'active' })
      store.setNotebook('nb_123', { project: 'new', status: 'archived' })

      const metadata = store.getNotebook('nb_123')

      expect(metadata?.project).toBe('new')
      expect(metadata?.status).toBe('archived')
    })
  })

  describe('deleteNotebook', () => {
    test('deletes notebook metadata', async () => {
      await store.load()

      store.setNotebook('nb_123', { project: 'test', status: 'active' })
      store.deleteNotebook('nb_123')

      const metadata = store.getNotebook('nb_123')

      expect(metadata).toBeNull()
    })
  })

  describe('getSource', () => {
    test('returns source metadata by ID', async () => {
      await store.load()

      store.setSource('src_456', {
        notebookId: 'nb_123',
        project: 'test-project',
        status: 'active'
      })

      const metadata = store.getSource('src_456')

      expect(metadata).toEqual({
        notebookId: 'nb_123',
        project: 'test-project',
        status: 'active'
      })
    })

    test('returns null for non-existent source', async () => {
      await store.load()

      const metadata = store.getSource('nonexistent')

      expect(metadata).toBeNull()
    })
  })

  describe('setSource', () => {
    test('sets source metadata', async () => {
      await store.load()

      store.setSource('src_456', {
        notebookId: 'nb_123',
        project: 'palomino-nas',
        status: 'active',
        sourceType: 'google-doc'
      })

      const metadata = store.getSource('src_456')

      expect(metadata).toEqual({
        notebookId: 'nb_123',
        project: 'palomino-nas',
        status: 'active',
        sourceType: 'google-doc'
      })
    })
  })

  describe('deleteSource', () => {
    test('deletes source metadata', async () => {
      await store.load()

      store.setSource('src_456', { notebookId: 'nb_123', project: 'test', status: 'active' })
      store.deleteSource('src_456')

      const metadata = store.getSource('src_456')

      expect(metadata).toBeNull()
    })
  })

  describe('query', () => {
    test('queries notebooks by filter', async () => {
      await store.load()

      store.setNotebook('nb_1', { project: 'palomino-nas', status: 'active' })
      store.setNotebook('nb_2', { project: 'other-project', status: 'active' })
      store.setNotebook('nb_3', { project: 'palomino-nas', status: 'archived' })

      const results = store.queryNotebooks({ project: 'palomino-nas' })

      expect(results.length).toBe(2)
      expect(results).toContainEqual({ id: 'nb_1', metadata: expect.objectContaining({ project: 'palomino-nas' }) })
      expect(results).toContainEqual({ id: 'nb_3', metadata: expect.objectContaining({ project: 'palomino-nas' }) })
    })

    test('queries sources by filter', async () => {
      await store.load()

      store.setSource('src_1', { notebookId: 'nb_123', project: 'palomino-nas', status: 'active' })
      store.setSource('src_2', { notebookId: 'nb_456', project: 'palomino-nas', status: 'active' })
      store.setSource('src_3', { notebookId: 'nb_123', project: 'other', status: 'active' })

      const results = store.querySources({ notebookId: 'nb_123' })

      expect(results.length).toBe(2)
      expect(results).toContainEqual({ id: 'src_1', metadata: expect.objectContaining({ notebookId: 'nb_123' }) })
      expect(results).toContainEqual({ id: 'src_3', metadata: expect.objectContaining({ notebookId: 'nb_123' }) })
    })
  })
})
