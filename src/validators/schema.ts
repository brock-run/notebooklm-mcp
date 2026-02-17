export interface Metadata {
  type: string
  project: string
  status: string
  area?: string
  created?: string
  modified?: string
  tags?: string[]
  customFields?: Record<string, any>
  schema_version?: string
}

export interface ValidationResult {
  valid: boolean
  errors: string[]
  warnings: string[]
}

export class MetadataValidator {
  private requiredFields = ['type', 'project', 'status']
  private validStatuses = ['active', 'archived', 'reference', 'in-progress']

  validate(metadata: any): ValidationResult {
    const errors: string[] = []
    const warnings: string[] = []

    // Check required fields
    for (const field of this.requiredFields) {
      if (!metadata[field]) {
        errors.push(`Missing required field: ${field}`)
      }
    }

    // Validate status enum (only if status is present)
    if (metadata.status && !this.validStatuses.includes(metadata.status)) {
      errors.push(`Invalid status: must be one of ${this.validStatuses.join(', ')}`)
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings
    }
  }
}
