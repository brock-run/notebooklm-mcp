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
