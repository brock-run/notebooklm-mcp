# NotebookLM MCP Server - Manual Testing Guide Design

**Date:** 2026-02-17
**Status:** Approved
**Type:** Verification Plan

## Overview

This document describes the design for a comprehensive manual testing guide for the NotebookLM MCP server. The guide will help users verify that the server works correctly through scenario-based testing, covering both no-authentication validation and full end-to-end workflows with OAuth.

## Scope

**In Scope:**
- Manual testing procedures for all 14 MCP tools
- No-auth testing of metadata validation
- OAuth setup and configuration
- End-to-end workflow scenarios
- Troubleshooting common issues
- Success criteria checklist

**Out of Scope:**
- Automated test expansion
- Performance testing
- Load testing
- CI/CD integration testing

## Target Audience

Technical users who:
- Have the NotebookLM MCP codebase
- Want to verify the server works before using it
- May be evaluating the server for the first time
- Need to troubleshoot setup issues

Assumes technical competence but no prior knowledge of this specific MCP server.

## Document Structure

The manual testing guide will be organized as a step-by-step walkthrough with three progressive phases:

### Introduction Section
- Prerequisites (Node.js ≥16, git, Claude Code)
- Setup overview
- What testers need before starting
- Estimated time: 30-45 minutes total

### Phase 1: No-Auth Testing (5-10 minutes)
**Goal:** Verify that the metadata validation logic works correctly without requiring OAuth setup.

**What Gets Tested:**
- Schema validation logic
- Error messages and feedback
- Edge cases (empty metadata, missing fields, invalid types)

**Testing Approach:**
Use the MCP Inspector to call `notebooklm_validate_metadata` tool directly. This tool deliberately works without authentication, making it perfect for quick validation.

**Test Cases:**
1. ✅ Valid metadata - Confirms validator accepts properly structured data
2. ❌ Missing title - Should fail with clear error about required field
3. ❌ Wrong type for isPublic - Should fail with type error (e.g., string instead of boolean)
4. ❌ Invalid googleDocId format - Should fail if format doesn't match expectations
5. ❌ Empty object - Should list all missing required fields
6. ✅ Minimal valid metadata - Just required fields, no optional ones

Each test case will show:
- Exact JSON input
- Expected validation result (valid: true/false)
- What the error message should say (for failures)

**Success Criteria:** Valid metadata passes, invalid metadata fails with helpful errors, no authentication required.

### Phase 2: Setup & Configuration (10-15 minutes)
**Goal:** Get OAuth2 authentication working and integrate the MCP server with Claude Code.

**What Gets Tested:**
1. OAuth setup process
2. Token persistence
3. Token refresh mechanism
4. Claude Code integration

**Step-by-Step Flow:**

**1. Google Cloud Console Setup (5 min)**
- Create OAuth2 credentials
- Configure redirect URIs
- Copy client ID and secret
- Guide includes screenshots of where to find these

**2. Configure Environment (2 min)**
- Create `.env` file with credentials
- Verify file location and format
- Example configuration provided

**3. Run Authentication Flow (3 min)**
- Start the setup process: `npm run setup`
- Follow OAuth consent screen
- Verify success message and token storage
- Check credentials file created

**4. Verify Token Management (2 min)**
- Check that credentials file exists at `~/.notebooklm-mcp/credentials.json`
- Verify file contains access_token, refresh_token, expiry_date
- Optional: manually expire token and verify refresh works

**5. Claude Code Integration (5 min)**
- Add MCP server to `~/.config/claude-mcp/servers.json`
- Configuration example provided
- Restart Claude Code
- Verify tools appear with `/mcp-tools` command
- Test calling `notebooklm_validate_metadata` from Claude Code

**Success Criteria:** Tester can authenticate, see stored credentials, and access all 14 MCP tools from Claude Code.

### Phase 3: End-to-End Workflows (15-20 minutes)
**Goal:** Test complete user workflows that combine multiple operations, verifying that metadata enforcement works correctly across the full lifecycle of notebooks and sources.

**What Gets Tested:**
1. Notebook creation with metadata
2. Source management
3. Metadata updates and queries
4. Audio overview generation
5. Error handling and graceful failures

