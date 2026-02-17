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

  clearCredentials() {
    this.credentials = null

    if (fs.existsSync(this.credentialsPath)) {
      fs.unlinkSync(this.credentialsPath)
    }
  }
}
