import { GoogleDocsClient } from '../../src/clients/google-docs'

describe('GoogleDocsClient', () => {
  let client: GoogleDocsClient
  const mockToken = 'test-access-token'

  beforeEach(() => {
    client = new GoogleDocsClient(mockToken)
  })

  test('initializes with access token', () => {
    expect(client).toBeDefined()
  })

  test('getCustomProperties throws not implemented error', async () => {
    await expect(
      client.getCustomProperties('doc-id-123')
    ).rejects.toThrow('Google Docs API not yet implemented')
  })

  test('setCustomProperties throws not implemented error', async () => {
    await expect(
      client.setCustomProperties('doc-id-123', { project: 'test', status: 'active' })
    ).rejects.toThrow('Google Docs API not yet implemented')
  })

  test('validateDocAccess throws not implemented error', async () => {
    await expect(
      client.validateDocAccess('doc-id-123')
    ).rejects.toThrow('Google Docs API not yet implemented')
  })
})
