# Dependabot Strategy for NotebookLM MCP Server

This document explains the Dependabot configuration choices for this repository.

## Configuration Overview

**Location:** `.github/dependabot.yml`

## Key Design Decisions

### 1. Update Schedule: Twice Weekly (Monday & Thursday)

**Choice:** `interval: "weekly"` on Monday mornings

**Rationale:**
- **Security-first:** Catches vulnerabilities faster than monthly checks
- **Low noise:** Avoids daily PR spam for a small dependency footprint (7 total deps)
- **Timing:** Monday 9am ET allows review early in the work week
- **Separate security updates:** Dependabot security updates run automatically regardless of schedule

**Alternative Considerations:**
- `daily`: Use if security is absolutely critical and you can handle ~5 PRs/week
- `monthly`: Use if dependency stability is more important than freshness

### 2. Pull Request Limit: 5

**Choice:** `open-pull-requests-limit: 5`

**Rationale:**
- Small project with 7 dependencies = low PR volume expected
- Prevents PR backlog from accumulating
- Security updates have separate internal limit (10) that can't be changed

**When to Adjust:**
- Increase to 10 if you want more parallel updates
- Decrease to 3 if PRs pile up and become stale

### 3. Dependency Grouping Strategy

#### Group A: Development Dependencies
**Pattern:** `dependency-type: "development"` for minor & patch updates

**Included:**
- `@types/jest`, `@types/node`
- `jest`, `ts-jest`
- `typescript`

**Rationale:**
- Dev deps don't affect production runtime
- Lower risk to group together
- Reduces PR noise (5 deps → 1 PR)
- Major versions excluded from grouping (need manual review)

#### Group B: Type Definitions
**Pattern:** `@types/*` for minor & patch updates

**Included:**
- `@types/jest`
- `@types/node`

**Rationale:**
- Type definitions rarely introduce breaking changes
- Typically update together to match their corresponding packages
- Very low risk to batch

#### Production Dependencies: Ungrouped
**@modelcontextprotocol/sdk** and **googleapis** get individual PRs

**Rationale:**
- Critical to server functionality
- Need individual review and testing
- googleapis is large API surface - changes need scrutiny

### 4. Commit Message Convention

**Choice:** `prefix: "chore(deps)"` and `prefix-development: "chore(deps-dev)"`

**Rationale:**
- Matches existing commit style (`chore:`, `security:`, `docs:`)
- Follows Conventional Commits specification
- Clear distinction between prod and dev dependency updates
- Enables automated changelog generation if added later

**Examples:**
- Production: `chore(deps): update @modelcontextprotocol/sdk to 1.27.0`
- Development: `chore(deps-dev): update jest to 30.3.0`
- Security: Dependabot uses `security:` prefix automatically for security updates

### 5. Ignore Rules for Stability

#### googleapis - Major Versions Only
**Rule:** Ignore `version-update:semver-major`

**Rationale:**
- googleapis v171 → v172 could introduce breaking API changes
- Google APIs evolve rapidly
- NotebookLM integration needs manual testing for major versions
- Minor/patch updates still automatic

**Impact:** You'll need to manually upgrade googleapis major versions or temporarily remove this ignore rule.

#### TypeScript - Major Versions Only
**Rule:** Ignore `version-update:semver-major`

**Rationale:**
- TypeScript major versions (4.x → 5.x) have breaking changes
- Need to review migration guide
- Verify all type definitions are compatible
- Test build thoroughly before upgrading

**Impact:** TypeScript 5.x → 6.x will need manual intervention.

#### Jest - Major Versions Only
**Rule:** Ignore `version-update:semver-major`

**Rationale:**
- Jest major versions often require config migration
- 89 tests need verification after major upgrade
- Migration guides should be reviewed first

**Impact:** Jest 30.x → 31.x will be manual.

### 6. Labels for Organization

**Labels Applied:**
- `dependencies`: All dependency updates
- `automated`: Indicates bot-generated PR

