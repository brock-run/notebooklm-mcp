# NotebookLM MCP Server - Manual Testing Guide

**Version:** 1.0.0
**Last Updated:** 2026-02-17
**Estimated Time:** 30-45 minutes

## Overview

This guide walks you through verifying that the NotebookLM MCP server works correctly through hands-on testing. You'll test metadata validation, OAuth setup, and end-to-end workflows with real scenarios.

## Who This Guide Is For

- Developers setting up the NotebookLM MCP server for the first time
- Users wanting to verify the server works before using it in production
- Anyone troubleshooting setup or integration issues

**Prerequisites:** Technical competence with command-line tools. No prior knowledge of this MCP server required.

## What You'll Need

Before starting, ensure you have:

- **Node.js** ≥18.0.0 (`node --version` to check)
- **npm** ≥7.0.0 (`npm --version` to check)
- **git** installed
- **Claude Code** installed and configured
- **NotebookLM MCP codebase** cloned locally
- **Google Cloud account** (for Phase 2 OAuth setup)
- **30-45 minutes** of uninterrupted time

## Testing Overview

This guide is organized into three progressive phases:

| Phase | Focus | Time | Prerequisites |
|-------|-------|------|---------------|
| **1. No-Auth Testing** | Metadata validation without OAuth | 5-10 min | Build the server |
| **2. Setup & Configuration** | OAuth and Claude Code integration | 10-15 min | Phase 1 complete |
| **3. End-to-End Workflows** | Real usage scenarios | 15-20 min | Phase 2 complete |

Each phase builds on the previous one. If you encounter issues in an early phase, check the troubleshooting sections below if you encounter issues.

## Quick Start

```bash
# 1. Navigate to project directory
cd /path/to/notebooklm-mcp

# 2. Install dependencies
npm install

# 3. Build the server
npm run build

# 4. Verify build succeeded
ls -la dist/

# Expected: dist/ directory with .js files
```

You're ready to begin Phase 1!

---

## Phase 1: No-Auth Testing (5-10 minutes)

**Goal:** Verify that the metadata validation logic works correctly without requiring OAuth setup.

**What You'll Test:**
- ✅ Schema validation accepts valid metadata
- ❌ Schema validation rejects invalid metadata with clear errors
- Edge cases: missing fields, invalid enum values, empty objects

**Why This Matters:** Tests core business logic in isolation. If this fails, there's no point setting up OAuth yet.

### Setup: Install MCP Inspector

The MCP Inspector is a web-based tool for testing MCP servers.

**Requirements:**
- Node.js ≥18.0.0 (verify with `node --version`)
- Port 6274 available (default MCP Inspector port)

```bash
# Install MCP Inspector globally
npm install -g @modelcontextprotocol/inspector
```

### Start the MCP Server with Inspector

The MCP Inspector starts both the server and a web UI in a single command:

```bash
# In the notebooklm-mcp directory
npx @modelcontextprotocol/inspector node dist/index.js
```

**Expected output:**
```
NotebookLM MCP Server started
MCP Inspector running at http://localhost:6274
```

**Your browser should automatically open to http://localhost:6274**. If it doesn't, open this URL manually.

### Test Case 1: Valid Metadata ✅

**Goal:** Confirm validator accepts properly structured metadata.

**In the MCP Inspector web UI:**

1. Click the **"Tools"** tab in the left sidebar
2. Find and click **`notebooklm_validate_metadata`** in the tools list
3. In the input panel, enter this JSON:

```json
{
  "metadata": {
    "type": "notebook-source",
    "project": "AI Research",
    "status": "active",
    "area": "machine-learning",
    "tags": ["ai", "research"]
  }
}
```

4. Click the **"Call Tool"** button

**Expected result (in the response panel):**
```json
{
  "valid": true,
  "errors": [],
  "warnings": []
}
```

**✅ Pass Criteria:** `valid: true` with no errors

---

### Test Case 2: Missing Required Field ❌

**Goal:** Verify validator catches missing required fields.

**In the MCP Inspector, call `notebooklm_validate_metadata` with:**

```json
{
  "metadata": {
    "project": "Test Project",
    "tags": ["test"]
  }
}
```

**Expected result:**
```json
{
  "valid": false,
  "errors": [
    "Missing required field: type",
    "Missing required field: status"
  ],
  "warnings": []
}
```

**✅ Pass Criteria:** `valid: false` with clear errors about missing type and status

---

### Test Case 3: Invalid Status Value ❌

**Goal:** Verify validator checks status enum values.

**In the MCP Inspector, call `notebooklm_validate_metadata` with:**

```json
{
  "metadata": {
    "type": "notebook-source",
    "project": "Test Project",
    "status": "invalid-status",
    "tags": ["test"]
  }
}
```

**Expected result:**
```json
{
  "valid": false,
  "errors": [
    "Invalid status: must be one of active, archived, reference, in-progress"
  ],
  "warnings": []
}
```

**✅ Pass Criteria:** `valid: false` with clear error about invalid status

---

### Test Case 4: Missing All Required Fields ❌

**Goal:** Verify validator finds all missing required fields even when optional fields are present.

**In the MCP Inspector, call `notebooklm_validate_metadata` with:**

```json
{
  "metadata": {
    "tags": ["test"],
    "area": "research"
  }
}
```

**Expected result:**
```json
{
  "valid": false,
  "errors": [
    "Missing required field: type",
    "Missing required field: project",
    "Missing required field: status"
  ],
  "warnings": []
}
```

**✅ Pass Criteria:** `valid: false` with errors for all three missing required fields (type, project, status)

---

### Test Case 5: Empty Metadata Object ❌

**Goal:** Verify validator handles completely empty metadata.

**In the MCP Inspector, call `notebooklm_validate_metadata` with:**

```json
{
  "metadata": {}
}
```

**Expected result:**
```json
{
  "valid": false,
  "errors": [
    "Missing required field: type",
    "Missing required field: project",
    "Missing required field: status"
  ],
  "warnings": []
}
```

**✅ Pass Criteria:** `valid: false` with errors for all three required fields

---

### Test Case 6: Minimal Valid Metadata ✅

**Goal:** Confirm validator accepts metadata with only required fields.

**In the MCP Inspector, call `notebooklm_validate_metadata` with:**

```json
{
  "metadata": {
    "type": "notebook-source",
    "project": "Minimal Project",
    "status": "active"
  }
}
```

**Expected result:**
```json
{
  "valid": true,
  "errors": [],
  "warnings": []
}
```

**✅ Pass Criteria:** `valid: true` with no errors or warnings

---

### Phase 1 Success Criteria

Before proceeding to Phase 2, verify that:

- [ ] **Test Case 1** (Valid Metadata): Returns `valid: true`
- [ ] **Test Case 2** (Missing Required Field): Returns `valid: false` with errors for missing type and status
- [ ] **Test Case 3** (Invalid Status Value): Returns `valid: false` with enum error
- [ ] **Test Case 4** (Missing All Required Fields): Returns `valid: false` with errors for type, project, and status
- [ ] **Test Case 5** (Empty Metadata Object): Returns `valid: false` with errors for all required fields
- [ ] **Test Case 6** (Minimal Valid Metadata): Returns `valid: true`

**If all test cases pass:** The metadata validation logic is working correctly. Stop the MCP Inspector (Ctrl+C) and proceed to Phase 2.

**If any test case fails:** Check the troubleshooting section or review the validator implementation in `src/validators/schema.ts`.

---

## Phase 2: Setup & Configuration (10-15 minutes)

**Goal:** Set up OAuth2 authentication and integrate the NotebookLM MCP server with Claude Code.

**What You'll Test:**
- ✅ Google Cloud OAuth2 credentials created and configured
- ✅ Environment variables properly set
- ✅ MCP server integrated with Claude Code
- ✅ OAuth flow completes successfully

**Why This Matters:** OAuth authentication is required to interact with the NotebookLM API. This phase establishes the authentication foundation for end-to-end testing in Phase 3.

### Step 1: Google Cloud Console Setup

You need OAuth2 credentials from Google Cloud to authenticate with the NotebookLM API.

**1. Create a Google Cloud Project (or use existing)**

1. Go to https://console.cloud.google.com/
2. Click **"Select a project"** dropdown (top left)
3. Click **"New Project"**
4. Enter project name: `NotebookLM MCP` (or your preference)
5. Click **"Create"** and wait for project creation to complete

**2. Enable Required APIs**

1. In the Google Cloud Console, ensure your new project is selected
2. Navigate to **"APIs & Services" > "Library"**
3. Search for and enable these APIs:
   - **NotebookLM API** (if available in your region)
   - **Google Drive API** (for accessing NotebookLM data)
4. Click **"Enable"** for each API

**3. Create OAuth 2.0 Credentials**

1. Navigate to **"APIs & Services" > "Credentials"**
2. Click **"Create Credentials"** > **"OAuth client ID"**
3. If prompted, configure the OAuth consent screen:
   - User Type: **External**
   - App name: `NotebookLM MCP Server`
   - User support email: Your email
   - Developer contact: Your email
   - Click **"Save and Continue"** through remaining screens
4. Back at "Create OAuth client ID":
   - Application type: **Desktop app**
   - Name: `NotebookLM MCP Desktop Client`
   - Click **"Create"**

