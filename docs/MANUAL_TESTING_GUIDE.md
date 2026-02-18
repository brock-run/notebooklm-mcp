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
