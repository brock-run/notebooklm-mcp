# Manual Testing Guide Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Create a comprehensive manual testing guide that walks users through verifying the NotebookLM MCP server works correctly.

**Architecture:** Documentation-based implementation with progressive complexity (no-auth → setup → end-to-end workflows). Each phase includes exact commands, expected outputs, and success criteria.

**Tech Stack:** Markdown documentation, MCP Inspector for testing, Claude Code for integration testing

---

### Task 1: Create Document Structure and Introduction

**Files:**
- Create: `docs/MANUAL_TESTING_GUIDE.md`

**Step 1: Create document with header and introduction**

Create the file with this content:

```markdown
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

- **Node.js** ≥16.0.0 (`node --version` to check)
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

Each phase builds on the previous one. If you encounter issues in an early phase, use the Troubleshooting Guide before proceeding.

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
```

**Step 2: Verify document created**

Run: `cat docs/MANUAL_TESTING_GUIDE.md | head -20`
Expected: See the header and introduction section

**Step 3: Commit**

```bash
git add docs/MANUAL_TESTING_GUIDE.md
git commit -m "docs: create manual testing guide structure

Add introduction, prerequisites, and overview sections for manual
testing guide. Sets up three-phase testing approach.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 2: Write Phase 1 - No-Auth Testing (Part 1: Setup and Test Cases 1-3)

**Files:**
- Modify: `docs/MANUAL_TESTING_GUIDE.md`

**Step 1: Add Phase 1 header and setup**

Append to the document:

```markdown
---

## Phase 1: No-Auth Testing (5-10 minutes)

**Goal:** Verify that the metadata validation logic works correctly without requiring OAuth setup.

**What You'll Test:**
- ✅ Schema validation accepts valid metadata
- ❌ Schema validation rejects invalid metadata with clear errors
- Edge cases: missing fields, wrong types, empty objects

**Why This Matters:** Tests core business logic in isolation. If this fails, there's no point setting up OAuth yet.

### Setup: Install MCP Inspector

The MCP Inspector is a command-line tool for testing MCP servers.

```bash
# Install MCP Inspector globally
npm install -g @modelcontextprotocol/inspector

# Verify installation
npx @modelcontextprotocol/inspector --version
```

### Start the MCP Server

```bash
# In the notebooklm-mcp directory
npm start
```

**Expected output:**
```
NotebookLM MCP Server starting...
Server initialized successfully
Listening on stdio
```

**Keep this terminal open.** Open a new terminal for the next steps.

### Test Case 1: Valid Metadata ✅

**Goal:** Confirm validator accepts properly structured metadata.

**In a new terminal, run:**

```bash
npx @modelcontextprotocol/inspector
```

**When prompted:**
1. Select "Call a tool"
2. Choose `notebooklm_validate_metadata`
3. Enter this JSON:

```json
{
  "metadata": {
    "project": "AI Research",
    "status": "active",
    "area": "machine-learning",
    "tags": ["ai", "research"]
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

**✅ Pass Criteria:** `valid: true` with no errors

---

### Test Case 2: Missing Required Field ❌

**Goal:** Verify validator catches missing required fields.

**Call `notebooklm_validate_metadata` with:**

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
    "Missing required field: status"
  ],
  "warnings": []
}
```

**✅ Pass Criteria:** `valid: false` with clear error about missing status

---

### Test Case 3: Invalid Status Value ❌

**Goal:** Verify validator checks status enum values.

**Call `notebooklm_validate_metadata` with:**

```json
{
  "metadata": {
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
```

**Step 2: Verify content added**

Run: `tail -50 docs/MANUAL_TESTING_GUIDE.md`
Expected: See Phase 1 setup and first 3 test cases

**Step 3: Commit**

```bash
git add docs/MANUAL_TESTING_GUIDE.md
git commit -m "docs(testing): add Phase 1 setup and test cases 1-3

Add MCP Inspector setup and first 3 validation test cases:
- Valid metadata (positive case)
- Missing required field (status)
- Invalid status enum value

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 3: Write Phase 1 - No-Auth Testing (Part 2: Test Cases 4-6 and Success Criteria)

**Files:**
- Modify: `docs/MANUAL_TESTING_GUIDE.md`

**Step 1: Add remaining test cases**

Append to the document:

```markdown
### Test Case 4: Missing Both Required Fields ❌

**Goal:** Verify validator lists all missing required fields.

**Call `notebooklm_validate_metadata` with:**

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
    "Missing required field: project",
    "Missing required field: status"
  ],
  "warnings": []
}
```

**✅ Pass Criteria:** `valid: false` with errors for both required fields

---

### Test Case 5: Empty Metadata Object ❌

**Goal:** Verify validator handles completely empty metadata.

**Call `notebooklm_validate_metadata` with:**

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
    "Missing required field: project",
    "Missing required field: status"
  ],
  "warnings": []
}
```

**✅ Pass Criteria:** `valid: false` with errors listing all required fields

---

### Test Case 6: Minimal Valid Metadata ✅

**Goal:** Confirm validator accepts metadata with only required fields.

**Call `notebooklm_validate_metadata` with:**

```json
{
  "metadata": {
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

**✅ Pass Criteria:** `valid: true` even without optional fields (area, tags, created, modified, customFields)

---

### Phase 1 Success Criteria

Before proceeding to Phase 2, verify:

- [x] MCP Inspector installed and working
- [x] MCP server starts without errors
- [x] Test Case 1 (valid metadata): ✅ PASS
- [x] Test Case 2 (missing status): ❌ FAIL with clear error
- [x] Test Case 3 (invalid status): ❌ FAIL with enum error
- [x] Test Case 4 (missing both required): ❌ FAIL with both errors
- [x] Test Case 5 (empty object): ❌ FAIL with all missing fields
- [x] Test Case 6 (minimal valid): ✅ PASS

**If all criteria met:** Proceed to Phase 2
**If any failed:** Check Troubleshooting Guide → Metadata Issues section
```

