import { Server } from '@modelcontextprotocol/sdk/server/index.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import {
  ListToolsRequestSchema,
  CallToolRequestSchema
} from '@modelcontextprotocol/sdk/types.js'
import { MetadataManager } from './managers/metadata'
import { MetadataStore } from './storage/metadata-store'
import { CacheManager } from './cache/manager'
import { GoogleDocsClient } from './clients/google-docs'
import { NotebookLMClient } from './clients/notebooklm'
import { OAuth2Manager } from './auth/oauth'

export class MCPServer {
  private server: Server
  private tools: any[]
  private metadataManager: MetadataManager | null = null
  private oauth: OAuth2Manager

  constructor() {
    this.server = new Server(
      {
        name: 'notebooklm-mcp',
        version: '1.0.0'
      },
      {
        capabilities: {
          tools: {}
        }
      }
    )

    this.oauth = new OAuth2Manager()

    // Initialize metadata manager if credentials exist
    if (this.oauth.hasCredentials()) {
      this.initializeMetadataManager()
    }

    this.tools = this.defineTools()
    this.registerToolHandlers()
  }

  private async initializeMetadataManager() {
    try {
      const token = await this.oauth.getValidToken()

      const store = new MetadataStore()
      await store.load()

      const cache = new CacheManager()
      const googleDocs = new GoogleDocsClient(token)
      const notebookLM = new NotebookLMClient(token)

      this.metadataManager = new MetadataManager(store, cache, googleDocs, notebookLM)
    } catch (error) {
      console.error('Failed to initialize metadata manager:', error)
    }
  }

  private defineTools() {
    return [
      // Metadata operations
      {
        name: 'notebooklm_validate_metadata',
        description: 'Validate metadata against schema',
        inputSchema: {
          type: 'object',
          properties: {
            metadata: {
              type: 'object',
              description: 'Metadata to validate'
            }
          },
          required: ['metadata']
        }
      },
      {
        name: 'notebooklm_get_metadata',
        description: 'Get metadata for a notebook or source',
        inputSchema: {
          type: 'object',
          properties: {
            type: {
              type: 'string',
              enum: ['notebook', 'source'],
              description: 'Type of resource'
            },
            id: {
              type: 'string',
              description: 'Resource ID'
            }
          },
          required: ['type', 'id']
        }
      },
      {
        name: 'notebooklm_set_metadata',
        description: 'Set metadata for a notebook or source',
        inputSchema: {
          type: 'object',
          properties: {
            type: {
              type: 'string',
              enum: ['notebook', 'source'],
              description: 'Type of resource'
            },
            id: {
              type: 'string',
              description: 'Resource ID'
            },
            metadata: {
              type: 'object',
              description: 'Metadata to set'
            }
          },
          required: ['type', 'id', 'metadata']
        }
      },
      {
        name: 'notebooklm_query_metadata',
        description: 'Query notebooks or sources by metadata',
        inputSchema: {
          type: 'object',
          properties: {
            type: {
              type: 'string',
              enum: ['notebook', 'source'],
              description: 'Type of resource'
            },
            filter: {
              type: 'object',
              description: 'Metadata filter'
            }
          },
          required: ['type', 'filter']
        }
      },
      // Notebook operations
      {
        name: 'notebooklm_list_notebooks',
        description: 'List recently viewed notebooks',
        inputSchema: {
          type: 'object',
          properties: {
            pageSize: {
              type: 'number',
              description: 'Number of notebooks to return'
            }
          }
        }
      },
      {
        name: 'notebooklm_get_notebook',
        description: 'Get notebook details with sources',
        inputSchema: {
          type: 'object',
          properties: {
            notebookId: {
              type: 'string',
              description: 'Notebook ID'
            }
          },
          required: ['notebookId']
        }
      },
      {
        name: 'notebooklm_create_notebook',
        description: 'Create a new notebook',
        inputSchema: {
          type: 'object',
          properties: {
            title: {
              type: 'string',
              description: 'Notebook title'
            },
            description: {
              type: 'string',
              description: 'Notebook description'
            }
          },
          required: ['title']
        }
      },
      {
        name: 'notebooklm_delete_notebook',
        description: 'Delete notebook(s)',
        inputSchema: {
          type: 'object',
          properties: {
            notebookIds: {
              type: 'array',
              items: { type: 'string' },
              description: 'Notebook IDs to delete'
            }
          },
          required: ['notebookIds']
        }
      },
      {
        name: 'notebooklm_share_notebook',
        description: 'Share notebook with a user',
        inputSchema: {
          type: 'object',
          properties: {
            notebookId: {
              type: 'string',
              description: 'Notebook ID'
            },
            userEmail: {
              type: 'string',
              description: 'User email address'
            },
            role: {
              type: 'string',
              enum: ['Owner', 'Writer', 'Reader'],
              description: 'Access role'
            }
          },
          required: ['notebookId', 'userEmail', 'role']
        }
      },
      // Source operations
      {
        name: 'notebooklm_add_sources',
        description: 'Add sources to a notebook',
        inputSchema: {
          type: 'object',
          properties: {
            notebookId: {
              type: 'string',
              description: 'Notebook ID'
            },
            sources: {
              type: 'array',
              description: 'Sources to add'
            }
          },
          required: ['notebookId', 'sources']
        }
      },
      {
        name: 'notebooklm_get_source',
        description: 'Get source details',
        inputSchema: {
          type: 'object',
          properties: {
            sourceId: {
              type: 'string',
              description: 'Source ID'
            }
          },
          required: ['sourceId']
        }
      },
      {
        name: 'notebooklm_remove_sources',
        description: 'Remove sources from a notebook',
        inputSchema: {
          type: 'object',
          properties: {
            sourceIds: {
              type: 'array',
              items: { type: 'string' },
              description: 'Source IDs to remove'
            }
          },
          required: ['sourceIds']
        }
      },
      // Audio overview operations
      {
        name: 'notebooklm_generate_audio',
        description: 'Generate audio overview for a notebook',
        inputSchema: {
          type: 'object',
          properties: {
            notebookId: {
              type: 'string',
              description: 'Notebook ID'
            },
            options: {
              type: 'object',
              properties: {
                sourceIds: {
                  type: 'array',
                  items: { type: 'string' },
                  description: 'Specific sources to include'
                },
                episodeFocus: {
                  type: 'string',
                  description: 'Topics to highlight'
                },
                languageCode: {
                  type: 'string',
                  description: 'Language code'
                }
              }
            }
          },
          required: ['notebookId']
        }
      },
      {
        name: 'notebooklm_delete_audio',
        description: 'Delete audio overview',
        inputSchema: {
          type: 'object',
          properties: {
            notebookId: {
              type: 'string',
              description: 'Notebook ID'
            }
          },
          required: ['notebookId']
        }
      }
    ]
  }

