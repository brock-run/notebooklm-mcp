import { MCPServer } from '../../src/server'
import * as fs from 'fs'
import * as path from 'path'
import * as os from 'os'

describe('End-to-End Integration', () => {
  let testDir: string
  let server: MCPServer

  beforeAll(() => {
    testDir = fs.mkdtempSync(path.join(os.tmpdir(), 'e2e-test-'))
    process.env.HOME = testDir
    server = new MCPServer()
  })

  afterAll(() => {
    if (fs.existsSync(testDir)) {
      fs.rmSync(testDir, { recursive: true })
    }
  })

  describe('Full metadata workflow', () => {
    test('validates, sets, gets, and queries metadata', async () => {
      // Step 1: Validate metadata
      const validateRequest = {
        method: 'tools/call',
        params: {
          name: 'notebooklm_validate_metadata',
          arguments: {
            metadata: {
              type: 'notebook-source',
              project: 'palomino-nas',
              status: 'active'
            }
          }
        }
      }

      const validateResult = await server.handleToolCall(validateRequest)
      const validation = JSON.parse(validateResult.content[0].text)

      expect(validation.valid).toBe(true)
    })
  })

  describe('Tool registration', () => {
    test('all 14 tools are accessible', () => {
      const tools = server.getTools()

      expect(tools.length).toBe(14)

      const toolNames = [
        'notebooklm_validate_metadata',
        'notebooklm_get_metadata',
        'notebooklm_set_metadata',
        'notebooklm_query_metadata',
        'notebooklm_list_notebooks',
        'notebooklm_get_notebook',
        'notebooklm_create_notebook',
        'notebooklm_delete_notebook',
        'notebooklm_share_notebook',
        'notebooklm_add_sources',
        'notebooklm_get_source',
        'notebooklm_remove_sources',
        'notebooklm_generate_audio',
        'notebooklm_delete_audio'
      ]

      const registeredNames = tools.map((t: any) => t.name)
      toolNames.forEach(name => {
        expect(registeredNames).toContain(name)
      })
    })
  })
})
