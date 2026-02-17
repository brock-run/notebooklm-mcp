import * as path from 'path'
import * as os from 'os'

export const CONFIG = {
  configDir: path.join(os.homedir(), '.notebooklm-mcp'),
  credentialsFile: 'credentials.json',
  metadataFile: 'metadata.json',
  cacheDir: 'cache',
  logsDir: 'logs',

  oauth: {
    clientId: process.env.GOOGLE_CLIENT_ID || '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    redirectUri: 'http://localhost:3000/oauth2callback',
    scopes: [
      'https://www.googleapis.com/auth/cloud-platform',
      'https://www.googleapis.com/auth/documents',
      'https://www.googleapis.com/auth/drive.readonly'
    ]
  },

  notebookLM: {
    baseUrlPattern: 'https://{location}-discoveryengine.googleapis.com/v1alpha',
    defaultLocation: 'us'
  },

  cache: {
    notebookTTL: 300,    // 5 minutes
    sourceTTL: 120,      // 2 minutes
    metadataTTL: 30      // 30 seconds
  }
}