  private registerToolHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: this.tools
    }))

    this.server.setRequestHandler(CallToolRequestSchema, async (request: any) => {
      return this.handleToolCall(request)
    })
  }

  async handleToolCall(request: any) {
    const { name, arguments: args } = request.params

    // validate_metadata doesn't require authentication
    if (name === 'notebooklm_validate_metadata') {
      try {
        if (this.metadataManager) {
          const validationResult = await this.metadataManager.validateMetadata(args.metadata)
          return {
            content: [{
              type: 'text',
              text: JSON.stringify(validationResult, null, 2)
            }]
          }
        } else {
          // Create temporary validator when no metadata manager exists
          const { MetadataValidator } = await import('./validators/schema')
          const validator = new MetadataValidator()
          const validationResult = validator.validate(args.metadata)
          return {
            content: [{
              type: 'text',
              text: JSON.stringify(validationResult, null, 2)
            }]
          }
        }
      } catch (error) {
        return {
          content: [{
            type: 'text',
            text: JSON.stringify({
              error: 'EXECUTION_ERROR',
              message: (error as Error).message
            })
          }]
        }
      }
    }

    // Check authentication for all other operations
    if (!this.metadataManager) {
      return {
        content: [{
          type: 'text',
          text: JSON.stringify({
            error: 'AUTH_REQUIRED',
            message: 'Authentication required. Run setup to authenticate with Google.'
          })
        }]
      }
    }

    try {
      switch (name) {
        // Metadata operations

        case 'notebooklm_get_metadata':
          const metadata = args.type === 'notebook'
            ? await this.metadataManager!.getNotebookMetadata(args.id)
            : await this.metadataManager!.getSourceMetadata(args.id)

          return {
            content: [{
              type: 'text',
              text: JSON.stringify(metadata, null, 2)
            }]
          }

        case 'notebooklm_set_metadata':
          if (args.type === 'notebook') {
            await this.metadataManager!.setNotebookMetadata(args.id, args.metadata)
          } else {
            await this.metadataManager!.setSourceMetadata(args.id, args.metadata)
          }

          return {
            content: [{
              type: 'text',
              text: JSON.stringify({ success: true })
            }]
          }

        case 'notebooklm_query_metadata':
          const results = args.type === 'notebook'
            ? await this.metadataManager!.queryNotebooks(args.filter)
            : await this.metadataManager!.querySources(args.filter)

          return {
            content: [{
              type: 'text',
              text: JSON.stringify(results, null, 2)
            }]
          }

        // NotebookLM API operations (stubs)
        default:
          return {
            content: [{
              type: 'text',
              text: JSON.stringify({
                error: 'NOT_IMPLEMENTED',
                message: `Tool ${name} not yet implemented. This is a stub for the NotebookLM API.`
              })
            }]
          }
      }
    } catch (error) {
      return {
        content: [{
          type: 'text',
          text: JSON.stringify({
            error: 'EXECUTION_ERROR',
            message: (error as Error).message
          })
        }]
      }
    }
  }

  getTools() {
    return this.tools
  }

  async start() {
    const transport = new StdioServerTransport()
    await this.server.connect(transport)
    console.error('NotebookLM MCP Server started')
  }
}
