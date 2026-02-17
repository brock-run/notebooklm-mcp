import { MetadataStore, NotebookMetadata, SourceMetadata } from '../storage/metadata-store'
import { CacheManager } from '../cache/manager'
import { GoogleDocsClient } from '../clients/google-docs'
import { NotebookLMClient } from '../clients/notebooklm'
import { MetadataValidator, ValidationResult } from '../validators/schema'
import { CONFIG } from '../config'

export class MetadataManager {
  private store: MetadataStore
  private cache: CacheManager
  private googleDocs: GoogleDocsClient
  private notebookLM: NotebookLMClient
  private validator: MetadataValidator

  constructor(
    store: MetadataStore,
    cache: CacheManager,
    googleDocs: GoogleDocsClient,
    notebookLM: NotebookLMClient
  ) {
    this.store = store
    this.cache = cache
    this.googleDocs = googleDocs
    this.notebookLM = notebookLM
    this.validator = new MetadataValidator()
  }

  async getNotebookMetadata(notebookId: string): Promise<NotebookMetadata | null> {
    const cacheKey = `metadata-notebook-${notebookId}`

    // Check cache first
    const cached = this.cache.get(cacheKey)
    if (cached) {
      return cached
    }

    // Get from local store
    const metadata = this.store.getNotebook(notebookId)

    if (metadata) {
      // Cache for 30 seconds
      this.cache.set(cacheKey, metadata, CONFIG.cache.metadataTTL)
    }

    return metadata
  }

  async setNotebookMetadata(notebookId: string, metadata: NotebookMetadata): Promise<void> {
    // Update local store
    this.store.setNotebook(notebookId, metadata)

    // Invalidate cache
    const cacheKey = `metadata-notebook-${notebookId}`
    this.cache.invalidate(cacheKey)

    // TODO: Update API-native fields in NotebookLM API (when implemented)
    // TODO: Update Google Docs custom properties (when implemented)
  }

  async getSourceMetadata(sourceId: string): Promise<SourceMetadata | null> {
    const cacheKey = `metadata-source-${sourceId}`

    // Check cache first
    const cached = this.cache.get(cacheKey)
    if (cached) {
      return cached
    }

    // Get from local store
    const metadata = this.store.getSource(sourceId)

    if (metadata) {
      // Cache for 30 seconds
      this.cache.set(cacheKey, metadata, CONFIG.cache.metadataTTL)
    }

    return metadata
  }

  async setSourceMetadata(sourceId: string, metadata: SourceMetadata): Promise<void> {
    // Update local store
    this.store.setSource(sourceId, metadata)

    // Invalidate cache
    const cacheKey = `metadata-source-${sourceId}`
    this.cache.invalidate(cacheKey)

    // TODO: Update Google Docs custom properties if sourceType is google-doc
  }

  async validateMetadata(metadata: any): Promise<ValidationResult> {
    return this.validator.validate(metadata)
  }

  async queryNotebooks(filter: Partial<NotebookMetadata>): Promise<Array<{ id: string; metadata: NotebookMetadata }>> {
    return this.store.queryNotebooks(filter)
  }

  async querySources(filter: Partial<SourceMetadata>): Promise<Array<{ id: string; metadata: SourceMetadata }>> {
    return this.store.querySources(filter)
  }
}