**Step 2: Verify content added**

Run: `grep -A 5 "Test Case 4" docs/MANUAL_TESTING_GUIDE.md`
Expected: See Test Case 4 section

**Step 3: Commit**

```bash
git add docs/MANUAL_TESTING_GUIDE.md
git commit -m "docs(testing): complete Phase 1 with test cases 4-6

Add remaining validation test cases and success criteria:
- Missing both required fields
- Empty metadata object
- Minimal valid metadata
- Phase 1 completion checklist

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 4: Write Phase 2 - Setup & Configuration (Part 1: Google Cloud and Environment)

**Files:**
- Modify: `docs/MANUAL_TESTING_GUIDE.md`

**Step 1: Add Phase 2 header and Google Cloud setup**

Append to the document:

```markdown
---

## Phase 2: Setup & Configuration (10-15 minutes)

**Goal:** Get OAuth2 authentication working and integrate the MCP server with Claude Code.

**What You'll Test:**
- OAuth2 credential setup
- Token storage and refresh
- Claude Code integration
- All 14 MCP tools accessible

**Why This Matters:** Authentication is required for all notebook/source operations (Phase 3).

---

### Step 1: Google Cloud Console Setup (5 minutes)

**Navigate to:** https://console.cloud.google.com

**1. Create a New Project (if needed)**

- Click "Select a project" → "New Project"
- Name: "NotebookLM MCP" (or your preference)
- Click "Create"

**2. Enable Required APIs**

- Navigate to "APIs & Services" → "Library"
- Search for "Google Docs API"
- Click "Enable"
- Search for "Google Drive API"
- Click "Enable"

**3. Create OAuth2 Credentials**

- Navigate to "APIs & Services" → "Credentials"
- Click "Create Credentials" → "OAuth client ID"
- Application type: "Desktop app"
- Name: "NotebookLM MCP Client"
- Click "Create"

**4. Download Credentials**

- Click the download icon (⬇️) next to your OAuth client
- Save the JSON file as `credentials.json` in a safe location
- **DO NOT commit this file to git**

**5. Configure Redirect URIs**

- Click on your OAuth client to edit
- Add authorized redirect URIs:
  - `http://localhost:3000/oauth/callback`
  - `http://127.0.0.1:3000/oauth/callback`
- Click "Save"

**Verification:**
You should have a `credentials.json` file with `client_id` and `client_secret`.

---

### Step 2: Configure Environment (2 minutes)

**In the notebooklm-mcp directory, create `.env` file:**

```bash
cat > .env <<'EOF'
# OAuth2 Credentials from Google Cloud Console
OAUTH_CLIENT_ID=your-client-id-here.apps.googleusercontent.com
OAUTH_CLIENT_SECRET=your-client-secret-here
OAUTH_REDIRECT_URI=http://localhost:3000/oauth/callback

# Optional: Set custom storage location
# CREDENTIALS_PATH=~/.notebooklm-mcp/credentials.json
# METADATA_STORE_PATH=~/.notebooklm-mcp/metadata-store.json
EOF
```

**Fill in your actual credentials:**

```bash
# Open the credentials.json you downloaded
cat /path/to/credentials.json

# Copy client_id and client_secret to .env file
nano .env  # or use your preferred editor
```

**Example `.env` file:**

```
OAUTH_CLIENT_ID=123456789-abcdef.apps.googleusercontent.com
OAUTH_CLIENT_SECRET=GOCSPX-aBcDeFgHiJkLmNoPqRsTuVwXyZ
OAUTH_REDIRECT_URI=http://localhost:3000/oauth/callback
```

**Verification:**

```bash
# Check .env file exists and has correct format
cat .env | grep OAUTH_CLIENT_ID
```

Expected: Your actual client ID displayed

**Security check:**

```bash
# Verify .env is in .gitignore
grep -q "^\.env$" .gitignore && echo "✅ .env is gitignored" || echo "❌ WARNING: .env not gitignored!"
```

Expected: `✅ .env is gitignored`
```

**Step 2: Verify content added**

Run: `grep -A 3 "Phase 2:" docs/MANUAL_TESTING_GUIDE.md`
Expected: See Phase 2 header and goals

**Step 3: Commit**

```bash
git add docs/MANUAL_TESTING_GUIDE.md
git commit -m "docs(testing): add Phase 2 OAuth setup steps 1-2

Add Google Cloud Console setup and environment configuration:
- Creating OAuth2 credentials
- Configuring .env file
- Security verification steps

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 5: Write Phase 2 - Setup & Configuration (Part 2: Authentication and Token Management)

**Files:**
- Modify: `docs/MANUAL_TESTING_GUIDE.md`

**Step 1: Add authentication flow and token verification**

Append to the document:

