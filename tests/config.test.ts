import { CONFIG } from '../src/config'
import * as path from 'path'
import * as os from 'os'

describe('CONFIG', () => {
  test('has correct config directory', () => {
    const expected = path.join(os.homedir(), '.notebooklm-mcp')
    expect(CONFIG.configDir).toBe(expected)
  })

  test('has correct OAuth scopes', () => {
    expect(CONFIG.oauth.scopes).toContain('https://www.googleapis.com/auth/cloud-platform')
    expect(CONFIG.oauth.scopes).toContain('https://www.googleapis.com/auth/documents')
    expect(CONFIG.oauth.scopes).toContain('https://www.googleapis.com/auth/drive.readonly')
  })

  test('has correct redirect URI', () => {
    expect(CONFIG.oauth.redirectUri).toBe('http://localhost:3000/oauth2callback')
  })

  test('has correct NotebookLM API base URL pattern', () => {
    expect(CONFIG.notebookLM.baseUrlPattern).toContain('discoveryengine.googleapis.com')
  })

  test('has correct cache TTLs', () => {
    expect(CONFIG.cache.notebookTTL).toBe(300) // 5 minutes
    expect(CONFIG.cache.sourceTTL).toBe(120)   // 2 minutes
    expect(CONFIG.cache.metadataTTL).toBe(30)  // 30 seconds
  })
})