**Benefits:**
- Easy filtering in PR list
- Can set up saved filters
- Integrates with project boards

**To Create Labels in GitHub:**
```bash
gh label create dependencies --color 0366d6 --description "Dependency updates"
gh label create automated --color ededed --description "Automated by bots"
```

### 7. GitHub Actions (Prepared for Future)

**Schedule:** Monthly

**Rationale:**
- Workflows update less frequently than npm packages
- Monthly is sufficient for action versions
- When you add CI/CD workflows, Dependabot will automatically manage them

## Security Update Behavior

**Important:** Security updates operate independently:

- **Automatic:** Run on their own schedule (not affected by `interval`)
- **Separate limit:** Maximum 10 security PRs (cannot be configured)
- **Target:** Always default branch (main)
- **Priority:** Override the `open-pull-requests-limit` for version updates

**Example:** If you have 5 version-update PRs open, Dependabot can still create up to 10 security PRs.

## Recommended Workflow

### When Dependabot Creates a PR

1. **Check CI Status**
   - Ensure tests pass (89 tests)
   - Verify build succeeds

2. **Review Change Type**
   - **Patch/Minor:** Usually safe to merge after CI ✅
   - **Major:** Review changelog, test locally, check for breaking changes

3. **For Security Updates**
   - Review vulnerability details
   - Merge quickly if tests pass
   - Don't delay security patches

4. **For Production Dependencies**
   - Test locally with manual testing guide
   - Verify MCP server still works with Claude Code
   - Check NotebookLM API interactions

### Enabling Auto-Merge (Optional)

You can enable auto-merge for low-risk updates:

**GitHub Settings → Branches → Branch Protection Rules:**
- Require status checks to pass
- Enable "Allow auto-merge"

**Then in Dependabot PRs:**
```bash
gh pr review --approve && gh pr merge --auto --squash
```

**Recommended auto-merge criteria:**
- Dev dependencies: patch & minor versions
- Type definitions: all versions
- Production dependencies: patch only (not minor)

## Monitoring and Adjustments

### Track Dependabot Performance

**Monthly Review:**
- Check average time-to-merge for PRs
- Count stale/closed PRs
- Review if grouped PRs are too large

**Adjust if:**
- PRs pile up → reduce `open-pull-requests-limit` or increase grouping
- Too much noise → switch to monthly schedule
- Missing security fixes → ensure security updates are enabled

### Advanced Configurations (When Needed)

**If you add private npm packages:**
```yaml
registries:
  npm-internal:
    type: npm-registry
    url: https://npm.pkg.github.com
    token: ${{secrets.NPM_TOKEN}}
```

**If dependency churn is high:**
```yaml
cooldown:
  default-days: 7  # Wait 7 days after update before checking again
```

**If you want to exclude test fixtures:**
```yaml
exclude-paths:
  - "tests/fixtures/**"
  - "*.test.ts"
```

## Current Dependency Risk Profile

### High Priority (Monitor Closely)
- **@modelcontextprotocol/sdk** - Core server functionality
- **googleapis** - NotebookLM API integration

### Medium Priority (Review Before Merge)
- **typescript** - Build toolchain
- **jest** - Test framework (89 tests depend on it)

### Low Priority (Safe to Auto-Merge Patches)
- **@types/*** - Type definitions
- **ts-jest** - Test tooling

## Resources

- [Dependabot Documentation](https://docs.github.com/en/code-security/dependabot)
- [Conventional Commits](https://www.conventionalcommits.org/)
- [Semantic Versioning](https://semver.org/)
- [npm Audit](https://docs.npmjs.com/cli/v10/commands/npm-audit)

## Questions?

- GitHub Dependabot alerts: https://github.com/brock-run/notebooklm-mcp/security/dependabot
- Security advisories: https://github.com/brock-run/notebooklm-mcp/security/advisories
- Dependency graph: https://github.com/brock-run/notebooklm-mcp/network/dependencies

---

**Last Updated:** 2026-02-21
**Configuration Version:** 1.0