**Testing Approach:**
Scenario-based workflows that mirror real usage patterns. Since NotebookLM API is currently stubbed, these tests verify the MCP server's orchestration logic and metadata management, not actual NotebookLM API calls.

**Core Workflows:**

**Workflow 1: Create Research Notebook (5 min)**
- Create notebook with title "AI Research"
- Set metadata: isPublic=false, tags=["research", "ai"], googleDocId
- Add 2 sources (PDF, web article)
- Verify metadata is stored and retrievable
- List all notebooks, confirm it appears
- Expected outcome: Notebook created, metadata persisted, sources tracked

**Workflow 2: Metadata Lifecycle (5 min)**
- Get existing notebook metadata
- Update tags to add "machine-learning"
- Verify update persisted
- Delete one tag
- Verify removal worked
- Expected outcome: All operations succeed, changes persist

**Workflow 3: Audio Overview with Metadata (3 min)**
- Generate audio overview for a notebook
- Verify metadata includes audioOverview details
- Check that original metadata remains unchanged
- Expected outcome: Audio overview generated, metadata updated correctly

**Workflow 4: Error Scenarios (2 min)**
- Try creating notebook with invalid metadata (should fail gracefully)
- Try updating non-existent notebook (should error clearly)
- Try adding source without notebook ID (should validate input)
- Expected outcome: Clear error messages, no crashes, helpful feedback

**Success Criteria:** Tester can complete all workflows, metadata persists correctly, errors are clear and helpful, and no operations corrupt the metadata store.

### Troubleshooting Guide
**Goal:** Help testers quickly resolve common issues without getting stuck.

**Categories:**

**1. Authentication Issues**
- **"No credentials found"** → Run `npm run setup` to authenticate
- **"Token expired"** → Should auto-refresh; if not, check refresh_token in credentials.json
- **"Invalid client"** → Verify `.env` has correct `OAUTH_CLIENT_ID` and `OAUTH_CLIENT_SECRET`
- **"Redirect URI mismatch"** → Check Google Cloud Console configured URIs match

**2. MCP Integration Issues**
- **Tools don't appear in Claude Code** → Check `servers.json` syntax, restart Claude Code
- **"Connection refused"** → Verify server is built (`npm run build`)
- **Wrong tool count** → Expected 14 tools; if fewer, check server logs for errors
- **Server crashes on start** → Check Node version (needs ≥16), verify dependencies installed

**3. Metadata Issues**
- **Validation fails unexpectedly** → Check schema in `src/validators/metadata-schema.ts`, verify JSON format
- **Metadata not persisting** → Check file permissions on `~/.notebooklm-mcp/metadata-store.json`
- **Cache issues** → Restart server to clear 30-second TTL cache
- **Stale data returned** → Wait 30 seconds for cache to expire or restart server

**4. Test Environment Issues**
- **Tests fail** → Run `npm test` to see which suite fails, check error messages
- **Build errors** → Check Node version (needs ≥16), run `npm install` to reinstall dependencies
- **Import errors** → Verify `type: "commonjs"` in package.json, rebuild with `npm run build`

Each issue includes:
- Symptom description
- Likely cause
- Exact fix command or configuration change

### Success Criteria
**Goal:** Clear checklist to confirm testing is complete and server is working correctly.

**Phase 1 Complete:**
- [ ] Valid metadata passes validation
- [ ] Invalid metadata fails with clear errors
- [ ] All 6 test cases executed successfully
- [ ] Error messages are helpful and actionable

**Phase 2 Complete:**
- [ ] OAuth flow completed successfully
- [ ] Credentials stored at `~/.notebooklm-mcp/credentials.json`
- [ ] Credentials file contains access_token, refresh_token, expiry_date
- [ ] All 14 tools visible in Claude Code (`/mcp-tools` command)
- [ ] Can call tools from Claude Code conversations

**Phase 3 Complete:**
- [ ] Created notebook with metadata
- [ ] Added sources to notebook
- [ ] Updated metadata successfully
- [ ] All 4 workflows completed without errors
- [ ] Metadata persists across server restarts
- [ ] Error scenarios fail gracefully with clear messages