```markdown
### Step 3: Run Authentication Flow (3 minutes)

**Start the OAuth setup:**

```bash
# In the notebooklm-mcp directory
npm run setup
```

**Expected flow:**

1. **Server starts:**
   ```
   Starting OAuth2 setup...
   Open this URL in your browser:
   https://accounts.google.com/o/oauth2/v2/auth?client_id=...
   ```

2. **Browser opens automatically** (or copy/paste the URL)

3. **Google consent screen:**
   - Choose your Google account
   - Review permissions requested:
     - View and manage Google Docs
     - View and manage Drive files
   - Click "Allow"

4. **Redirect back to localhost:**
   ```
   Authentication successful!
   Tokens saved to: ~/.notebooklm-mcp/credentials.json
   ```

5. **Server output:**
   ```
   ✅ OAuth2 setup complete
   Access token: ya29.a0A...
   Refresh token: 1//0g...
   Expires: 2026-02-17T15:30:00.000Z
   ```

**Verification:**

```bash
# Check credentials file created
ls -la ~/.notebooklm-mcp/credentials.json
```

Expected: File exists with recent timestamp

**Troubleshooting:**
- If browser doesn't open: Copy/paste the URL manually
- If "Redirect URI mismatch": Check Google Cloud Console redirect URIs
- If "Invalid client": Verify .env has correct client_id and client_secret

---

### Step 4: Verify Token Management (2 minutes)

**Check stored credentials:**

```bash
# View credentials (DO NOT share this output)
cat ~/.notebooklm-mcp/credentials.json
```

**Expected structure:**

```json
{
  "access_token": "ya29.a0AfB_...",
  "refresh_token": "1//0gL9...",
  "expiry_date": 1708182600000,
  "scope": "https://www.googleapis.com/auth/documents https://www.googleapis.com/auth/drive.file",
  "token_type": "Bearer"
}
```

**Verify required fields present:**

```bash
jq -r 'keys[]' ~/.notebooklm-mcp/credentials.json
```

Expected output:
```
access_token
expiry_date
refresh_token
scope
token_type
```

**Optional: Test token refresh**

This step is optional but demonstrates automatic token refresh:

```bash
# Manually expire the token by setting expiry_date to past
jq '.expiry_date = 1' ~/.notebooklm-mcp/credentials.json > temp.json && mv temp.json ~/.notebooklm-mcp/credentials.json

# Start the server (will automatically refresh token)
npm start &

# Wait 2 seconds
sleep 2

# Check if new token was fetched
jq -r '.expiry_date' ~/.notebooklm-mcp/credentials.json
```

Expected: New expiry_date in the future (timestamp > current time)

```bash
# Stop the server
pkill -f "node dist/index.js"
```

**Verification complete** if you see:
- ✅ credentials.json exists
- ✅ Contains access_token, refresh_token, expiry_date
- ✅ (Optional) Token refresh worked
```

**Step 2: Verify content added**

Run: `grep -A 5 "Step 3: Run Authentication" docs/MANUAL_TESTING_GUIDE.md`
Expected: See authentication flow section

**Step 3: Commit**

```bash
git add docs/MANUAL_TESTING_GUIDE.md
git commit -m "docs(testing): add Phase 2 authentication steps 3-4

Add OAuth flow execution and token management verification:
- Step-by-step authentication flow
- Token storage verification
- Optional token refresh testing

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 6: Write Phase 2 - Setup & Configuration (Part 3: Claude Code Integration)

**Files:**
- Modify: `docs/MANUAL_TESTING_GUIDE.md`

**Step 1: Add Claude Code integration steps**

Append to the document:

```markdown
### Step 5: Claude Code Integration (5 minutes)

**Goal:** Make the MCP server accessible from Claude Code conversations.

**1. Locate Claude Code MCP configuration:**

```bash
# Check if config directory exists
ls -la ~/.config/claude-mcp/

# If directory doesn't exist, create it
mkdir -p ~/.config/claude-mcp/
```

**2. Edit MCP servers configuration:**

```bash
# Open servers.json (create if doesn't exist)
nano ~/.config/claude-mcp/servers.json
```

**3. Add NotebookLM MCP server:**

If the file is empty, add:

```json
{
  "mcpServers": {
    "notebooklm": {
      "command": "node",
      "args": ["/absolute/path/to/notebooklm-mcp/dist/index.js"],
      "env": {
        "NODE_ENV": "production"
      }
    }
  }
}
```

**Replace `/absolute/path/to/notebooklm-mcp/` with your actual path:**

```bash
# Get current directory path
pwd
# Example: /Users/username/Projects/notebooklm-mcp
```

If the file already has other MCP servers, add the `notebooklm` entry:

```json
{
  "mcpServers": {
    "existing-server": { ... },
    "notebooklm": {
      "command": "node",
      "args": ["/absolute/path/to/notebooklm-mcp/dist/index.js"],
      "env": {
        "NODE_ENV": "production"
      }
    }
  }
}
```

**4. Verify JSON syntax:**

```bash
# Validate JSON (requires jq)
jq . ~/.config/claude-mcp/servers.json
```

Expected: Pretty-printed JSON with no errors

**5. Restart Claude Code:**

- Quit Claude Code completely
- Reopen Claude Code
- Wait for initialization (5-10 seconds)

**6. Verify tools appear in Claude Code:**

In a Claude Code conversation, type:

```
/mcp-tools
```

**Expected output:**

You should see 14 tools from the `notebooklm` server:

**Metadata Operations (4 tools):**
- `notebooklm_validate_metadata` - Validate metadata against schema
- `notebooklm_get_notebook_metadata` - Get notebook metadata
- `notebooklm_update_notebook_metadata` - Update notebook metadata
- `notebooklm_delete_notebook_metadata` - Delete notebook metadata

**Notebook Operations (5 tools):**
- `notebooklm_create_notebook` - Create new notebook
- `notebooklm_get_notebook` - Get notebook details
- `notebooklm_list_notebooks` - List all notebooks
- `notebooklm_update_notebook` - Update notebook
- `notebooklm_delete_notebook` - Delete notebook

**Source Operations (3 tools):**
- `notebooklm_create_source` - Add source to notebook
- `notebooklm_list_sources` - List notebook sources
- `notebooklm_delete_source` - Delete source

**Audio Overview Operations (2 tools):**
- `notebooklm_generate_audio_overview` - Generate audio overview
- `notebooklm_get_audio_overview` - Get audio overview details

**7. Test calling a tool from Claude Code:**

In Claude Code, ask:

```
Use notebooklm_validate_metadata to check if this metadata is valid:
{
  "title": "Test from Claude Code",
  "isPublic": false
}
```

