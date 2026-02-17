import { MetadataValidator } from '../../src/validators/schema'

describe('MetadataValidator', () => {
  let validator: MetadataValidator

  beforeEach(() => {
    validator = new MetadataValidator()
  })

  describe('validate', () => {
    test('accepts valid metadata with all required fields', () => {
      const metadata = {
        type: 'notebook-source',
        project: 'palomino-nas',
        status: 'active'
      }

      const result = validator.validate(metadata)

      expect(result.valid).toBe(true)
      expect(result.errors).toEqual([])
      expect(result.warnings).toEqual([])
    })

    test('rejects metadata missing required field: type', () => {
      const metadata = {
        project: 'test-project',
        status: 'active'
      }

      const result = validator.validate(metadata)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Missing required field: type')
    })

    test('rejects metadata missing required field: project', () => {
      const metadata = {
        type: 'notebook-source',
        status: 'active'
      }

      const result = validator.validate(metadata)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Missing required field: project')
    })

    test('rejects metadata missing required field: status', () => {
      const metadata = {
        type: 'notebook-source',
        project: 'test-project'
      }

      const result = validator.validate(metadata)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Missing required field: status')
    })

    test('rejects invalid status value', () => {
      const metadata = {
        type: 'notebook-source',
        project: 'test-project',
        status: 'invalid-status'
      }

      const result = validator.validate(metadata)

      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Invalid status: must be one of active, archived, reference, in-progress')
    })

    test('accepts valid status: active', () => {
      const metadata = {
        type: 'notebook-source',
        project: 'test',
        status: 'active'
      }

      expect(validator.validate(metadata).valid).toBe(true)
    })

    test('accepts valid status: archived', () => {
      const metadata = {
        type: 'notebook-source',
        project: 'test',
        status: 'archived'
      }

      expect(validator.validate(metadata).valid).toBe(true)
    })

    test('accepts valid status: reference', () => {
      const metadata = {
        type: 'notebook-source',
        project: 'test',
        status: 'reference'
      }

      expect(validator.validate(metadata).valid).toBe(true)
    })

    test('accepts valid status: in-progress', () => {
      const metadata = {
        type: 'notebook-source',
        project: 'test',
        status: 'in-progress'
      }

      expect(validator.validate(metadata).valid).toBe(true)
    })

    test('accepts metadata with optional fields', () => {
      const metadata = {
        type: 'notebook-source',
        project: 'palomino-nas',
        status: 'active',
        area: 'vocation/spreetail',
        tags: ['infrastructure', 'backup'],
        created: '2026-02-16',
        modified: '2026-02-16'
      }

      expect(validator.validate(metadata).valid).toBe(true)
    })
  })
})