**Overall Health:**
- [ ] `npm test` shows 89 tests passing (10 test suites)
- [ ] No error logs in server output
- [ ] Can use server in real Claude Code conversation
- [ ] Documentation is clear and followable
- [ ] All 14 MCP tools are accessible and functional

**Final Validation:**
Tester can use the MCP server in a real Claude Code conversation to create a notebook with metadata, add sources, query metadata, and verify everything works end-to-end without manual intervention.

## Key Design Decisions

### 1. Scenario-Based Over Tool-By-Tool
**Decision:** Organize testing around user workflows rather than individual tools.

**Rationale:**
- Mirrors real usage patterns
- Tests tool interactions and integration
- More engaging and realistic for testers
- Catches integration bugs that tool-by-tool testing might miss

### 2. No-Auth Phase First
**Decision:** Start with testing that doesn't require OAuth setup.

**Rationale:**
- Provides quick wins and early validation
- Tests core business logic in isolation
- Reduces setup friction for initial testing
- Allows debugging of validation logic before adding auth complexity

### 3. Manual Over Automated
**Decision:** Focus on manual testing guide rather than expanding automated test suite.

**Rationale:**
- User explicitly requested manual testing
- Automated tests (89 tests) already provide good unit/integration coverage
- Manual testing catches UX issues and real-world setup problems
- Helps users understand the system through hands-on experience

### 4. Progressive Complexity
**Decision:** Structure phases from simple (no-auth) to complex (end-to-end workflows).

**Rationale:**
- Builds confidence incrementally
- Each phase validates prerequisites for the next
- Early phases catch setup issues before attempting complex workflows
- Clear stopping points if issues encountered

## Expected Outcomes

After following this manual testing guide, testers will have:

1. **Verified Core Functionality**
   - Metadata validation works correctly
   - OAuth authentication is configured
   - All 14 MCP tools are accessible

2. **Confidence in Setup**
   - Server integrates with Claude Code
   - Credentials are stored securely
   - Token refresh works automatically

3. **Real-World Usage Experience**
   - Completed realistic workflows
   - Understand how tools work together
   - Know how to troubleshoot common issues

4. **Documentation Validation**
   - Confirmed setup instructions are accurate
   - Identified any gaps or unclear sections
   - Verified examples work as documented

## Next Steps

1. **Write Implementation Plan**
   - Break down guide creation into tasks
   - Define structure and sections
   - Plan example scenarios and test data

2. **Create Testing Guide**
   - Write step-by-step instructions
   - Include command examples and expected output
   - Add screenshots for OAuth setup
   - Create sample metadata test cases

3. **Review and Iterate**
   - Have someone follow the guide fresh
   - Collect feedback on clarity
   - Update based on real testing experience
   - Add common issues to troubleshooting section

## Appendix: Tool Coverage

All 14 MCP tools will be covered across the three phases:

**Metadata Operations (4 tools):**
- `notebooklm_validate_metadata` - Phase 1, Phase 3
- `notebooklm_get_notebook_metadata` - Phase 3 (Workflow 2)
- `notebooklm_update_notebook_metadata` - Phase 3 (Workflow 2)
- `notebooklm_delete_notebook_metadata` - Phase 3 (optional)

**Notebook Operations (5 tools):**
- `notebooklm_create_notebook` - Phase 3 (Workflow 1)
- `notebooklm_get_notebook` - Phase 3 (Workflow 1)
- `notebooklm_list_notebooks` - Phase 3 (Workflow 1)
- `notebooklm_update_notebook` - Phase 3 (optional)
- `notebooklm_delete_notebook` - Phase 3 (optional)

**Source Operations (3 tools):**
- `notebooklm_create_source` - Phase 3 (Workflow 1)
- `notebooklm_list_sources` - Phase 3 (Workflow 1)
- `notebooklm_delete_source` - Phase 3 (optional)

**Audio Overview Operations (2 tools):**
- `notebooklm_generate_audio_overview` - Phase 3 (Workflow 3)
- `notebooklm_get_audio_overview` - Phase 3 (Workflow 3)

Core workflows cover the primary use cases; optional operations can be tested if time allows.