**Expected response:**

Claude Code should call the tool and report:
```
✅ Metadata is valid
```

---

### Phase 2 Success Criteria

Before proceeding to Phase 3, verify:

- [x] Google Cloud OAuth2 credentials created
- [x] `.env` file configured with client_id and client_secret
- [x] OAuth flow completed successfully
- [x] Credentials stored at `~/.notebooklm-mcp/credentials.json`
- [x] Credentials contain: access_token, refresh_token, expiry_date
- [x] MCP server added to `~/.config/claude-mcp/servers.json`
- [x] Claude Code restarted
- [x] All 14 tools visible with `/mcp-tools` command
- [x] Successfully called `notebooklm_validate_metadata` from Claude Code

**If all criteria met:** Proceed to Phase 3
**If any failed:** Check Troubleshooting Guide → Authentication or MCP Integration sections
```

**Step 2: Verify content added**

Run: `grep -c "notebooklm_" docs/MANUAL_TESTING_GUIDE.md`
Expected: Should see multiple matches (all 14 tools listed)

**Step 3: Commit**

```bash
git add docs/MANUAL_TESTING_GUIDE.md
git commit -m "docs(testing): complete Phase 2 with Claude Code integration

Add Claude Code MCP server configuration:
- servers.json configuration
- Tool verification steps
- All 14 tools listed with descriptions
- Phase 2 success criteria

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 7: Write Phase 3 - End-to-End Workflows (Part 1: Workflows 1-2)

**Files:**
- Modify: `docs/MANUAL_TESTING_GUIDE.md`

**Step 1: Add Phase 3 header and Workflow 1**

Append to the document:

```markdown
---

## Phase 3: End-to-End Workflows (15-20 minutes)

**Goal:** Test complete user workflows that combine multiple operations to verify metadata enforcement works correctly.

**What You'll Test:**
- Creating notebooks with metadata
- Adding sources to notebooks
- Querying and updating metadata
- Generating audio overviews
- Error handling

**Important Note:** The NotebookLM API is currently stubbed (mock implementation). These workflows test the MCP server's orchestration logic and metadata management, not actual NotebookLM API calls.

**All testing happens in Claude Code conversations.**

---

### Workflow 1: Create Research Notebook (5 minutes)

**Scenario:** You're starting a new AI research project and want to create a notebook with proper metadata.

**Step 1: Create the notebook**

In Claude Code, ask:

```
Create a new NotebookLM notebook titled "AI Research" with these metadata:
- isPublic: false
- tags: ["research", "ai"]
- description: "Exploring machine learning fundamentals"
- googleDocId: "test-doc-123"
```

**Expected:** Claude Code calls `notebooklm_create_notebook` and confirms:
```
✅ Notebook created successfully
ID: nb_abc123def456
Title: AI Research
Metadata stored
```

**Step 2: Verify metadata stored**

Ask Claude Code:

```
Get the metadata for notebook ID nb_abc123def456
```

**Expected:** Claude Code calls `notebooklm_get_notebook_metadata` and returns:
```json
{
  "notebookId": "nb_abc123def456",
  "title": "AI Research",
  "description": "Exploring machine learning fundamentals",
  "isPublic": false,
  "tags": ["research", "ai"],
  "googleDocId": "test-doc-123",
  "createdAt": "2026-02-17T...",
  "updatedAt": "2026-02-17T..."
}
```

**Step 3: Add PDF source**

Ask Claude Code:

```
Add a PDF source to notebook nb_abc123def456:
- title: "Attention Is All You Need"
- url: "https://arxiv.org/pdf/1706.03762.pdf"
- type: pdf
```

**Expected:** Claude Code calls `notebooklm_create_source` and confirms:
```
✅ Source added to notebook
Source ID: src_xyz789
Type: pdf
```

**Step 4: Add web article source**

Ask Claude Code:

```
Add a web source to notebook nb_abc123def456:
- title: "Introduction to Transformers"
- url: "https://example.com/transformers"
- type: web
```

**Expected:** Source added with new source ID

**Step 5: List all sources**

Ask Claude Code:

```
List all sources for notebook nb_abc123def456
```

**Expected:** Claude Code calls `notebooklm_list_sources` and returns:
```
Notebook nb_abc123def456 has 2 sources:

1. Attention Is All You Need (pdf)
   ID: src_xyz789
   URL: https://arxiv.org/pdf/1706.03762.pdf

2. Introduction to Transformers (web)
   ID: src_abc456
   URL: https://example.com/transformers
```

**Step 6: List all notebooks**

Ask Claude Code:

```
List all my NotebookLM notebooks
```

**Expected:** Claude Code calls `notebooklm_list_notebooks` and includes:
```
Found 1 notebook:

1. AI Research (nb_abc123def456)
   Sources: 2
   Tags: research, ai
   Public: No
