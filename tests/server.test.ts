import { MCPServer } from '../src/server'

describe('MCPServer', () => {
  let server: MCPServer

  beforeEach(() => {
    // Mock OAuth credentials
    process.env.HOME = '/tmp'
    server = new MCPServer()
  })

  test('initializes successfully', () => {
    expect(server).toBeDefined()
  })

  test('registers 14 MCP tools', () => {
    const tools = server.getTools()

    expect(tools.length).toBe(14)
  })

  test('registers metadata operation tools', () => {
    const tools = server.getTools()
    const toolNames = tools.map((t: any) => t.name)

    expect(toolNames).toContain('notebooklm_validate_metadata')
    expect(toolNames).toContain('notebooklm_get_metadata')
    expect(toolNames).toContain('notebooklm_set_metadata')
    expect(toolNames).toContain('notebooklm_query_metadata')
  })

  test('registers notebook operation tools', () => {
    const tools = server.getTools()
    const toolNames = tools.map((t: any) => t.name)

    expect(toolNames).toContain('notebooklm_list_notebooks')
    expect(toolNames).toContain('notebooklm_get_notebook')
    expect(toolNames).toContain('notebooklm_create_notebook')
    expect(toolNames).toContain('notebooklm_delete_notebook')
    expect(toolNames).toContain('notebooklm_share_notebook')
  })

  test('registers source operation tools', () => {
    const tools = server.getTools()
    const toolNames = tools.map((t: any) => t.name)

    expect(toolNames).toContain('notebooklm_add_sources')
    expect(toolNames).toContain('notebooklm_get_source')
    expect(toolNames).toContain('notebooklm_remove_sources')
  })

  test('registers audio overview operation tools', () => {
    const tools = server.getTools()
    const toolNames = tools.map((t: any) => t.name)

    expect(toolNames).toContain('notebooklm_generate_audio')
    expect(toolNames).toContain('notebooklm_delete_audio')
  })

  describe('tool handlers', () => {
    test('validates metadata via validate_metadata tool', async () => {
      const request = {
        method: 'tools/call',
        params: {
          name: 'notebooklm_validate_metadata',
          arguments: {
            metadata: {
              type: 'notebook-source',
              project: 'test',
              status: 'active'
            }
          }
        }
      }

      const result = await server.handleToolCall(request)

      expect(result.content[0].text).toContain('"valid": true')
    })

    test('returns error for invalid metadata', async () => {
      const request = {
        method: 'tools/call',
        params: {
          name: 'notebooklm_validate_metadata',
          arguments: {
            metadata: {
              project: 'test'
              // Missing type and status
            }
          }
        }
      }

      const result = await server.handleToolCall(request)

      expect(result.content[0].text).toContain('"valid": false')
      expect(result.content[0].text).toContain('Missing required field')
    })
  })
})
