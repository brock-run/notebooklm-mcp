import * as fs from 'fs'
import * as path from 'path'
import { CONFIG } from '../config'

export interface Credentials {
  access_token: string
  refresh_token: string
  expiry_date: number
  token_type: string
}

export class OAuth2Manager {
  private configDir: string
  private credentialsPath: string
  private credentials: Credentials | null = null

  constructor(configDir: string = CONFIG.configDir) {
    this.configDir = configDir
    this.credentialsPath = path.join(configDir, CONFIG.credentialsFile)

    // Ensure config directory exists
    if (!fs.existsSync(this.configDir)) {
      fs.mkdirSync(this.configDir, { recursive: true })
    }

    // Load credentials if they exist
    this.loadCredentials()
  }

  private loadCredentials() {
    if (fs.existsSync(this.credentialsPath)) {
      const data = fs.readFileSync(this.credentialsPath, 'utf-8')
      this.credentials = JSON.parse(data)
    }
  }

  hasCredentials(): boolean {
    return this.credentials !== null
  }

  getCredentials(): Credentials | null {
    return this.credentials
  }

  saveCredentials(credentials: Credentials) {
    this.credentials = credentials
    fs.writeFileSync(
      this.credentialsPath,
      JSON.stringify(credentials, null, 2),
      'utf-8'
    )

    // Set file permissions to 600 (owner read/write only)
    fs.chmodSync(this.credentialsPath, 0o600)
  }

  isTokenExpired(): boolean {
    if (!this.credentials) {
      return true
    }

    return Date.now() >= this.credentials.expiry_date
  }

  async getValidToken(): Promise<string> {
    if (!this.credentials) {
      throw new Error('No credentials found. Run setup to authenticate.')
    }

    // Check if token is expired
    if (!this.isTokenExpired()) {
      return this.credentials.access_token
    }

    // Refresh token
    await this.refreshAccessToken()

    return this.credentials.access_token
  }

  private async refreshAccessToken(): Promise<void> {
    if (!this.credentials) {
      throw new Error('No credentials to refresh')
    }

    const response = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        client_id: CONFIG.oauth.clientId,
        client_secret: CONFIG.oauth.clientSecret,
        refresh_token: this.credentials.refresh_token,
        grant_type: 'refresh_token'
      })
    })

    if (!response.ok) {
      throw new Error('Token refresh failed: ' + response.statusText)
    }

    const tokens: any = await response.json()

    // Update credentials
    this.credentials.access_token = tokens.access_token
    this.credentials.expiry_date = Date.now() + (tokens.expires_in * 1000)

    // Save updated credentials
    this.saveCredentials(this.credentials)
  }

  clearCredentials() {
    this.credentials = null

    if (fs.existsSync(this.credentialsPath)) {
      fs.unlinkSync(this.credentialsPath)
    }
  }
}