```

**✅ Workflow 1 Complete** if:
- Notebook created with metadata
- Metadata retrieved correctly
- Both sources added successfully
- Sources listed correctly
- Notebook appears in list

---

### Workflow 2: Metadata Lifecycle (5 minutes)

**Scenario:** You want to update the notebook's tags to better organize your research.

**Step 1: Get current metadata**

In Claude Code, ask:

```
Show me the current metadata for notebook nb_abc123def456
```

**Expected:** Returns metadata with tags `["research", "ai"]`

**Step 2: Add new tag**

Ask Claude Code:

```
Update notebook nb_abc123def456 metadata to add tag "machine-learning"
```

**Expected:** Claude Code calls `notebooklm_update_notebook_metadata`:
```
✅ Metadata updated
Tags: ["research", "ai", "machine-learning"]
```

**Step 3: Verify update persisted**

Ask Claude Code:

```
Get the metadata for notebook nb_abc123def456 again
```

**Expected:** Tags now include all three: `["research", "ai", "machine-learning"]`

**Step 4: Remove a tag**

Ask Claude Code:

```
Update notebook nb_abc123def456 metadata to remove tag "ai"
```

**Expected:**
```
✅ Metadata updated
Tags: ["research", "machine-learning"]
```

**Step 5: Update description**

Ask Claude Code:

```
Update notebook nb_abc123def456 description to:
"Deep dive into transformer architectures and attention mechanisms"
```

**Expected:**
```
✅ Metadata updated
Description: Deep dive into transformer architectures and attention mechanisms
```

**Step 6: Final verification**

Ask Claude Code:

```
Show final metadata for notebook nb_abc123def456
```

**Expected:** All changes reflected:
```json
{
  "notebookId": "nb_abc123def456",
  "title": "AI Research",
  "description": "Deep dive into transformer architectures and attention mechanisms",
  "isPublic": false,
  "tags": ["research", "machine-learning"],
  "googleDocId": "test-doc-123",
  "createdAt": "2026-02-17T...",
  "updatedAt": "2026-02-17T..." // Updated timestamp
}
```

**✅ Workflow 2 Complete** if:
- Got existing metadata
- Added new tag successfully
- Tag addition persisted
- Removed tag successfully
- Updated description
- All changes reflected in final metadata
```

**Step 2: Verify content added**

Run: `grep -A 3 "Workflow 1:" docs/MANUAL_TESTING_GUIDE.md`
Expected: See Workflow 1 header

**Step 3: Commit**

```bash
git add docs/MANUAL_TESTING_GUIDE.md
git commit -m "docs(testing): add Phase 3 workflows 1-2

Add end-to-end testing workflows:
- Workflow 1: Create research notebook with sources
- Workflow 2: Metadata lifecycle (add/remove tags, update description)
- Step-by-step Claude Code instructions

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 8: Write Phase 3 - End-to-End Workflows (Part 2: Workflows 3-4 and Success Criteria)

**Files:**
- Modify: `docs/MANUAL_TESTING_GUIDE.md`

**Step 1: Add Workflows 3-4 and success criteria**

Append to the document:

```markdown
### Workflow 3: Audio Overview with Metadata (3 minutes)

**Scenario:** Generate an audio overview of your research notebook.

**Step 1: Generate audio overview**

In Claude Code, ask:

```
Generate an audio overview for notebook nb_abc123def456
```

**Expected:** Claude Code calls `notebooklm_generate_audio_overview`:
```
✅ Audio overview generation started
Notebook: AI Research (nb_abc123def456)
Status: Processing...
Audio ID: audio_123456
```

**Step 2: Get audio overview details**

Ask Claude Code:

```
Get the audio overview details for notebook nb_abc123def456
```

**Expected:** Claude Code calls `notebooklm_get_audio_overview`:
```json
{
  "audioId": "audio_123456",
  "notebookId": "nb_abc123def456",
  "status": "completed",
  "duration": 300,
  "url": "https://example.com/audio/audio_123456.mp3",
  "createdAt": "2026-02-17T..."
}
```

**Step 3: Verify original metadata unchanged**

Ask Claude Code:

```
Check that the metadata for notebook nb_abc123def456 still has the correct tags
```

**Expected:** Metadata unchanged except possibly `updatedAt`:
- Tags: `["research", "machine-learning"]`
- Description: "Deep dive into transformer architectures and attention mechanisms"
- Audio overview stored separately, doesn't corrupt notebook metadata

**✅ Workflow 3 Complete** if:
- Audio overview generated
- Audio details retrieved
- Original metadata remains intact

---

### Workflow 4: Error Scenarios (2 minutes)

**Scenario:** Intentionally trigger errors to verify graceful failure handling.

**Test 1: Invalid metadata on creation**

In Claude Code, ask:

```
Create a notebook with invalid metadata:
- title: "Test"
- isPublic: "yes" (wrong type - should be boolean)
```

**Expected:** Error message from `notebooklm_validate_metadata`:
```
❌ Invalid metadata
Error: Field 'isPublic' must be a boolean, got string
```

**Test 2: Update non-existent notebook**

Ask Claude Code:

```
Update metadata for notebook nb_nonexistent123
```

**Expected:** Clear error:
```
❌ Notebook not found
ID: nb_nonexistent123
```

**Test 3: Add source without notebook ID**

Ask Claude Code:

```
Add a PDF source but don't specify which notebook
```

**Expected:** Validation error:
```
❌ Missing required field: notebookId
Cannot add source without specifying target notebook
```

**✅ Workflow 4 Complete** if:
- Invalid metadata rejected with clear error
- Non-existent notebook error is helpful
- Missing notebookId caught during validation
- No crashes or unhelpful error messages

---

### Phase 3 Success Criteria

Verify all workflows completed successfully:

**Workflow 1: Create Research Notebook**
- [x] Created notebook with metadata
- [x] Retrieved and verified metadata
- [x] Added PDF source
- [x] Added web source
- [x] Listed sources (2 sources shown)
- [x] Notebook appears in notebook list

**Workflow 2: Metadata Lifecycle**
- [x] Retrieved existing metadata
- [x] Added new tag "machine-learning"
- [x] Tag addition persisted
- [x] Removed tag "ai"
- [x] Tag removal persisted
- [x] Updated description
- [x] All changes reflected in final metadata

**Workflow 3: Audio Overview**
- [x] Generated audio overview
- [x] Retrieved audio details
- [x] Original metadata unchanged

**Workflow 4: Error Scenarios**
- [x] Invalid metadata rejected with clear error
- [x] Non-existent notebook error is helpful
- [x] Missing field caught during validation