**4. Download Credentials**

1. After creation, a dialog appears with your credentials
2. Click **"Download JSON"**
3. Save the file as `credentials.json` in your project root directory:
   ```bash
   # Move downloaded file to project root
   mv ~/Downloads/client_secret_*.json /path/to/notebooklm-mcp/credentials.json
   ```

**5. Configure Redirect URIs**

1. In the credentials page, click your OAuth client ID
2. Under **"Authorized redirect URIs"**, add:
   - `http://localhost:3000/oauth2callback`
3. Click **"Save"**

### Step 2: Configure Environment

Create a `.env` file in your project root to store configuration securely.

**1. Create .env file**

```bash
cd /path/to/notebooklm-mcp
touch .env
```

**2. Add required environment variables**

Open `.env` in your editor and add:

```env
# Google OAuth2 Configuration
GOOGLE_CLIENT_ID=your-client-id-here.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret-here

# Optional: Set custom storage location
# CREDENTIALS_PATH=~/.notebooklm-mcp/credentials.json
# METADATA_STORE_PATH=~/.notebooklm-mcp/metadata-store.json
```

**3. Fill in your credentials**

1. Open the `credentials.json` file you downloaded
2. Copy the `client_id` value to `GOOGLE_CLIENT_ID` in `.env`
3. Copy the `client_secret` value to `GOOGLE_CLIENT_SECRET` in `.env`

**Example credentials.json structure:**
```json
{
  "installed": {
    "client_id": "123456789-abcdefg.apps.googleusercontent.com",
    "client_secret": "GOCSPX-abc123def456",
    "redirect_uris": ["http://localhost"]
  }
}
```

**4. Verify .env configuration**

```bash
# Check that .env file exists and has content
cat .env | grep -v '^#' | grep -v '^$'
```

**Expected output:**
```
GOOGLE_CLIENT_ID=your-client-id-here.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret-here
```

**5. Security check**

Verify that `.env` is gitignored:

```bash
# Check .gitignore includes .env
grep -q "^\.env$" .gitignore && echo "✅ .env is gitignored" || echo "❌ WARNING: .env is NOT gitignored"
```

**Expected:** `✅ .env is gitignored`

**If you see the warning:** Add `.env` to your `.gitignore` file immediately:
```bash
echo ".env" >> .gitignore
```

### Step 3: Obtain OAuth Tokens Manually (3 minutes)

Since the server doesn't include an automated OAuth setup script, you'll manually obtain tokens using Google's OAuth 2.0 Playground.

**Why manual tokens?** The OAuth2Manager in the codebase handles token refresh automatically, but initial token acquisition must be done manually using your OAuth credentials.

**1. Open Google OAuth 2.0 Playground**

Navigate to: https://developers.google.com/oauthplayground/

**2. Configure with your OAuth credentials**

1. Click the **gear icon (⚙️)** in the top-right corner
2. Check the box **"Use your own OAuth credentials"**
3. Enter your credentials from `.env`:
   - **OAuth Client ID:** Paste your `GOOGLE_CLIENT_ID` value
   - **OAuth Client Secret:** Paste your `GOOGLE_CLIENT_SECRET` value
4. Click **"Close"**

**3. Select API scopes**

In the left panel under "Step 1: Select & authorize APIs", expand the following and check these scopes:

**Required scopes:**
- `https://www.googleapis.com/auth/cloud-platform` (Google Cloud Platform)
- `https://www.googleapis.com/auth/documents` (Google Docs access)
- `https://www.googleapis.com/auth/drive.readonly` (Read-only Drive access)

**Note:** You can manually enter scopes in the "Input your own scopes" field if they're not listed.

**4. Authorize APIs**

1. Click the blue **"Authorize APIs"** button
2. Select your Google account
3. Review the requested permissions
4. Click **"Allow"** to grant access
5. You'll be redirected back to the OAuth Playground

**5. Exchange authorization code for tokens**

1. The authorization code will be automatically populated in "Step 2"
2. Click the blue **"Exchange authorization code for tokens"** button
3. The response will appear in the right panel with your tokens:

```json
{
  "access_token": "ya29.a0AfH6SMBx...",
  "expires_in": 3599,
  "refresh_token": "1//0gK3...",
  "scope": "https://www.googleapis.com/auth/cloud-platform ...",
  "token_type": "Bearer"
}
```

**6. Copy the tokens**

You'll need both tokens in the next step:
- **access_token:** The long string starting with `ya29.`
- **refresh_token:** The long string starting with `1//`

**7. Create credentials file manually**

Create the credentials file in the expected location:

```bash
# Create directory if it doesn't exist
mkdir -p ~/.notebooklm-mcp

# Create credentials file with your tokens
cat > ~/.notebooklm-mcp/credentials.json <<'EOF'
{
  "access_token": "paste-your-access-token-here",
  "refresh_token": "paste-your-refresh-token-here",
  "expiry_date": 1234567890000,
  "token_type": "Bearer"
}
EOF
```

**Important:** Replace the placeholder values:
- Replace `paste-your-access-token-here` with your actual access_token from the playground
- Replace `paste-your-refresh-token-here` with your actual refresh_token from the playground
- The `expiry_date` value will be updated automatically by the server on first use

**8. Set secure file permissions**

```bash
chmod 600 ~/.notebooklm-mcp/credentials.json
```

This ensures only you can read/write the credentials file.

**9. Verify credentials file was created**

```bash
ls -la ~/.notebooklm-mcp/credentials.json
```

**Expected output:**
```
-rw------- 1 user staff 456 Feb 17 10:30 /Users/user/.notebooklm-mcp/credentials.json
```

**✅ Pass Criteria:**
- Credentials file exists at `~/.notebooklm-mcp/credentials.json`
- File has restricted permissions (600 or `-rw-------`)
- File is non-empty (size > 0 bytes)

**Troubleshooting tips:**

**Issue: "Error: invalid_client" in OAuth Playground**
- **Cause:** Client ID or Client Secret is incorrect
- **Solution:**
  1. Double-check values in your `.env` file
  2. Verify they match your `credentials.json` downloaded from Google Cloud Console
  3. Ensure no extra spaces or quotes when copying

**Issue: "Access blocked: This app's request is invalid"**
- **Cause:** OAuth consent screen not configured properly
- **Solution:**
  1. Go to Google Cloud Console > APIs & Services > OAuth consent screen
  2. Ensure app is published or your email is added as a test user
  3. Verify redirect URIs include the OAuth Playground URI

**Issue: No refresh_token in the response**
- **Cause:** You've already authorized this app before
- **Solution:**
  1. Go to https://myaccount.google.com/permissions
  2. Find "Google OAuth 2.0 Playground" and remove access
  3. Return to OAuth Playground and start from Step 4 again

**Issue: Scopes not available in the list**
- **Cause:** Some APIs may not be enabled yet
- **Solution:**
  1. Manually enter the scope URLs in "Input your own scopes"
  2. Ensure required APIs are enabled in Google Cloud Console

**Issue: Cannot create credentials.json file**
- **Cause:** Permission issues with home directory
- **Solution:**
  1. Check directory exists: `ls -la ~/ | grep notebooklm-mcp`
  2. If permission denied, try: `sudo mkdir -p ~/.notebooklm-mcp && sudo chown $USER ~/.notebooklm-mcp`
  3. Verify write access: `touch ~/.notebooklm-mcp/test.txt && rm ~/.notebooklm-mcp/test.txt`

### Step 4: Verify Token Management (2 minutes)

Now that you have credentials, verify they're stored correctly and understand how token refresh works.

**1. Check stored credentials**

View the credentials file contents:

```bash
cat ~/.notebooklm-mcp/credentials.json
```

**2. Expected JSON structure**

Your credentials file should contain a JSON object with these fields:

```json
{
  "access_token": "ya29.a0AfH6SMBx...",
  "refresh_token": "1//0gK3...",
  "token_type": "Bearer",
  "expiry_date": 1234567890000
}
```

**3. Verify required fields**

Check that all required fields are present:

```bash
# This command checks for all required credential fields
cat ~/.notebooklm-mcp/credentials.json | jq 'has("access_token") and has("refresh_token") and has("token_type") and has("expiry_date")'
```

**Expected output:** `true`

**If you don't have `jq` installed:**
```bash
# Manual verification
cat ~/.notebooklm-mcp/credentials.json | grep -q "access_token" && \
cat ~/.notebooklm-mcp/credentials.json | grep -q "refresh_token" && \
cat ~/.notebooklm-mcp/credentials.json | grep -q "token_type" && \
cat ~/.notebooklm-mcp/credentials.json | grep -q "expiry_date" && \
echo "✅ All required fields present" || \
echo "❌ Missing required fields"
```

**Expected output:** `✅ All required fields present`

**4. Optional: Test token refresh**

The server automatically refreshes expired tokens, but you can test this manually:

**Check current token expiry:**
```bash
# Extract expiry timestamp (milliseconds since epoch)
cat ~/.notebooklm-mcp/credentials.json | jq '.expiry_date'
```

**Example output:** `1234567890000`

