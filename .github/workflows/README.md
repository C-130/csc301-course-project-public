# GitHub Actions Workflows

This directory contains GitHub Actions workflows for automated testing and CI/CD.

## Workflows Overview

### 2. `test.yml` - Unit Tests (Multi-Node)
**Comprehensive testing across Node versions**
- **Triggers**: Push to `main`/`develop`, Pull Requests
- **What it does**:
  - Everything from simple-test
  - Tests on Node.js 18.x AND 20.x
  - Uploads coverage to Codecov
  - Archives test artifacts
- **Duration**: ~4-6 minutes

### 3. `ci.yml` - Full CI/CD Pipeline
**Complete pipeline with all checks**
- **Triggers**: Push to `main`/`develop`, Pull Requests
- **What it does**:
  - Code quality & security audit
  - Multi-node testing (18.x, 20.x)
  - Build verification
  - Deployment readiness check (main branch only)
- **Duration**: ~6-10 minutes

### 4. `pr-check.yml` - PR-Specific Checks
**Special workflow for pull requests**
- **Triggers**: Pull Requests (only when `hkfr/` files change)
- **What it does**:
  - All basic checks
  - **Automatically comments on PR with results**
- **Duration**: ~3-4 minutes

### 5. `status-badge.yml` - Status Badge Updates
**Updates README badges**
- **Triggers**: Push to `main`, workflow completions
- **What it does**: Updates status badges in README

## Quick Start

### For Basic Testing (Recommended)
Keep only `simple-test.yml` - it covers all essential checks quickly.

### For Production Projects
Use `ci.yml` for comprehensive testing and `pr-check.yml` for PR automation.

## Action Versions Used

All workflows use the latest stable versions:
- `actions/checkout@v4`
- `actions/setup-node@v4` 
- `actions/upload-artifact@v4`
- `codecov/codecov-action@v4`

## Required Repository Settings

### Branch Protection (Optional but Recommended)
1. Go to **Settings** → **Branches**
2. Add rule for `main` branch
3. Enable "Require status checks to pass before merging"
4. Select workflows to require

### Secrets (For Codecov)
If using coverage upload, add to **Settings** → **Secrets**:
- `CODECOV_TOKEN` (get from codecov.io)

## Workflow Status

You can see workflow status:
- In pull requests (as status checks)
- In the **Actions** tab of your repository
- Via status badges in README

## Troubleshooting

### Common Issues:
1. **Node.js version mismatch**: Ensure your local Node.js matches workflow versions
2. **Cache issues**: Workflows use npm cache - clear if needed
3. **Path issues**: All commands run in `./hkfr` directory
4. **Permission issues**: Ensure workflows have proper permissions

### Test Failures:
- Check the **Actions** tab for detailed logs
- Failed tests will show exact error messages
- Coverage reports help identify untested code

## Customization

### To modify test commands:
Edit the `run:` sections in workflow files

### To change Node.js versions:
Update the `matrix.node-version` or `node-version` fields

### To add new checks:
Add new steps to existing workflows or create new workflow files

## Performance Tips

- Use `npm ci` instead of `npm install` (faster, more reliable)
- Cache dependencies with `cache: 'npm'`
- Run jobs in parallel when possible
- Use `continue-on-error: true` for non-critical steps