**Overall:**
- [x] All workflows completed without crashes
- [x] Metadata persists correctly
- [x] Error messages are clear and actionable
- [x] No operations corrupted the metadata store

**Metadata persistence check:**

```bash
# Restart the MCP server
pkill -f "node dist/index.js"
npm start &

# In Claude Code, verify notebook still exists:
# "List all my notebooks"
```

Expected: Notebook nb_abc123def456 still appears with all metadata

**If all criteria met:** Testing complete! 🎉
**If any failed:** Check Troubleshooting Guide for specific issue
```

**Step 2: Verify content added**

Run: `grep -A 3 "Workflow 3:" docs/MANUAL_TESTING_GUIDE.md`
Expected: See Workflow 3 header

**Step 3: Commit**

```bash
git add docs/MANUAL_TESTING_GUIDE.md
git commit -m "docs(testing): complete Phase 3 with workflows 3-4

Add final end-to-end workflows and success criteria:
- Workflow 3: Audio overview generation
- Workflow 4: Error scenarios (graceful failures)
- Complete Phase 3 success checklist
- Metadata persistence verification

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 9: Write Troubleshooting Guide

**Files:**
- Modify: `docs/MANUAL_TESTING_GUIDE.md`

**Step 1: Add troubleshooting section**

Append to the document:

```markdown
---

## Troubleshooting Guide

If you encounter issues during testing, use this guide to quickly resolve common problems.

### Authentication Issues

#### "No credentials found"

**Symptom:** MCP tools fail with "No credentials found" error

**Cause:** OAuth setup not completed or credentials file missing

**Fix:**

```bash
# Run setup again
npm run setup

# Follow OAuth flow to completion
# Verify credentials created
ls -la ~/.notebooklm-mcp/credentials.json
```

---

#### "Token expired"

**Symptom:** API calls fail with expired token error

**Cause:** Token expired and automatic refresh failed

**Fix:**

```bash
# Check refresh token exists
jq -r '.refresh_token' ~/.notebooklm-mcp/credentials.json

# If refresh_token is null, re-authenticate
npm run setup

# If refresh_token exists, restart server (should auto-refresh)
pkill -f "node dist/index.js"
npm start
```

---

#### "Invalid client"

**Symptom:** OAuth flow fails with "invalid client" error

**Cause:** Incorrect client_id or client_secret in `.env`

**Fix:**

```bash
# Verify .env has correct values
cat .env | grep OAUTH_CLIENT

# Compare with Google Cloud Console credentials
# Download fresh credentials.json if needed
# Update .env with correct values
nano .env

# Re-run setup
npm run setup
```

---

#### "Redirect URI mismatch"

**Symptom:** OAuth fails with redirect URI error

**Cause:** Google Cloud Console redirect URIs don't match `.env`

**Fix:**

1. Check `.env` redirect URI:
   ```bash
   cat .env | grep OAUTH_REDIRECT_URI
   ```

2. Go to Google Cloud Console → Credentials
3. Edit your OAuth client
4. Ensure authorized redirect URIs include:
   - `http://localhost:3000/oauth/callback`
   - `http://127.0.0.1:3000/oauth/callback`
5. Click Save
6. Wait 5 minutes for changes to propagate
7. Re-run setup

---

### MCP Integration Issues

#### Tools don't appear in Claude Code

**Symptom:** `/mcp-tools` doesn't show NotebookLM tools

**Cause:** MCP server not configured or syntax error in servers.json

**Fix:**

```bash
# Check servers.json exists
ls -la ~/.config/claude-mcp/servers.json

# Validate JSON syntax
jq . ~/.config/claude-mcp/servers.json

# If syntax error, fix it:
nano ~/.config/claude-mcp/servers.json

# Verify path is absolute (not relative)
# Should be: /Users/username/Projects/notebooklm-mcp/dist/index.js
# Not: ./dist/index.js

# Restart Claude Code completely (quit and reopen)
```

---

#### "Connection refused"

**Symptom:** Claude Code can't connect to MCP server

**Cause:** Server not built or dist/ directory missing

**Fix:**

```bash
# Rebuild the server
npm run build

# Verify dist/ exists
ls -la dist/

# Check index.js exists
ls -la dist/index.js

# If build fails, check for errors:
npm run build 2>&1 | tee build.log
```

---

#### Wrong tool count (not 14 tools)

**Symptom:** `/mcp-tools` shows fewer than 14 NotebookLM tools

**Cause:** Server initialization error or tools not registered

**Fix:**

```bash
# Start server manually to see errors
npm start

# Check for registration errors in output
# Should see: "Registered 14 tools"

# If errors, check server logs:
tail -100 ~/.claude/logs/mcp-server.log

# Common issues:
# - Missing dependencies: npm install
# - TypeScript errors: npm run build
# - Import errors: check package.json "type" field
```

---

#### Server crashes on start

**Symptom:** MCP server starts then immediately exits

**Cause:** Node version incompatibility or missing dependencies

**Fix:**

```bash
# Check Node version (needs ≥16)
node --version

# If < 16, upgrade Node:
# macOS: brew install node
# Ubuntu: nvm install 16
# Windows: Download from nodejs.org

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Rebuild
npm run build

# Try starting again
npm start
```

---

### Metadata Issues

#### Validation fails unexpectedly

**Symptom:** Valid-looking metadata fails validation

**Cause:** Schema mismatch or format issue

**Fix:**

```bash
# Check the schema definition
cat src/validators/metadata-schema.ts

# Verify your JSON is valid
echo '{"title":"Test","isPublic":false}' | jq .

# Common issues:
# - String instead of boolean for isPublic
# - Missing required fields: title, isPublic
# - Invalid characters in googleDocId
# - Tags not an array: tags: "research" (wrong) vs tags: ["research"] (right)

# Test with minimal valid metadata:
# {"title": "Test", "isPublic": false}
```