**Convert to human-readable date:**
```bash
# macOS
date -r $(cat ~/.notebooklm-mcp/credentials.json | jq '.expiry_date / 1000 | floor')

# Linux
date -d @$(cat ~/.notebooklm-mcp/credentials.json | jq '.expiry_date / 1000 | floor')
```

**Example output:** `Fri Feb 13 15:31:30 PST 2009`

**Understanding token lifecycle:**
- Access tokens typically expire after 1 hour
- The server automatically refreshes tokens when they're within 5 minutes of expiring
- Refresh tokens are long-lived (months to years) and used to obtain new access tokens
- If refresh fails, you'll need to repeat the OAuth Playground process in Step 3

**5. Verification complete checklist**

Before proceeding to Phase 3, confirm:

- [ ] Credentials file exists at `~/.notebooklm-mcp/credentials.json`
- [ ] Credentials file contains all required fields: `access_token`, `refresh_token`, `token_type`, `expiry_date`
- [ ] Credentials file has restricted permissions (not world-readable)
- [ ] You understand that tokens auto-refresh (no manual intervention needed)

**If all checks pass:** Authentication is fully configured! Proceed to Step 5 to integrate with Claude Code.

**If any check fails:** Review the authentication flow in Step 3 or check file permissions.

### Step 5: Claude Code Integration (3 minutes)

Now that OAuth is configured, integrate the NotebookLM MCP server with Claude Code.

**Goal:** Configure Claude Code to use the NotebookLM MCP server and verify all 14 tools are available.

**1. Locate Claude Code MCP configuration**

Claude Code stores MCP server configurations in a JSON file. The location depends on your operating system:

```bash
# macOS
code ~/.config/Claude/claude_desktop_config.json

# Linux
code ~/.config/Claude/claude_desktop_config.json

# Windows (PowerShell)
notepad $env:APPDATA\Claude\claude_desktop_config.json
```

**If the file doesn't exist yet**, create it with this minimal structure:

```json
{
  "mcpServers": {}
}
```

**2. Add NotebookLM MCP server configuration**

Edit the `claude_desktop_config.json` file to add the NotebookLM MCP server entry:

```json
{
  "mcpServers": {
    "notebooklm": {
      "command": "node",
      "args": [
        "/absolute/path/to/notebooklm-mcp/dist/index.js"
      ],
      "env": {
        "GOOGLE_CLIENT_ID": "your-client-id-here.apps.googleusercontent.com",
        "GOOGLE_CLIENT_SECRET": "your-client-secret-here"
      }
    }
  }
}
```

**Important configuration notes:**

- **Replace `/absolute/path/to/notebooklm-mcp`** with your actual project path
  - macOS/Linux example: `/Users/yourusername/Projects/notebooklm-mcp`
  - Windows example: `C:\\Users\\yourusername\\Projects\\notebooklm-mcp`
- **Copy the `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`** values from your `.env` file
- **Use absolute paths** - relative paths like `~/` or `./` will not work
- **Windows users:** Use double backslashes (`\\`) in paths or forward slashes (`/`)

**3. Verify JSON syntax**

Before saving, verify your JSON is valid:

```bash
# macOS/Linux - validate JSON syntax
cat ~/.config/Claude/claude_desktop_config.json | jq '.'

# If you don't have jq, use Python
python3 -m json.tool < ~/.config/Claude/claude_desktop_config.json
```

**Expected:** No syntax errors, formatted JSON output

**If you see errors:** Check for:
- Missing commas between entries
- Trailing commas before closing braces
- Unclosed quotes or brackets
- Incorrect path separators (use `\\` on Windows)

**4. Restart Claude Code**

Close Claude Code completely and reopen it:

```bash
# macOS - Quit Claude Code completely
pkill -9 "Claude"

# Then relaunch from Applications or Spotlight
```

**Windows/Linux:** Fully quit Claude Code from the system tray or task manager, then restart.

**Why restart?** Claude Code only reads MCP configuration on startup. Changes require a full restart (not just closing a window).

**5. Verify server connection in Claude Code**

1. Open Claude Code
2. Start a new conversation
3. Type: **"What MCP servers are connected?"**
4. Look for `notebooklm` in the response

**Expected response includes:**
```
Connected MCP servers:
- notebooklm (14 tools available)
```

**If the server doesn't appear:**
- Check Claude Code logs: Look for errors in the MCP connection logs
- Verify paths are absolute (not relative)
- Ensure Node.js is in your PATH (`which node` or `where node`)
- Verify `.env` file is in project root with correct values

**6. List available tools**

In Claude Code, ask:

**"List all NotebookLM MCP tools"**

**Expected output should show all 14 tools:**

```
NotebookLM MCP Server Tools:

1. notebooklm_validate_metadata
2. notebooklm_get_metadata
3. notebooklm_set_metadata
4. notebooklm_query_metadata
5. notebooklm_list_notebooks
6. notebooklm_get_notebook
7. notebooklm_create_notebook
8. notebooklm_delete_notebook
9. notebooklm_share_notebook
10. notebooklm_add_sources
11. notebooklm_get_source
12. notebooklm_remove_sources
13. notebooklm_generate_audio
14. notebooklm_delete_audio
```

**✅ Pass Criteria:** All 14 tools are listed

**7. Test calling a tool**

In Claude Code, test the metadata validator with correct schema:

**Ask Claude Code:**

> "Use the NotebookLM MCP server to validate this metadata:
> ```json
> {
>   "metadata": {
>     "type": "notebook-source",
>     "project": "Test from Claude Code",
>     "status": "active"
>   }
> }
> ```"

**Expected response:**

Claude Code should call `notebooklm_validate_metadata` and return:

```json
{
  "valid": true,
  "errors": [],
  "warnings": []
}
```

**✅ Pass Criteria:**
- Tool executes without errors
- Returns `valid: true`
- Response includes `errors: []` and `warnings: []`

**If the tool call fails:**
- Check OAuth credentials are properly set in the server config
- Verify the credentials file exists at `~/.notebooklm-mcp/credentials.json`
- Check Claude Code console/logs for error details
- Ensure environment variables are correctly passed in the MCP config

**Congratulations!** The NotebookLM MCP server is now fully integrated with Claude Code.

### Phase 2 Success Criteria

Before proceeding to Phase 3, verify all components are properly configured:

**OAuth Configuration:**
- [ ] Google Cloud project created with NotebookLM API enabled
- [ ] OAuth2 credentials downloaded and saved as `credentials.json`
- [ ] `.env` file created with correct `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`
- [ ] `.env` is gitignored (verify with `grep "^\.env$" .gitignore`)

**Token Management:**
- [ ] OAuth tokens obtained via OAuth Playground
- [ ] Credentials file exists at `~/.notebooklm-mcp/credentials.json`
- [ ] Credentials file contains all required fields (access_token, refresh_token, token_type, expiry_date)
- [ ] Credentials file has secure permissions (600 or `-rw-------`)

