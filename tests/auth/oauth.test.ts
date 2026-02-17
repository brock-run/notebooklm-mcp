import { OAuth2Manager, Credentials } from '../../src/auth/oauth'
import * as fs from 'fs'
import * as path from 'path'
import * as os from 'os'

describe('OAuth2Manager', () => {
  let testConfigDir: string
  let oauth: OAuth2Manager

  beforeEach(() => {
    // Create temp directory for tests
    testConfigDir = fs.mkdtempSync(path.join(os.tmpdir(), 'oauth-test-'))
    oauth = new OAuth2Manager(testConfigDir)
  })

  afterEach(() => {
    // Cleanup temp directory
    if (fs.existsSync(testConfigDir)) {
      fs.rmSync(testConfigDir, { recursive: true })
    }
  })

  describe('initialization', () => {
    test('initializes without credentials', () => {
      expect(oauth.hasCredentials()).toBe(false)
    })

    test('creates config directory if not exists', () => {
      expect(fs.existsSync(testConfigDir)).toBe(true)
    })
  })

  describe('credentials loading', () => {
    test('loads existing credentials from file', () => {
      const credentials: Credentials = {
        access_token: 'test-access-token',
        refresh_token: 'test-refresh-token',
        expiry_date: Date.now() + 3600000,
        token_type: 'Bearer'
      }

      const credPath = path.join(testConfigDir, 'credentials.json')
      fs.writeFileSync(credPath, JSON.stringify(credentials))

      const oauth2 = new OAuth2Manager(testConfigDir)

      expect(oauth2.hasCredentials()).toBe(true)
      expect(oauth2.getCredentials()).toEqual(credentials)
    })

    test('returns null for non-existent credentials', () => {
      expect(oauth.getCredentials()).toBeNull()
    })
  })

  describe('credentials saving', () => {
    test('saves credentials to file', () => {
      const credentials: Credentials = {
        access_token: 'new-access-token',
        refresh_token: 'new-refresh-token',
        expiry_date: Date.now() + 3600000,
        token_type: 'Bearer'
      }

      oauth.saveCredentials(credentials)

      const credPath = path.join(testConfigDir, 'credentials.json')
      expect(fs.existsSync(credPath)).toBe(true)

      const saved = JSON.parse(fs.readFileSync(credPath, 'utf-8'))
      expect(saved).toEqual(credentials)
    })

    test('overwrites existing credentials', () => {
      const oldCreds: Credentials = {
        access_token: 'old-token',
        refresh_token: 'old-refresh',
        expiry_date: Date.now() + 1000,
        token_type: 'Bearer'
      }

      oauth.saveCredentials(oldCreds)

      const newCreds: Credentials = {
        access_token: 'new-token',
        refresh_token: 'new-refresh',
        expiry_date: Date.now() + 3600000,
        token_type: 'Bearer'
      }

      oauth.saveCredentials(newCreds)

      expect(oauth.getCredentials()).toEqual(newCreds)
    })
  })

  describe('token expiry checking', () => {
    test('detects expired token', () => {
      const credentials: Credentials = {
        access_token: 'test-token',
        refresh_token: 'test-refresh',
        expiry_date: Date.now() - 1000, // Expired 1 second ago
        token_type: 'Bearer'
      }

      oauth.saveCredentials(credentials)

      expect(oauth.isTokenExpired()).toBe(true)
    })

    test('detects valid token', () => {
      const credentials: Credentials = {
        access_token: 'test-token',
        refresh_token: 'test-refresh',
        expiry_date: Date.now() + 3600000, // Valid for 1 hour
        token_type: 'Bearer'
      }

      oauth.saveCredentials(credentials)

      expect(oauth.isTokenExpired()).toBe(false)
    })

    test('returns true for missing credentials', () => {
      expect(oauth.isTokenExpired()).toBe(true)
    })
  })

  describe('credentials clearing', () => {
    test('clears credentials from memory and disk', () => {
      const credentials: Credentials = {
        access_token: 'test-token',
        refresh_token: 'test-refresh',
        expiry_date: Date.now() + 3600000,
        token_type: 'Bearer'
      }

      oauth.saveCredentials(credentials)

      oauth.clearCredentials()

      expect(oauth.hasCredentials()).toBe(false)
      expect(oauth.getCredentials()).toBeNull()

      const credPath = path.join(testConfigDir, 'credentials.json')
      expect(fs.existsSync(credPath)).toBe(false)
    })
  })

  describe('token refresh', () => {
    beforeEach(() => {
      // Reset fetch mock before each test
      if (global.fetch && jest.isMockFunction(global.fetch)) {
        (global.fetch as jest.Mock).mockReset()
      }
    })

    test('refreshes expired access token', async () => {
      const credentials: Credentials = {
        access_token: 'old-token',
        refresh_token: 'test-refresh-token',
        expiry_date: Date.now() - 1000, // Expired
        token_type: 'Bearer'
      }

      oauth.saveCredentials(credentials)

      // Mock fetch for token refresh
      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          access_token: 'new-access-token',
          expires_in: 3600
        })
      })

      const newToken = await oauth.getValidToken()

      expect(newToken).toBe('new-access-token')
      expect(oauth.isTokenExpired()).toBe(false)
    })

    test('throws error if refresh fails', async () => {
      const credentials: Credentials = {
        access_token: 'old-token',
        refresh_token: 'invalid-refresh-token',
        expiry_date: Date.now() - 1000,
        token_type: 'Bearer'
      }

      oauth.saveCredentials(credentials)

      // Mock fetch failure
      global.fetch = jest.fn().mockResolvedValue({
        ok: false,
        status: 400,
        statusText: 'Bad Request'
      })

      await expect(oauth.getValidToken()).rejects.toThrow('Token refresh failed')
    })

    test('returns current token if not expired', async () => {
      const credentials: Credentials = {
        access_token: 'valid-token',
        refresh_token: 'refresh-token',
        expiry_date: Date.now() + 3600000, // Valid for 1 hour
        token_type: 'Bearer'
      }

      oauth.saveCredentials(credentials)

      const token = await oauth.getValidToken()

      expect(token).toBe('valid-token')
      // fetch should not be called
      expect(global.fetch).not.toHaveBeenCalled()
    })
  })
})
