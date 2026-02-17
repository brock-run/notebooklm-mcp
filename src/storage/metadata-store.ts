import * as fs from 'fs'
import * as path from 'path'
import * as os from 'os'

export interface NotebookMetadata {
  project: string
  status: string
  area?: string
  tags?: string[]
  created?: string
  modified?: string
  customFields?: Record<string, any>
}

export interface SourceMetadata {
  notebookId: string
  project?: string
  status?: string
  sourceType?: string
  tags?: string[]
  customFields?: Record<string, any>
}

interface MetadataData {
  version: string
  notebooks: Record<string, NotebookMetadata>
  sources: Record<string, SourceMetadata>
}

export class MetadataStore {
  private dataDir: string
  private metadataPath: string
  private data: MetadataData

  constructor(dataDir: string = path.join(process.env.HOME || os.homedir(), '.notebooklm-mcp')) {
    this.dataDir = dataDir
    this.metadataPath = path.join(dataDir, 'metadata.json')
    this.data = {
      version: '1.0',
      notebooks: {},
      sources: {}
    }
  }

  async load(): Promise<void> {
    // Ensure directory exists
    if (!fs.existsSync(this.dataDir)) {
      fs.mkdirSync(this.dataDir, { recursive: true })
    }

    // Check if metadata file exists
    if (!fs.existsSync(this.metadataPath)) {
      // Initialize with empty structure
      this.data = {
        version: '1.0',
        notebooks: {},
        sources: {}
      }
      return
    }

    try {
      // Load existing metadata
      const content = fs.readFileSync(this.metadataPath, 'utf-8')
      this.data = JSON.parse(content)
    } catch (error) {
      // Handle corrupted JSON
      const backupPath = `${this.metadataPath}.backup`
      fs.copyFileSync(this.metadataPath, backupPath)

      // Initialize with empty structure
      this.data = {
        version: '1.0',
        notebooks: {},
        sources: {}
      }
    }
  }

  async save(): Promise<void> {
    // Atomic write: write to temp file then rename
    const tmpPath = `${this.metadataPath}.tmp`

    fs.writeFileSync(tmpPath, JSON.stringify(this.data, null, 2), 'utf-8')
    fs.renameSync(tmpPath, this.metadataPath)
  }

  getData(): MetadataData {
    return this.data
  }

  getNotebook(id: string): NotebookMetadata | null {
    return this.data.notebooks[id] || null
  }

  setNotebook(id: string, metadata: NotebookMetadata): void {
    this.data.notebooks[id] = metadata
  }

  deleteNotebook(id: string): void {
    delete this.data.notebooks[id]
  }

  getSource(id: string): SourceMetadata | null {
    return this.data.sources[id] || null
  }

  setSource(id: string, metadata: SourceMetadata): void {
    this.data.sources[id] = metadata
  }

  deleteSource(id: string): void {
    delete this.data.sources[id]
  }

  queryNotebooks(filter: Partial<NotebookMetadata>): Array<{ id: string; metadata: NotebookMetadata }> {
    const results: Array<{ id: string; metadata: NotebookMetadata }> = []

    for (const [id, metadata] of Object.entries(this.data.notebooks)) {
      let matches = true

      for (const [key, value] of Object.entries(filter)) {
        if ((metadata as any)[key] !== value) {
          matches = false
          break
        }
      }

      if (matches) {
        results.push({ id, metadata })
      }
    }

    return results
  }

  querySources(filter: Partial<SourceMetadata>): Array<{ id: string; metadata: SourceMetadata }> {
    const results: Array<{ id: string; metadata: SourceMetadata }> = []

    for (const [id, metadata] of Object.entries(this.data.sources)) {
      let matches = true

      for (const [key, value] of Object.entries(filter)) {
        if ((metadata as any)[key] !== value) {
          matches = false
          break
        }
      }

      if (matches) {
        results.push({ id, metadata })
      }
    }

    return results
  }
}
