# Publishing Guide

This guide explains how to publish `disable-right-click` to GitHub and npm.

## Prerequisites

### GitHub Account
1. Create a GitHub account at https://github.com
2. Verify your email address

### npm Account
1. Create an npm account at https://www.npmjs.com/signup
2. Verify your email address
3. Enable two-factor authentication (recommended)

## GitHub Publishing

### Step 1: Create GitHub Repository

1. Go to https://github.com/new
2. Repository name: `disable-right-click`
3. Description: "Comprehensive, modular JavaScript library for content protection"
4. Choose visibility (Public recommended)
5. **Do NOT** initialize with README, .gitignore, or license (we already have these)
6. Click "Create repository"

### Step 2: Add Remote and Push

```bash
# Initialize git if not already done
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: disable-right-click library"

# Add remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/disable-right-click.git

# Push to GitHub
git branch -M main
git push -u origin main
```

### Step 3: Update package.json Repository Field

After pushing, update `package.json` with your repository URL:

```json
{
  "repository": {
    "type": "git",
    "url": "https://github.com/YOUR_USERNAME/disable-right-click.git"
  },
  "homepage": "https://github.com/YOUR_USERNAME/disable-right-click#readme",
  "bugs": {
    "url": "https://github.com/YOUR_USERNAME/disable-right-click/issues"
  }
}
```

Then commit and push:
```bash
git add package.json
git commit -m "Add repository links to package.json"
git push
```

### Step 4: Create GitHub Release

1. Go to your repository on GitHub
2. Click "Releases" → "Create a new release"
3. Tag version: `v1.0.0`
4. Release title: `v1.0.0 - Initial Release`
5. Description:
```markdown
## Initial Release

First stable release of disable-right-click library.

### Features
- 12 protection modules
- Modular architecture
- TypeScript support
- Zero dependencies
- Full documentation
```

6. Click "Publish release"

## npm Publishing

### Step 1: Login to npm

```bash
npm login
```

Enter your:
- Username
- Password
- Email address
- OTP (if 2FA enabled)

### Step 2: Verify Package Name Availability

```bash
npm view disable-right-click
```

If the package doesn't exist, you're good to go. If it exists, you may need to:
- Use a scoped package: `@your-username/disable-right-click`
- Choose a different name

### Step 3: Build the Package

```bash
npm run build
```

This will:
- Compile TypeScript
- Generate ESM and CJS builds
- Create minified versions
- Generate type definitions

### Step 4: Verify Package Contents

```bash
npm pack --dry-run
```

This shows what will be published. Should include:
- `package.json`
- `README.md`
- `LICENSE`
- `dist/` directory
- Type definitions

### Step 5: Publish to npm

#### First Time Publishing

```bash
npm publish
```

If the package name is taken:
```bash
npm publish --access public
```

#### Publishing Updates

1. Update version in `package.json`:
   - Patch: `npm version patch` (1.0.0 → 1.0.1)
   - Minor: `npm version minor` (1.0.0 → 1.1.0)
   - Major: `npm version major` (1.0.0 → 2.0.0)

2. Build:
```bash
npm run build
```

3. Publish:
```bash
npm publish
```

4. Push tags to GitHub:
```bash
git push --tags
```

### Step 6: Verify Publication

1. Check npm: https://www.npmjs.com/package/disable-right-click
2. Test installation:
```bash
npm install disable-right-click
```

## Version Management

### Semantic Versioning

Follow [SemVer](https://semver.org/):
- **MAJOR** (1.0.0 → 2.0.0): Breaking changes
- **MINOR** (1.0.0 → 1.1.0): New features, backward compatible
- **PATCH** (1.0.0 → 1.0.1): Bug fixes, backward compatible

### Version Commands

```bash
# Patch version (bug fixes)
npm version patch
git push && git push --tags
npm publish

# Minor version (new features)
npm version minor
git push && git push --tags
npm publish

# Major version (breaking changes)
npm version major
git push && git push --tags
npm publish
```

## Automated Publishing (Optional)

### Using GitHub Actions

Create `.github/workflows/publish.yml`:

```yaml
name: Publish to npm

on:
  release:
    types: [created]

jobs:
  publish:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          registry-url: 'https://registry.npmjs.org'
      - run: npm ci
      - run: npm run build
      - run: npm publish
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}
```

Then:
1. Create NPM_TOKEN secret in GitHub repository settings
2. Get token from npm: https://www.npmjs.com/settings/YOUR_USERNAME/tokens
3. Create a new token with "Automation" type
4. Add to GitHub Secrets as `NPM_TOKEN`

## Post-Publishing Checklist

- [ ] Package appears on npm
- [ ] Can install via `npm install disable-right-click`
- [ ] CDN links work (jsDelivr, unpkg)
- [ ] GitHub repository is public
- [ ] README displays correctly on npm
- [ ] All badges work
- [ ] License is visible

## Troubleshooting

### Package Name Already Taken

Use a scoped package:
```json
{
  "name": "@your-username/disable-right-click"
}
```

### Authentication Errors

```bash
npm logout
npm login
```

### Build Errors

```bash
# Clean and rebuild
rm -rf dist node_modules
npm install
npm run build
```

### Publishing to Wrong Registry

```bash
npm config get registry  # Should be https://registry.npmjs.org/
npm config set registry https://registry.npmjs.org/
```

## Best Practices

1. **Always test locally** before publishing
2. **Update version** before publishing
3. **Write clear release notes**
4. **Tag releases** on GitHub
5. **Test installation** after publishing
6. **Monitor for issues** after release

## Resources

- [npm Documentation](https://docs.npmjs.com/)
- [GitHub Releases](https://docs.github.com/en/repositories/releasing-projects-on-github)
- [Semantic Versioning](https://semver.org/)
- [npm Package Best Practices](https://docs.npmjs.com/packages-and-modules/contributing-packages-to-the-registry)