**Claude Code Integration:**
- [ ] `claude_desktop_config.json` located and edited
- [ ] NotebookLM MCP server configuration added with absolute paths
- [ ] Environment variables (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`) configured in MCP config
- [ ] JSON syntax validated (no errors with `jq` or Python json.tool)
- [ ] Claude Code restarted completely
- [ ] Server appears in connected MCP servers list
- [ ] All 14 tools are available and listed
- [ ] Test tool call (`notebooklm_validate_metadata`) succeeds with `valid: true`

**If all criteria are met:** Phase 2 is complete! You're ready for end-to-end workflow testing in Phase 3.

**If any criteria fails:** Review the corresponding step above or check the troubleshooting section.
---

## Phase 3: End-to-End Workflows (15-20 minutes)

**Goal:** Test complete usage scenarios that demonstrate the NotebookLM MCP server working end-to-end with real metadata, notebooks, and API interactions.

**What You'll Test:**
- ✅ Creating notebooks with validated metadata
- ✅ Managing metadata lifecycle (create, read, update, delete)
- ✅ Adding sources to notebooks
- ✅ Cache management and performance
- ✅ Error handling and validation

**Why This Matters:** These workflows simulate real-world usage patterns. If these scenarios work, the server is production-ready.

**Prerequisites:**
- Phase 1 complete (metadata validation working)
- Phase 2 complete (OAuth configured and Claude Code integrated)
- Active NotebookLM account with API access

---

### Workflow 1: Create Research Notebook (6 steps)

**Scenario:** You're starting a new AI research project and want to create a NotebookLM notebook with proper metadata tracking.

**Goal:** Demonstrate the full notebook creation workflow with metadata validation, storage, and retrieval.

**Time:** 5-7 minutes

---

#### Step 1: Validate Metadata Before Creation

**In Claude Code, ask:**

> "Validate this metadata for a new AI research notebook:
> ```json
> {
>   "metadata": {
>     "type": "notebook-source",
>     "project": "AI Research",
>     "status": "active",
>     "area": "machine-learning",
>     "tags": ["research", "ai", "deep-learning"]
>   }
> }
> ```"

**Expected behavior:**
- Claude Code calls `notebooklm_validate_metadata`
- Returns `valid: true` with no errors

**Expected response:**
```json
{
  "valid": true,
  "errors": [],
  "warnings": []
}
```

**✅ Pass Criteria:**
- Validation succeeds
- No errors or warnings
- Response confirms metadata structure is correct

**Why this matters:** Validating metadata before creation prevents errors downstream and ensures data quality from the start.

---

#### Step 2: Create Notebook with Metadata

**In Claude Code, ask:**

> "Create a new NotebookLM notebook titled 'Deep Learning Research 2026' with this metadata:
> ```json
> {
>   "type": "notebook-source",
>   "project": "AI Research",
>   "status": "active",
>   "area": "machine-learning",
>   "tags": ["research", "ai", "deep-learning"]
> }
> ```"

**Expected behavior:**
- Claude Code calls `notebooklm_create_notebook` with title
- Returns notebook object with `notebookId`
- Then calls `notebooklm_set_metadata` to save metadata

**Expected response structure:**
```json
{
  "notebookId": "notebook-abc123xyz",
  "title": "Deep Learning Research 2026",
  "created": "2026-02-18T10:30:00Z"
}
```

**✅ Pass Criteria:**
- Notebook created successfully
- `notebookId` returned (format: `notebook-{alphanumeric}`)
- Metadata stored automatically
- No errors in creation or storage

**Save the notebookId:** You'll need this for subsequent steps. Example: `notebook-abc123xyz`

**Why this matters:** Demonstrates the integration between notebook creation and metadata management.

---

#### Step 3: Verify Metadata Storage

**In Claude Code, ask:**

> "Retrieve the metadata for notebook ID `notebook-abc123xyz`"

**Replace `notebook-abc123xyz` with your actual notebook ID from Step 2.**

**Expected behavior:**
- Claude Code calls `notebooklm_get_metadata` with the notebook ID
- Returns the stored metadata with auto-generated timestamps

**Expected response:**
```json
{
  "notebookId": "notebook-abc123xyz",
  "type": "notebook-source",
  "project": "AI Research",
  "status": "active",
  "area": "machine-learning",
  "tags": ["research", "ai", "deep-learning"],
  "created": "2026-02-18T10:30:15Z",
  "modified": "2026-02-18T10:30:15Z"
}
```

**✅ Pass Criteria:**
- Metadata retrieved successfully
- All fields match what was stored in Step 2
- `created` and `modified` timestamps are present and identical (first creation)
- `notebookId` matches the notebook created in Step 2

**Why this matters:** Confirms metadata persists correctly and can be retrieved by notebook ID.

---

#### Step 4: List All Stored Metadata

**In Claude Code, ask:**

> "List all stored notebook metadata entries"

**Expected behavior:**
- Claude Code calls `notebooklm_query_metadata`
- Returns array of all stored metadata entries

**Expected response:**
```json
{
  "entries": [
    {
      "notebookId": "notebook-abc123xyz",
      "type": "notebook-source",
      "project": "AI Research",
      "status": "active",
      "area": "machine-learning",
      "tags": ["research", "ai", "deep-learning"],
      "created": "2026-02-18T10:30:15Z",
      "modified": "2026-02-18T10:30:15Z"
    }
  ],
  "total": 1
}
```

**✅ Pass Criteria:**
- At least one entry present (the notebook from Step 2)
- Entry contains all expected fields
- `total` count matches number of entries
- No errors returned

**Why this matters:** Demonstrates the ability to enumerate all tracked notebooks, useful for dashboards and reporting.

---

#### Step 5: Update Notebook Status

**In Claude Code, ask:**

> "Update the metadata for notebook `notebook-abc123xyz` to change status to 'in-progress' and add tag 'transformer-models'"

**Expected behavior:**
- Claude Code calls `notebooklm_get_metadata` to fetch current metadata
- Modifies the metadata (changes `status`, adds to `tags` array)
- Calls `notebooklm_set_metadata` with updated metadata
- Returns confirmation

**Expected response:**
```json
{
  "notebookId": "notebook-abc123xyz",
  "type": "notebook-source",
  "project": "AI Research",
  "status": "in-progress",
  "area": "machine-learning",
  "tags": ["research", "ai", "deep-learning", "transformer-models"],
  "created": "2026-02-18T10:30:15Z",
  "modified": "2026-02-18T10:32:45Z"
}
```

**✅ Pass Criteria:**
- Status changed to `in-progress`
- Tag `transformer-models` added to tags array
- `modified` timestamp updated (newer than `created`)
- `created` timestamp unchanged
- All other fields preserved

**Why this matters:** Demonstrates metadata mutability and timestamp tracking for change history.

---

#### Step 6: Verify Metadata Persistence

**In Claude Code, ask:**

> "Get the metadata for notebook ID `notebook-abc123xyz` again to verify it persists"

**Replace `notebook-abc123xyz` with your actual notebook ID from Step 2.**

**Expected behavior:**
- Claude Code calls `notebooklm_get_metadata` with type 'notebook' and the notebook ID
- Returns the stored metadata with the updated status and tags from Step 5

**Expected response:**
```json
{
  "notebookId": "notebook-abc123xyz",
  "type": "notebook-source",
  "project": "AI Research",
  "status": "in-progress",
  "area": "machine-learning",
  "tags": ["research", "ai", "deep-learning", "transformer-models"],
  "created": "2026-02-18T10:30:15Z",
  "modified": "2026-02-18T10:32:45Z"
}
```

**✅ Pass Criteria:**
- Metadata retrieved successfully
- Status is `in-progress` (from Step 5 update)
- Tags include `transformer-models` (from Step 5 update)
- Modified timestamp reflects Step 5 update
- All data persists correctly across multiple reads

**Why this matters:** Demonstrates that metadata changes persist correctly in the storage layer and can be reliably retrieved.

---

**Workflow 1 Complete!**

You've successfully:
- ✅ Validated metadata before creation
- ✅ Created a notebook with metadata
- ✅ Retrieved stored metadata by ID
- ✅ Listed all metadata entries
- ✅ Updated metadata with status and tag changes
- ✅ Verified metadata persistence across multiple reads

**Next:** Proceed to Workflow 2 to test the complete metadata lifecycle.

---

### Workflow 2: Metadata Lifecycle (5 steps)

**Scenario:** You need to manage multiple notebooks with different metadata configurations, test validation edge cases, and query operations.

**Goal:** Demonstrate comprehensive metadata management including creation, validation, updates, and flexible querying.

**Time:** 5-7 minutes

---

#### Step 1: Create Multiple Notebooks with Varied Metadata

**In Claude Code, ask:**

> "Create three notebooks with these metadata configurations:
>
> 1. Title: 'Product Requirements' with metadata:
> ```json
> {
>   "type": "notebook-source",
>   "project": "Product Planning",
>   "status": "active",
>   "area": "product-management",
>   "tags": ["requirements", "planning"]
> }
> ```
>
> 2. Title: 'Design Archive' with metadata:
> ```json
> {
>   "type": "notebook-source",
>   "project": "Design System",
>   "status": "archived",
>   "area": "design",
>   "tags": ["archived", "design-system"]
> }
> ```
>
> 3. Title: 'Code Snippets Collection' with metadata:
> ```json
> {
>   "type": "notebook-source",
>   "project": "Engineering",
>   "status": "reference",
>   "area": "software-engineering",
>   "tags": ["code", "reference", "snippets"]
> }
> ```"

**Expected behavior:**
- Claude Code creates each notebook sequentially
- Each notebook gets a unique `notebookId`
- Metadata stored for all three notebooks

**Expected response structure:**
```json
{
  "created": [
    {
      "notebookId": "notebook-prod123",
      "title": "Product Requirements"
    },
    {
      "notebookId": "notebook-arch456",
      "title": "Design Archive"
    },
    {
      "notebookId": "notebook-code789",
      "title": "Code Snippets Collection"
    }
  ]
}
```

**✅ Pass Criteria:**
- All three notebooks created successfully
- Each has unique `notebookId`
- Metadata stored for all notebooks
- No validation errors

**Save all three notebook IDs:** You'll need them for subsequent steps.

---

#### Step 2: Query Metadata by Status

**In Claude Code, ask:**

> "List all notebooks with status 'active'"

**Expected behavior:**
- Claude Code calls `notebooklm_query_metadata`
- Filters results by `status: "active"`
- Returns matching entries

**Expected response:**
```json
{
  "entries": [
    {
      "notebookId": "notebook-abc123xyz",
      "project": "AI Research",
      "status": "active",
      "area": "machine-learning"
    },
    {
      "notebookId": "notebook-prod123",
      "project": "Product Planning",
      "status": "active",
      "area": "product-management"
    }
  ],
  "total": 2
}
```

**✅ Pass Criteria:**
- Returns only notebooks with `status: "active"`
- Includes the notebook from Workflow 1 (if still active) and Product Requirements from Step 1
- No notebooks with other statuses (`archived`, `reference`, `in-progress`) included
- `total` count matches number of returned entries

**Why this matters:** Demonstrates metadata filtering capabilities for organizing and querying notebooks.

---

#### Step 3: Test Invalid Metadata Rejection

**In Claude Code, ask:**

> "Validate this metadata with an invalid status:
> ```json
> {
>   "metadata": {
>     "type": "notebook-source",
>     "project": "Test Project",
>     "status": "pending",
>     "tags": ["test"]
>   }
> }
> ```"

**Expected behavior:**
- Claude Code calls `notebooklm_validate_metadata`
- Validation fails due to invalid status value

**Expected response:**
```json
{
  "valid": false,
  "errors": [
    "Invalid status: must be one of active, archived, reference, in-progress"
  ],
  "warnings": []
}
```

**✅ Pass Criteria:**
- Validation returns `valid: false`
- Error message clearly states the valid status values
- Error mentions that `pending` is not valid

**Why this matters:** Confirms that schema validation catches invalid enum values before they reach the API.

---

#### Step 4: Update Metadata with Custom Fields

**In Claude Code, ask:**

> "Update the metadata for notebook `notebook-prod123` to add custom fields:
> ```json
> {
>   "customFields": {
>     "priority": "high",
>     "stakeholder": "Product Team",
>     "dueDate": "2026-03-15"
>   }
> }
> ```"

**Expected behavior:**
- Claude Code retrieves current metadata
- Merges `customFields` into existing metadata
- Stores updated metadata

**Expected response:**
```json
{
  "notebookId": "notebook-prod123",
  "type": "notebook-source",
  "project": "Product Planning",
  "status": "active",
  "area": "product-management",
  "tags": ["requirements", "planning"],
  "customFields": {
    "priority": "high",
    "stakeholder": "Product Team",
    "dueDate": "2026-03-15"
  },
  "created": "2026-02-18T10:35:00Z",
  "modified": "2026-02-18T10:38:20Z"
}
```

**✅ Pass Criteria:**
- `customFields` added successfully
- All original fields preserved
- `modified` timestamp updated
- Custom fields structure matches input

**Why this matters:** Demonstrates extensibility through custom fields for domain-specific metadata.

---

#### Step 5: Query Metadata by Project

**In Claude Code, ask:**

> "Query all notebooks for project 'Product Planning'"

**Expected behavior:**
- Claude Code calls `notebooklm_query_metadata` with type 'notebook' and filter for project
- Returns matching metadata entries

**Expected response:**
```json
{
  "results": [
    {
      "notebookId": "notebook-prod123",
      "type": "notebook-source",
      "project": "Product Planning",
      "status": "active",
      "area": "product-management",
      "tags": ["requirements", "planning"],
      "customFields": {
        "priority": "high",
        "stakeholder": "Product Team",
        "dueDate": "2026-03-15"
      }
    }
  ],
  "total": 1
}
```

**✅ Pass Criteria:**
- Query returns only notebooks matching the project filter
- Result includes the Product Requirements notebook from Step 1 with custom fields from Step 4
- Total count matches number of results
- Other projects (AI Research, Design System, Engineering) are excluded

**Why this matters:** Demonstrates flexible querying capabilities for finding notebooks by any metadata field.

---

**Workflow 2 Complete!**

You've successfully:
- ✅ Created multiple notebooks with varied metadata
- ✅ Queried metadata by status field
- ✅ Tested validation with invalid data
- ✅ Updated metadata with custom fields
- ✅ Queried metadata by project field

**Next:** Proceed to Workflow 3 to test source management and audio generation.

---

### Workflow 3: Audio Overview with Metadata (3 steps)

**Scenario:** You have a notebook with research sources and want to generate an audio overview while maintaining proper metadata tracking.

**Goal:** Demonstrate the integration of source management, audio generation, and metadata validation in a complete workflow.

**Time:** 4-5 minutes

---

#### Step 1: Create Notebook and Add Sources

**In Claude Code, ask:**

> "Create a new notebook titled 'Climate Research Overview' with metadata:
> ```json
> {
>   "type": "notebook-source",
>   "project": "Climate Science",
>   "status": "active",
>   "area": "research",
>   "tags": ["climate", "environment", "research"]
> }
> ```
>
> Then add two sources:
> 1. A Google Doc with URL: https://docs.google.com/document/d/1abc123/edit
> 2. A PDF with URL: https://drive.google.com/file/d/2xyz456/view"

**Expected behavior:**
- Claude Code creates notebook with `notebooklm_create_notebook`
- Stores metadata with `notebooklm_set_metadata`
- Adds first source with `notebooklm_add_sources`
- Adds second source with `notebooklm_add_sources`

**Expected response:**
```json
{
  "notebookId": "notebook-climate789",
  "title": "Climate Research Overview",
  "sources": [
    {
      "sourceId": "source-doc123",
      "type": "GOOGLE_DOC",
      "url": "https://docs.google.com/document/d/1abc123/edit"
    },
    {
      "sourceId": "source-pdf456",
      "type": "PDF",
      "url": "https://drive.google.com/file/d/2xyz456/view"
    }
  ]
}
```

**✅ Pass Criteria:**
- Notebook created successfully
- Metadata validated and stored with correct schema (type, project, status, area, tags)
- Both sources added to notebook
- Each source has unique `sourceId`
- Source types correctly identified

**Save the notebookId:** You'll need it for Steps 2-3.

---

#### Step 2: Generate Audio Overview

**In Claude Code, ask:**

> "Generate an audio overview for notebook `notebook-climate789`"

**Expected behavior:**
- Claude Code calls `notebooklm_generate_audio` with notebook ID
- Returns audio generation job details

**Expected response:**
```json
{
  "audioId": "audio-gen-abc123",
  "notebookId": "notebook-climate789",
  "status": "PROCESSING",
  "created": "2026-02-18T11:00:00Z"
}
```

**✅ Pass Criteria:**
- Audio generation initiated successfully
- Returns `audioId` for tracking
- Status is `PROCESSING` or `COMPLETED`
- No errors in generation request

**Why this matters:** Demonstrates the audio overview feature working with source-backed notebooks.

**Note:** Audio generation may take 1-2 minutes to complete. Wait before proceeding to Step 3.

---

#### Step 3: Retrieve Audio and Update Metadata

**In Claude Code, ask:**

> "Check the status of audio generation for `audio-gen-abc123`, and if complete, update the notebook metadata to add custom field:
> ```json
> {
>   "customFields": {
>     "audioGenerated": true,
>     "audioId": "audio-gen-abc123",
>     "audioGeneratedDate": "2026-02-18"
>   }
> }
> ```"

**Expected behavior:**
- Claude Code calls `notebooklm_get_notebook` with notebook ID to check audio generation status
- If audio generation is complete, retrieves audio information from notebook details
- Updates metadata with `notebooklm_set_metadata` to track audio generation

**Expected response:**
```json
{
  "audioId": "audio-gen-abc123",
  "status": "COMPLETED",
  "audioUrl": "https://storage.googleapis.com/notebooklm/audio-gen-abc123.mp3",
  "duration": "8:32",
  "metadata": {
    "notebookId": "notebook-climate789",
    "type": "notebook-source",
    "project": "Climate Science",
    "status": "active",
    "area": "research",
    "tags": ["climate", "environment", "research"],
    "customFields": {
      "audioGenerated": true,
      "audioId": "audio-gen-abc123",
      "audioGeneratedDate": "2026-02-18"
    },
    "modified": "2026-02-18T11:05:30Z"
  }
}
```

**✅ Pass Criteria:**
- Audio status is `COMPLETED`
- Audio URL provided for playback
- Duration information available
- Metadata updated with correct schema fields (type, project, status, area, tags, customFields)
- Custom fields track audio generation details
- `modified` timestamp updated

**Why this matters:** Demonstrates the full lifecycle of audio generation with metadata tracking for audit and management purposes.

---

**Workflow 3 Complete!**

You've successfully:
- ✅ Created a notebook with validated metadata using correct schema
- ✅ Added multiple sources to the notebook
- ✅ Generated an audio overview
- ✅ Tracked audio generation in metadata with custom fields

**Next:** Proceed to Workflow 4 to test error scenarios and validation.

---

### Workflow 4: Error Scenarios (3 tests)

**Scenario:** Test how the server handles invalid inputs, missing data, and edge cases to ensure robust error handling.

**Goal:** Verify that the server provides clear error messages and fails gracefully in error conditions.

**Time:** 3-4 minutes

---

#### Test 1: Invalid Metadata Schema Validation

**In Claude Code, ask:**

> "Validate this metadata with wrong type for status field:
> ```json
> {
>   "metadata": {
>     "type": "notebook-source",
>     "project": "Test Project",
>     "status": 123,
>     "tags": ["test"]
>   }
> }
> ```"

**Expected behavior:**
- Claude Code calls `notebooklm_validate_metadata`
- Validation fails due to wrong type for `status` field (should be string enum, not number)

**Expected response:**
```json
{
  "valid": false,
  "errors": [
    "Invalid status: must be a string value",
    "Invalid status: must be one of active, archived, reference, in-progress"
  ],
  "warnings": []
}
```

**✅ Pass Criteria:**
- Validation returns `valid: false`
- Error message clearly identifies the type mismatch
- Error mentions valid status values
- Does not crash or throw unhandled exceptions

**Why this matters:** Ensures schema validation catches type errors, not just missing fields or invalid enum values.

---

#### Test 2: Retrieve Non-Existent Notebook Metadata

**In Claude Code, ask:**

> "Get the metadata for notebook ID `notebook-does-not-exist-999`"

**Expected behavior:**
- Claude Code calls `notebooklm_get_metadata` with non-existent ID
- Returns error indicating notebook not found

**Expected response:**
```json
{
  "error": "Notebook not found",
  "notebookId": "notebook-does-not-exist-999",
  "code": "NOT_FOUND"
}
```

**✅ Pass Criteria:**
- Returns clear error message
- Includes the requested notebook ID in error
- Error code indicates resource not found
- Does not crash or return null/undefined

**Why this matters:** Demonstrates graceful handling of missing resources with actionable error messages.

---

#### Test 3: Add Source to Non-Existent Notebook

**In Claude Code, ask:**

> "Add a source to notebook `notebook-invalid-id-123` with URL https://example.com/doc"

**Expected behavior:**
- Claude Code calls `notebooklm_add_sources` with invalid notebook ID
- API returns error for non-existent notebook

**Expected response:**
```json
{
  "error": "Notebook not found",
  "notebookId": "notebook-invalid-id-123",
  "code": "NOT_FOUND"
}
```

**✅ Pass Criteria:**
- Returns clear error about missing notebook
- Does not attempt to create a new notebook automatically
- Error includes the invalid notebook ID
- Provides appropriate error code

**Why this matters:** Ensures API operations fail safely when prerequisites (like existing notebooks) are not met.

---

**Workflow 4 Complete!**

You've successfully tested:
- ✅ Schema validation with wrong field type (number instead of string)
- ✅ Retrieval of non-existent metadata
- ✅ Adding sources to non-existent notebooks

All error scenarios handled gracefully with clear, actionable error messages.

---

## Phase 3 Success Criteria

Before considering Phase 3 complete, verify all workflows passed:

**Workflow 1: Create Research Notebook**
- [ ] Step 1: Metadata validated successfully with correct schema (type, project, status, area, tags)
- [ ] Step 2: Notebook created with metadata stored
- [ ] Step 3: Metadata retrieved by ID with all fields intact
- [ ] Step 4: All metadata entries listed correctly
- [ ] Step 5: Metadata updated with status change and new tag
- [ ] Step 6: Metadata persistence verified across multiple reads

**Workflow 2: Metadata Lifecycle**
- [ ] Step 1: Three notebooks created with varied metadata
- [ ] Step 2: Metadata filtered by status field
- [ ] Step 3: Invalid status value rejected with clear error
- [ ] Step 4: Custom fields added to metadata
- [ ] Step 5: Metadata queried by project field

**Workflow 3: Audio Overview with Metadata**
- [ ] Step 1: Notebook created with sources and correct metadata schema (type, project, status, area, tags)
- [ ] Step 2: Audio overview generation initiated
- [ ] Step 3: Audio retrieved and metadata updated with custom fields tracking audio

**Workflow 4: Error Scenarios**
- [ ] Test 1: Wrong field type (number for status) rejected with clear error
- [ ] Test 2: Non-existent notebook returns NOT_FOUND error
- [ ] Test 3: Adding source to invalid notebook fails gracefully

**Overall System Validation:**
- [ ] All 14 MCP tools function correctly
- [ ] OAuth tokens refresh automatically (no manual intervention needed)
- [ ] Metadata schema validation uses correct NotebookMetadata structure throughout
- [ ] Metadata persists correctly across operations
- [ ] Error messages are clear and actionable
- [ ] No unhandled exceptions or crashes during testing

**If all criteria are met:** Congratulations! The NotebookLM MCP server is fully functional and production-ready.

**If any criteria fails:** Review the specific workflow step, check error messages, and consult the troubleshooting section below.

---

## Troubleshooting

This section provides solutions to common issues you may encounter during setup, integration, and testing. Issues are organized by category for easy reference.

### Authentication Issues

#### Issue 1: No Credentials Found

**Symptom:**
```
Error: Credentials file not found at ~/.notebooklm-mcp/credentials.json
```

**Cause:** OAuth tokens were not properly saved after completing the OAuth Playground flow in Phase 2, Step 3.

**Fix:**

```bash
# 1. Verify the credentials file doesn't exist
ls -la ~/.notebooklm-mcp/credentials.json

# 2. If missing, check if directory exists
ls -la ~/.notebooklm-mcp/

# 3. If directory doesn't exist, create it
mkdir -p ~/.notebooklm-mcp

# 4. Repeat Phase 2, Step 3 (OAuth Playground) to obtain new tokens
# Then create credentials file with your tokens:
cat > ~/.notebooklm-mcp/credentials.json <<'EOF'
{
  "access_token": "paste-your-access-token-here",
  "refresh_token": "paste-your-refresh-token-here",
  "expiry_date": 1234567890000,
  "token_type": "Bearer"
}
EOF

# 5. Set secure permissions
chmod 600 ~/.notebooklm-mcp/credentials.json

# 6. Verify file was created
cat ~/.notebooklm-mcp/credentials.json
```

---

#### Issue 2: Token Expired / Refresh Failed

**Symptom:**
```
Error: Token expired and refresh failed
Error: invalid_grant - Token has been revoked
```

**Cause:** The refresh token has expired, been revoked, or is invalid. This typically happens if:
- You revoked app permissions at https://myaccount.google.com/permissions
- The OAuth client credentials changed in Google Cloud Console
- Too much time elapsed since last use (refresh tokens can expire after months of inactivity)

**Fix:**

```bash
# 1. Remove old credentials
rm ~/.notebooklm-mcp/credentials.json

# 2. Revoke existing app permissions
# Go to https://myaccount.google.com/permissions
# Find "Google OAuth 2.0 Playground" or your app name
# Click "Remove access"

# 3. Repeat Phase 2, Step 3 (OAuth Playground) to obtain fresh tokens
# This will generate a new refresh_token

# 4. Create new credentials file (see Issue 1 Fix above)

# 5. Restart the MCP server
# If using Claude Code, restart Claude Code completely

# 6. Test with a simple operation
# In Claude Code, ask: "List all NotebookLM MCP tools"
```

---

#### Issue 3: Invalid Client Error

**Symptom:**
```
Error: invalid_client
The OAuth client was not found.
```

**Cause:** The `GOOGLE_CLIENT_ID` or `GOOGLE_CLIENT_SECRET` in your `.env` file or Claude Code MCP configuration doesn't match the credentials downloaded from Google Cloud Console.

**Fix:**

```bash
# 1. Check your .env file values
cat .env | grep GOOGLE_

# 2. Compare with your credentials.json from Google Cloud Console
cat credentials.json | grep client_id
cat credentials.json | grep client_secret

# 3. If they don't match, update .env file with correct values
# Open .env in your editor and fix GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET

# 4. If using Claude Code, update claude_desktop_config.json
# macOS:
code ~/.config/Claude/claude_desktop_config.json

# 5. Ensure the env section has the correct values:
# "env": {
#   "GOOGLE_CLIENT_ID": "correct-value-from-credentials.json",
#   "GOOGLE_CLIENT_SECRET": "correct-value-from-credentials.json"
# }

# 6. Restart Claude Code completely
pkill -9 "Claude"  # macOS
```

---

#### Issue 4: Redirect URI Mismatch

**Symptom:**
```
Error: redirect_uri_mismatch
The redirect URI in the request does not match the authorized redirect URIs
```

**Cause:** The OAuth client in Google Cloud Console doesn't have the required redirect URI configured.

**Fix:**

1. Go to Google Cloud Console: https://console.cloud.google.com/
2. Navigate to **"APIs & Services" > "Credentials"**
3. Click on your OAuth 2.0 Client ID
4. Under **"Authorized redirect URIs"**, add these URIs:
   - `http://localhost:3000/oauth2callback`
   - `https://developers.google.com/oauthplayground` (for OAuth Playground)
   - `http://localhost` (for desktop app flow)
5. Click **"Save"**
6. Wait 5 minutes for changes to propagate
7. Clear browser cookies/cache if using OAuth Playground
8. Repeat Phase 2, Step 3 to obtain new tokens

---

### MCP Integration Issues

#### Issue 5: Tools Don't Appear in Claude Code

**Symptom:** When asking "List NotebookLM MCP tools" in Claude Code, no tools are returned or the server doesn't appear connected.

**Cause:** The MCP server configuration in `claude_desktop_config.json` is incorrect or Claude Code hasn't loaded the configuration.

**Fix:**

```bash
# 1. Verify claude_desktop_config.json exists
# macOS/Linux:
ls -la ~/.config/Claude/claude_desktop_config.json

# 2. Check JSON syntax is valid
cat ~/.config/Claude/claude_desktop_config.json | jq '.'

# 3. Verify notebooklm server is configured with absolute paths
cat ~/.config/Claude/claude_desktop_config.json | jq '.mcpServers.notebooklm'

# Expected output should include:
# {
#   "command": "node",
#   "args": ["/absolute/path/to/notebooklm-mcp/dist/index.js"],
#   "env": { ... }
# }

# 4. Verify the path in args actually exists
ls -la /absolute/path/to/notebooklm-mcp/dist/index.js

# 5. If path is wrong, update it to the correct absolute path
code ~/.config/Claude/claude_desktop_config.json

# 6. Ensure environment variables are set in the config
# Required: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET

# 7. Restart Claude Code completely (not just close window)
pkill -9 "Claude"  # macOS
# Or use Task Manager / Activity Monitor to force quit

# 8. Reopen Claude Code and verify connection
# Ask: "What MCP servers are connected?"
```

---

#### Issue 6: Connection Refused / Server Won't Start

**Symptom:**
```
Error: ECONNREFUSED - Connection refused
MCP server 'notebooklm' failed to start
```

**Cause:** The server failed to start, usually due to:
- Node.js not found in PATH
- Build files missing (dist/ directory empty)
- Syntax errors in configuration
- Port conflicts

**Fix:**

```bash
# 1. Verify Node.js is installed and in PATH
which node  # macOS/Linux
where node  # Windows
node --version  # Should be ≥18.0.0

# 2. Verify build files exist
ls -la /path/to/notebooklm-mcp/dist/
# Should show index.js and other .js files

# 3. If dist/ is empty or missing, rebuild
cd /path/to/notebooklm-mcp
npm run build

# 4. Verify build succeeded
ls -la dist/index.js
# Should show a file with size > 0 bytes

# 5. Test server starts manually
node dist/index.js
# Should show "NotebookLM MCP Server started"
# Press Ctrl+C to stop

# 6. Check Claude Code logs for detailed error
# macOS:
tail -f ~/Library/Logs/Claude/mcp*.log

# 7. If port conflict, check for processes using the port
lsof -i :6274  # MCP Inspector default port

# 8. Restart Claude Code after fixing issues
```

---

#### Issue 7: Wrong Tool Count (Not 14 Tools)

**Symptom:** Claude Code shows fewer or more than 14 NotebookLM tools available.

**Cause:** The server version is outdated or the build is incomplete.

**Fix:**

```bash
# 1. Check current version
cd /path/to/notebooklm-mcp
cat package.json | grep version

# 2. Pull latest changes from git
git fetch origin
git status

# 3. If behind, pull latest code
git pull origin main

# 4. Clean old build artifacts
rm -rf dist/
rm -rf node_modules/

# 5. Reinstall dependencies
npm install

# 6. Rebuild server
npm run build

# 7. Verify all tools are registered
# Check src/index.ts for tool registration
grep -A 2 "server.tool" src/index.ts | wc -l
# Should show ~42 lines (14 tools × 3 lines each)

# 8. Restart Claude Code completely
pkill -9 "Claude"  # macOS

# 9. Verify tool count in Claude Code
# Ask: "How many NotebookLM MCP tools are available?"
# Expected: 14 tools
```

---

#### Issue 8: Server Crashes on Startup

**Symptom:**
```
Error: Cannot find module 'dotenv'
Error: Unexpected token in JSON at position 0
Server crashes immediately after starting
```

**Cause:** Missing dependencies or corrupted configuration files.

**Fix:**

```bash
# 1. Check for missing dependencies
cd /path/to/notebooklm-mcp
npm list --depth=0

# 2. Look for "UNMET DEPENDENCY" or missing packages
# If found, reinstall dependencies
rm -rf node_modules/
npm install

# 3. Verify package.json is valid JSON
cat package.json | jq '.'

# 4. Check for syntax errors in TypeScript source
npm run build 2>&1 | grep -i error

# 5. If build errors, fix TypeScript issues first
# Common issues:
# - Missing semicolons
# - Undefined imports
# - Type mismatches

# 6. Verify .env file syntax (no quotes on values)
cat .env
# Correct format:
# GOOGLE_CLIENT_ID=value-without-quotes
# GOOGLE_CLIENT_SECRET=value-without-quotes

# 7. Test server manually with verbose logging
NODE_ENV=development node dist/index.js

# 8. Check logs for specific error messages
# Address specific errors before proceeding
```

---

### Metadata Issues

#### Issue 9: Validation Fails Unexpectedly

**Symptom:** Valid metadata (according to schema) fails validation with unclear errors.

**Cause:** Using old or incorrect metadata schema. The correct schema requires: `type`, `project`, `status` (not `title`, `isPublic`, etc.).

**Fix:**

Ensure your metadata follows the **correct NotebookMetadata schema**:

```json
{
  "type": "notebook-source",
  "project": "Your Project Name",
  "status": "active"
}
```

**Valid status values:**
- `active` - Currently active notebook
- `archived` - Archived notebook
- `reference` - Reference material
- `in-progress` - Work in progress

**Required fields:**
- `type` (string: must be "notebook-source")
- `project` (string: project name)
- `status` (string: one of the valid status values above)

**Optional fields:**
- `area` (string: domain area like "research", "product-management")
- `tags` (array of strings)
- `customFields` (object: any additional metadata)
- `created` (string: ISO timestamp, auto-generated)
- `modified` (string: ISO timestamp, auto-generated)

**Example valid metadata:**

```bash
# Test correct schema validation in Claude Code
# Ask Claude Code:
# "Validate this metadata:
# {
#   "metadata": {
#     "type": "notebook-source",
#     "project": "Test Project",
#     "status": "active",
#     "area": "research",
#     "tags": ["test", "validation"]
#   }
# }"

# Expected: valid: true, errors: []
```

**Example INVALID metadata (old schema):**

```json
{
  "title": "Test",
  "isPublic": false
}
```

This will fail with errors:
- "Missing required field: type"
- "Missing required field: project"
- "Missing required field: status"

---

#### Issue 10: Metadata Not Persisting

**Symptom:** Metadata stored with `notebooklm_set_metadata` doesn't appear when calling `notebooklm_query_metadata` or `notebooklm_get_metadata`.

**Cause:** Metadata store file is not writable, permissions issue, or file corruption.

**Fix:**

```bash
# 1. Check if metadata store file exists and is writable
ls -la ~/.notebooklm-mcp/metadata-store.json

# 2. Check file permissions
# Should be -rw-r--r-- (644) or -rw------- (600)
stat ~/.notebooklm-mcp/metadata-store.json

# 3. If permissions are wrong, fix them
chmod 644 ~/.notebooklm-mcp/metadata-store.json

# 4. Verify file is not corrupted
cat ~/.notebooklm-mcp/metadata-store.json | jq '.'

# 5. If corrupted, backup and reset
cp ~/.notebooklm-mcp/metadata-store.json ~/.notebooklm-mcp/metadata-store.json.backup
echo '{"entries":[]}' > ~/.notebooklm-mcp/metadata-store.json

# 6. Restart the MCP server to reload from disk
# Restart Claude Code completely to reload the MCP server

# 7. Test storing new metadata
# In Claude Code, ask: "Store metadata for notebook test-123:
# {
#   "type": "notebook-source",
#   "project": "Test",
#   "status": "active"
# }"

# 8. Verify it persisted
# In Claude Code, ask: "List all stored metadata"
# Expected: Should include the test-123 entry

# 9. Check disk space (rare issue)
df -h ~/
# Ensure sufficient free space (at least 100MB recommended)
```

---

#### Issue 11: Metadata Updates Not Reflecting

**Symptom:** Metadata operations return old data even after updates are applied with `notebooklm_set_metadata`.

**Cause:** The metadata store file hasn't been saved to disk, or the MCP server needs to be restarted to reload from disk.

**Fix:**

```bash
# 1. Verify the metadata was actually saved
cat ~/.notebooklm-mcp/metadata-store.json | jq '.'

# 2. Look for the notebook/source ID in the output
# It should reflect the recent update

# 3. If the update is in the file but not returned by queries:
# Restart Claude Code completely to reload the MCP server
pkill -9 "Claude"  # macOS

# 4. Reopen Claude Code and test again
# Ask: "Get metadata for notebook [id]"

# 5. If the update is NOT in the file:
# Check for write permission issues
ls -la ~/.notebooklm-mcp/
chmod 644 ~/.notebooklm-mcp/metadata-store.json

# 6. Check server logs for errors
# macOS:
tail -f ~/Library/Logs/Claude/mcp*.log

# 7. Try the update operation again
# In Claude Code: "Update metadata for notebook [id] with [changes]"

# 8. Verify the update persisted
cat ~/.notebooklm-mcp/metadata-store.json | jq '.entries[] | select(.id=="[id]")'
```

---

### Test Environment Issues

#### Issue 12: Tests Fail with "Cannot find module"

**Symptom:**
```
npm test
Error: Cannot find module '@types/jest'
Error: Cannot find module 'ts-node'
```

**Cause:** Test dependencies are not installed or outdated.

**Fix:**

```bash
# 1. Check if test dependencies are listed in package.json
cat package.json | jq '.devDependencies'

# 2. Reinstall all dependencies including dev dependencies
rm -rf node_modules/
npm install

# 3. Verify test dependencies are installed
npm list @types/jest
npm list ts-node
npm list jest

# 4. If still missing, install explicitly
npm install --save-dev @types/jest ts-node jest

# 5. Rebuild project
npm run build

# 6. Run tests
npm test

# 7. If specific test file fails, run it individually
npm test -- src/validators/schema.test.ts

# 8. Check for TypeScript configuration issues
cat tsconfig.json | jq '.compilerOptions.types'
# Should include "jest" or "@types/jest"
```

---

#### Issue 13: Build Errors with TypeScript

**Symptom:**
```
npm run build
Error: TS2304: Cannot find name 'NotebookMetadata'
Error: TS2322: Type 'string' is not assignable to type 'Status'
```

**Cause:** TypeScript compilation errors due to type mismatches or missing type definitions.

**Fix:**

```bash
# 1. Check TypeScript version
npx tsc --version
# Should be ≥4.5.0

# 2. Clean build artifacts
rm -rf dist/
rm -f tsconfig.tsbuildinfo

# 3. Verify tsconfig.json is valid
cat tsconfig.json | jq '.'

# 4. Check for type definition files
ls -la src/types/*.ts

# 5. Verify NotebookMetadata type is exported
grep -r "export.*NotebookMetadata" src/

# 6. Fix common type issues:
# - Ensure Status enum is imported where used
# - Check all status values use Status enum, not plain strings
# - Verify metadata objects match NotebookMetadata interface

# 7. Rebuild with verbose output
npm run build -- --verbose

# 8. Address specific errors in order
# TypeScript errors are numbered (TS2304, TS2322, etc.)
# Search online for specific error codes for solutions

# 9. If errors persist, check for conflicting versions
npm list typescript
# Should show single version, not multiple

# 10. Update TypeScript if needed
npm install --save-dev typescript@latest
npm run build
```

---

#### Issue 14: Import Errors in Node.js

**Symptom:**
```
node dist/index.js
Error [ERR_MODULE_NOT_FOUND]: Cannot find module 'googleapis'
SyntaxError: Cannot use import statement outside a module
```

**Cause:** Module resolution issues or incorrect package.json configuration.

**Fix:**

```bash
# 1. Check package.json type field
cat package.json | jq '.type'
# Should be "module" for ES modules or absent for CommonJS

# 2. Verify main/exports fields point to correct files
cat package.json | jq '.main'
cat package.json | jq '.exports'

# 3. Check if googleapis is installed
npm list googleapis
# Should show version number

# 4. If missing, install required packages
npm install googleapis google-auth-library

# 5. Verify tsconfig.json module settings
cat tsconfig.json | jq '.compilerOptions.module'
# Should be "ES2020", "ESNext", or "CommonJS"

# 6. Check import syntax in source files
grep -r "import.*from" src/ | head -5
# Should use consistent import style (ES6 or require)

# 7. Rebuild project
npm run build

# 8. Check compiled output uses correct imports
cat dist/index.js | head -20
# Verify import/require statements match module type

# 9. Test server manually
node dist/index.js
# Should start without import errors

# 10. If using ES modules, ensure .js extensions in imports
# TypeScript may require: import { x } from './file.js'
# Update imports and rebuild if needed
```

---

### Getting Additional Help

If you encounter an issue not covered here:

1. **Check server logs:**
   - MCP Inspector: Look at console output in terminal
   - Claude Code: Check `~/Library/Logs/Claude/mcp*.log` (macOS)

2. **Enable debug logging:**
   ```bash
   NODE_ENV=development node dist/index.js
   ```

3. **Verify system requirements:**
   - Node.js ≥18.0.0
   - npm ≥7.0.0
   - Sufficient disk space (100MB+)
   - Network connectivity to Google APIs

4. **Check the GitHub repository:**
   - Look for similar issues: https://github.com/your-org/notebooklm-mcp/issues
   - Review recent commits for bug fixes
   - Check README for updated setup instructions

5. **Collect diagnostic information:**
   ```bash
   # System info
   node --version
   npm --version
   uname -a  # macOS/Linux

   # Build info
   ls -la dist/
   npm list --depth=0

   # Configuration
   cat package.json | jq '{name, version, dependencies}'
   ls -la ~/.notebooklm-mcp/
   ```

6. **Create a minimal reproduction:**
   - Isolate the specific failing operation
   - Test with minimal metadata (only required fields)
   - Try operation in MCP Inspector (simpler than Claude Code)

---

## Final Success Criteria

Before considering testing complete, verify ALL of the following:

### Phase 1: No-Auth Testing ✅
- [x] MCP Inspector installed and working
- [x] MCP server starts without errors
- [x] Test Case 1 (valid metadata): ✅ PASS
- [x] Test Case 2 (missing required field): ❌ FAIL with clear error
- [x] Test Case 3 (wrong type): ❌ FAIL with type error
- [x] Test Case 4 (invalid format): ❌ FAIL with format error
- [x] Test Case 5 (empty object): ❌ FAIL with all missing fields listed
- [x] Test Case 6 (minimal valid): ✅ PASS

### Phase 2: Setup & Configuration ✅
- [x] Google Cloud OAuth2 credentials created
- [x] `.env` file configured correctly
- [x] `.env` is gitignored
- [x] OAuth flow completed successfully
- [x] Credentials stored at `~/.notebooklm-mcp/credentials.json`
- [x] Credentials contain: access_token, refresh_token, expiry_date
- [x] MCP server added to `~/.config/Claude/claude_desktop_config.json`
- [x] Claude Code restarted
- [x] All 14 tools visible with `/mcp-tools` command
- [x] Successfully called `notebooklm_validate_metadata` from Claude Code

### Phase 3: End-to-End Workflows ✅
- [x] **Workflow 1:** Created notebook with metadata and sources
- [x] **Workflow 2:** Updated and queried metadata lifecycle
- [x] **Workflow 3:** Generated audio overview without corrupting metadata
- [x] **Workflow 4:** Error scenarios handled gracefully
- [x] Metadata persists across server restarts
- [x] All operations work from Claude Code conversations

### Overall System Health ✅
- [x] `npm test` shows 89 tests passing (10 test suites)
- [x] No error logs in server output
- [x] Can use server in real Claude Code conversation
- [x] All 14 MCP tools accessible and functional:
  - 4 metadata operations
  - 5 notebook operations
  - 3 source operations
  - 2 audio overview operations

### Final Validation Test

**Ultimate test:** Use the MCP server in a real Claude Code conversation to:

1. Create a new notebook with your own topic
2. Add metadata (title, tags, description)
3. Add at least one source
4. Update the metadata
5. Verify everything persists

**If you can do this without manual intervention or errors:** ✅ **Testing Complete!**

---

## Next Steps

Now that you've verified the MCP server works correctly:

### 1. Regular Usage

You can now use the NotebookLM MCP server in your Claude Code conversations:

```
"Create a new NotebookLM notebook about [topic] and add these sources: [list]"

"Show me all my notebooks tagged with 'research'"

"Update the metadata for notebook [id] to add tag 'important'"
```

### 2. Monitoring

Keep an eye on:

- Token expiration (should auto-refresh)
- Metadata store size (`~/.notebooklm-mcp/metadata-store.json`)
- Server logs for errors

### 3. Advanced Usage

Explore additional features:

- Audio overview generation for learning
- Google Docs integration (when implemented)
- Batch operations on multiple notebooks
- Custom metadata schemas

### 4. Reporting Issues

If you find bugs:

1. Check this guide's Troubleshooting section first
2. Run `npm test` to verify automated tests still pass
3. Gather error messages and logs
4. Report issues on GitHub with reproduction steps

---

## Appendix: Quick Reference

### Common Commands

```bash
# Install dependencies
npm install

# Build server
npm run build

# Start server
npm start

# Run automated tests
npm test

# Check MCP config
cat ~/.config/Claude/claude_desktop_config.json

# View credentials
cat ~/.notebooklm-mcp/credentials.json

# View metadata store
cat ~/.notebooklm-mcp/metadata-store.json | jq .
```

### File Locations

| File | Location | Purpose |
|------|----------|---------|
| MCP server config | `~/.config/Claude/claude_desktop_config.json` | Claude Code integration |
| OAuth credentials | `~/.notebooklm-mcp/credentials.json` | Access/refresh tokens |
| Metadata store | `~/.notebooklm-mcp/metadata-store.json` | Local metadata storage |
| Environment config | `.env` (project root) | OAuth client credentials |

### All 14 MCP Tools

**Metadata (4):**
- `notebooklm_validate_metadata`
- `notebooklm_get_metadata`
- `notebooklm_set_metadata`
- `notebooklm_query_metadata`

**Notebooks (5):**
- `notebooklm_create_notebook`
- `notebooklm_get_notebook`
- `notebooklm_list_notebooks`
- `notebooklm_delete_notebook`
- `notebooklm_share_notebook`

**Sources (3):**
- `notebooklm_add_sources`
- `notebooklm_get_source`
- `notebooklm_remove_sources`

**Audio (2):**
- `notebooklm_generate_audio`
- `notebooklm_delete_audio`

---

## Conclusion

Congratulations on completing the manual testing guide! 🎉

You've verified that the NotebookLM MCP server:

✅ Validates metadata correctly
✅ Handles authentication properly
✅ Integrates with Claude Code
✅ Executes end-to-end workflows
✅ Handles errors gracefully
✅ Persists data reliably

**The server is ready for production use.**

If you encountered any issues during testing that aren't covered in the Troubleshooting Guide, please report them so we can improve this guide for future users.

**Happy researching with NotebookLM! 📚**

---

**Document Version:** 1.0.0
**Last Updated:** 2026-02-17
**Feedback:** Please report issues or suggestions on GitHub