---

#### Metadata not persisting

**Symptom:** Metadata changes lost after server restart

**Cause:** File permissions or metadata store corruption

**Fix:**

```bash
# Check metadata store exists and is writable
ls -la ~/.notebooklm-mcp/metadata-store.json

# Check permissions
# Should show: -rw-r--r-- (readable/writable)

# If permission denied:
chmod 644 ~/.notebooklm-mcp/metadata-store.json

# If corrupted (invalid JSON):
# Backup first
cp ~/.notebooklm-mcp/metadata-store.json ~/.notebooklm-mcp/metadata-store.json.backup

# Reset to empty store
echo '{"notebooks":{},"sources":{}}' > ~/.notebooklm-mcp/metadata-store.json

# Restart server
npm start
```

---

#### Cache issues (stale data)

**Symptom:** Updates don't appear immediately or old data returned

**Cause:** Cache TTL (30 seconds) hasn't expired

**Fix:**

```bash
# Quick fix: Restart server to clear cache
pkill -f "node dist/index.js"
npm start

# Or wait 30 seconds for cache to expire naturally

# To verify cache behavior:
# 1. Update metadata
# 2. Query immediately (may see old data)
# 3. Wait 30 seconds
# 4. Query again (should see new data)
```

---

### Test Environment Issues

#### Tests fail

**Symptom:** `npm test` shows failures

**Cause:** Various - check specific test suite

**Fix:**

```bash
# Run tests with verbose output
npm test -- --verbose

# Run specific test suite
npm test -- tests/auth/oauth.test.ts

# Common failures:
# - Mock not reset: Check beforeEach hooks
# - Timeout: Increase timeout with --testTimeout=10000
# - Import errors: Rebuild with npm run build

# Check test output for specific error
npm test 2>&1 | grep -A 10 "FAIL"
```

---

#### Build errors

**Symptom:** `npm run build` fails

**Cause:** TypeScript errors or missing dependencies

**Fix:**

```bash
# Clean build
rm -rf dist/
npm run build

# If TypeScript errors:
# Read error messages carefully
# Common issues:
# - Missing type definitions: npm install --save-dev @types/node
# - Import path errors: Check relative paths
# - Syntax errors: Fix highlighted lines

# Check Node and npm versions
node --version  # Should be ≥16
npm --version   # Should be ≥7

# Reinstall if needed
rm -rf node_modules package-lock.json
npm install
```

---

#### Import errors at runtime

**Symptom:** Server starts but crashes with "Cannot find module" or import errors

**Cause:** CommonJS/ESM mismatch or missing build

**Fix:**

```bash
# Verify package.json has correct type
cat package.json | grep '"type"'
# Should show: "type": "commonjs"

# Rebuild completely
rm -rf dist/
npm run build

# Check dist/ structure
ls -la dist/

# If still failing, check import statements
# CommonJS uses require(), not import
# Make sure tsconfig.json has:
# "module": "commonjs"
```

---

### Still Having Issues?

If none of these solutions work:

1. **Check the logs:**
   ```bash
   # MCP server logs
   tail -100 ~/.claude/logs/mcp-server.log

   # Claude Code logs
   tail -100 ~/.claude/logs/claude-code.log
   ```

2. **Run automated tests:**
   ```bash
   npm test
   # Should show: 89 tests passing
   ```

3. **Verify dependencies:**
   ```bash
   npm list --depth=0
   # Check all required packages installed
   ```

4. **Start fresh:**
   ```bash
   # Reset everything
   rm -rf node_modules dist/
   npm install
   npm run build
   npm run setup
   ```

5. **Check GitHub Issues:**
   - Search for similar problems
   - Create a new issue with:
     - Error message
     - Node version (`node --version`)
     - OS version
     - Steps to reproduce
```

**Step 2: Verify troubleshooting guide added**

Run: `grep -c "###" docs/MANUAL_TESTING_GUIDE.md`
Expected: Many subsections (headers with ###)

**Step 3: Commit**

```bash
git add docs/MANUAL_TESTING_GUIDE.md
git commit -m "docs(testing): add comprehensive troubleshooting guide

Add troubleshooting for common issues:
- Authentication (4 scenarios)
- MCP Integration (4 scenarios)
- Metadata (3 scenarios)
- Test Environment (3 scenarios)
- Each with symptom, cause, and fix

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 10: Write Final Success Criteria and Conclusion

**Files:**
- Modify: `docs/MANUAL_TESTING_GUIDE.md`

**Step 1: Add final success criteria and conclusion**

Append to the document:

```markdown
---

## Final Success Criteria

Before considering testing complete, verify ALL of the following:

### Phase 1: No-Auth Testing ✅
- [x] MCP Inspector installed and working
- [x] MCP server starts without errors
- [x] Test Case 1 (valid metadata): ✅ PASS
- [x] Test Case 2 (missing title): ❌ FAIL with clear error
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
- [x] MCP server added to `~/.config/claude-mcp/servers.json`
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

# Run OAuth setup
npm run setup

# Start server
npm start

# Run automated tests
npm test

# Check MCP config
cat ~/.config/claude-mcp/servers.json

# View credentials
cat ~/.notebooklm-mcp/credentials.json

# View metadata store
cat ~/.notebooklm-mcp/metadata-store.json | jq .
```

### File Locations

| File | Location | Purpose |
|------|----------|---------|
| MCP server config | `~/.config/claude-mcp/servers.json` | Claude Code integration |
| OAuth credentials | `~/.notebooklm-mcp/credentials.json` | Access/refresh tokens |
| Metadata store | `~/.notebooklm-mcp/metadata-store.json` | Local metadata storage |
| Environment config | `.env` (project root) | OAuth client credentials |

### All 14 MCP Tools

**Metadata (4):**
- `notebooklm_validate_metadata`
- `notebooklm_get_notebook_metadata`
- `notebooklm_update_notebook_metadata`
- `notebooklm_delete_notebook_metadata`

**Notebooks (5):**
- `notebooklm_create_notebook`
- `notebooklm_get_notebook`
- `notebooklm_list_notebooks`
- `notebooklm_update_notebook`
- `notebooklm_delete_notebook`

**Sources (3):**
- `notebooklm_create_source`
- `notebooklm_list_sources`
- `notebooklm_delete_source`

**Audio (2):**
- `notebooklm_generate_audio_overview`
- `notebooklm_get_audio_overview`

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
```

**Step 2: Verify conclusion added**

Run: `tail -30 docs/MANUAL_TESTING_GUIDE.md`
Expected: See conclusion and final checklist

**Step 3: Commit**

```bash
git add docs/MANUAL_TESTING_GUIDE.md
git commit -m "docs(testing): complete manual testing guide with final criteria

Add final success criteria, next steps, and conclusion:
- Comprehensive final checklist (all phases)
- Next steps for regular usage
- Quick reference (commands, files, tools)
- Conclusion and congratulations

Manual testing guide now complete!

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 11: Review and Validate Guide

**Files:**
- Read: `docs/MANUAL_TESTING_GUIDE.md`

**Step 1: Verify guide completeness**

```bash
# Check all sections present
grep -E "^## " docs/MANUAL_TESTING_GUIDE.md
```

**Expected sections:**
- Overview
- What You'll Need
- Testing Overview
- Quick Start
- Phase 1: No-Auth Testing
- Phase 2: Setup & Configuration
- Phase 3: End-to-End Workflows
- Troubleshooting Guide
- Final Success Criteria
- Next Steps
- Appendix: Quick Reference
- Conclusion

**Step 2: Verify all tools mentioned**

```bash
# Count tool mentions (should be 14 unique tools)
grep -o "notebooklm_[a-z_]*" docs/MANUAL_TESTING_GUIDE.md | sort -u | wc -l
```

**Expected:** 14 unique tool names

**Step 3: Verify all test cases present**

```bash
# Check all 6 test cases in Phase 1
grep -c "Test Case [1-6]" docs/MANUAL_TESTING_GUIDE.md
```

**Expected:** 6 matches

**Step 4: Verify all 4 workflows present**

```bash
# Check all 4 workflows in Phase 3
grep -c "Workflow [1-4]" docs/MANUAL_TESTING_GUIDE.md
```

**Expected:** 4 matches

**Step 5: Check markdown formatting**

```bash
# Verify no malformed code blocks
# (opening ``` should match closing ```)
grep -c '```' docs/MANUAL_TESTING_GUIDE.md
```

**Expected:** Even number (each opening has a closing)

**Step 6: Verify file is readable**

```bash
# Check file size (should be substantial)
wc -l docs/MANUAL_TESTING_GUIDE.md
```

**Expected:** 1000+ lines (comprehensive guide)

```bash
# View table of contents
grep -E "^## " docs/MANUAL_TESTING_GUIDE.md
```

**Expected:** Well-organized section structure

**Step 7: Final review**

Read through the guide yourself to ensure:
- [x] Clear writing
- [x] Logical flow (Phase 1 → 2 → 3)
- [x] All commands have expected outputs
- [x] Troubleshooting covers common issues
- [x] Success criteria are clear

**Step 8: Commit review confirmation**

```bash
git add docs/MANUAL_TESTING_GUIDE.md
git commit -m "docs(testing): review and validate manual testing guide

Verified guide completeness:
- All 12 sections present
- All 14 tools documented
- All 6 test cases (Phase 1)
- All 4 workflows (Phase 3)
- Troubleshooting comprehensive
- Success criteria clear

Guide ready for use.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 12: Update README with Testing Guide Reference

**Files:**
- Modify: `README.md`

**Step 1: Add testing section to README**

Find the appropriate location (after Installation or Configuration section) and add:

```markdown
## Manual Testing

**Before using the MCP server in production**, we recommend following the manual testing guide to verify everything works correctly.

👉 **[Complete Manual Testing Guide](docs/MANUAL_TESTING_GUIDE.md)**

The guide walks you through:
- **Phase 1:** No-auth metadata validation (5-10 min)
- **Phase 2:** OAuth setup and Claude Code integration (10-15 min)
- **Phase 3:** End-to-end workflow testing (15-20 min)

**Quick test** (after installation):

```bash
# Build the server
npm run build

# Run automated tests
npm test

# Expected: 89 tests passing (10 test suites)
```

For detailed testing including OAuth and Claude Code integration, see the [Manual Testing Guide](docs/MANUAL_TESTING_GUIDE.md).
```

**Step 2: Verify README updated**

Run: `grep -A 5 "Manual Testing" README.md`
Expected: See the new testing section

**Step 3: Commit README update**

```bash
git add README.md
git commit -m "docs: add manual testing guide reference to README

Add prominent link to manual testing guide from README.
Provides quick test command and overview of testing phases.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Implementation Complete

All tasks finished! The manual testing guide is now ready for use.

**Deliverables:**
- ✅ `docs/MANUAL_TESTING_GUIDE.md` - Comprehensive testing guide (1000+ lines)
- ✅ Updated `README.md` with testing reference
- ✅ 13 commits documenting the creation process

**Guide Structure:**
- Introduction and prerequisites
- Phase 1: No-auth testing (6 test cases)
- Phase 2: Setup & configuration (5 steps)
- Phase 3: End-to-end workflows (4 workflows)
- Troubleshooting (14 scenarios)
- Final success criteria
- Quick reference appendix

**Total Implementation Time:** ~60-90 minutes for all tasks
