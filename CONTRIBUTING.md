# Contributing to disable-right-click

Thank you for your interest in contributing to `disable-right-click`! This document provides guidelines and instructions for contributing.

## Code of Conduct

- Be respectful and inclusive
- Welcome newcomers and help them learn
- Focus on constructive feedback
- Be patient with questions

## How to Contribute

### Reporting Bugs

1. Check if the bug has already been reported in [Issues](https://github.com/abhilashsahoo/disable-right-click/issues)
2. If not, create a new issue using the bug report template
3. Provide as much detail as possible:
   - Steps to reproduce
   - Expected behavior
   - Actual behavior
   - Browser/OS information
   - Code examples if applicable

### Suggesting Features

1. Check if the feature has already been suggested
2. Create a new issue using the feature request template
3. Explain:
   - The use case
   - Why it would be useful
   - How it might work

### Pull Requests

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Follow the code style guidelines
5. Test your changes thoroughly
6. Commit your changes (`git commit -m 'Add some amazing feature'`)
7. Push to the branch (`git push origin feature/amazing-feature`)
8. Open a Pull Request

## Development Setup

### Prerequisites

- Node.js 16+ and npm
- Git

### Getting Started

1. Fork and clone the repository:
```bash
git clone https://github.com/abhilashsahoo/disable-right-click.git
cd disable-right-click
```

2. Install dependencies:
```bash
npm install
```

3. Build the project:
```bash
npm run build
```

4. Make your changes in the `src/` directory

5. Test your changes:
```bash
npm run build
```

## Code Style Guidelines

### TypeScript

- Use TypeScript for all source files
- Follow existing code patterns
- Use meaningful variable and function names
- Add comments for complex logic
- Keep functions focused and small

### Formatting

- Use 2 spaces for indentation
- Use single quotes for strings (unless escaping)
- Add trailing commas in objects/arrays
- Use semicolons

### Module Structure

- Each protection module should extend `BaseModule`
- Use the event system for communication
- Clean up resources in `cleanup()` method
- Handle errors gracefully

### Example

```typescript
export class MyProtection extends BaseModule {
  constructor(options: ModuleOptions = {}) {
    super(options);
  }

  init(): void {
    // Implementation
  }

  cleanup(): void {
    super.cleanup();
    // Additional cleanup
  }
}
```

## Testing

- Test your changes in multiple browsers
- Test edge cases
- Ensure no memory leaks
- Verify cleanup works correctly

## Commit Messages

Use clear, descriptive commit messages:

- `feat: Add new protection module`
- `fix: Fix memory leak in cleanup`
- `docs: Update README with new example`
- `refactor: Simplify event handling`
- `test: Add tests for new feature`

## Pull Request Process

1. **Update Documentation**: If you add features, update the README
2. **Add Tests**: Include tests if applicable
3. **Update CHANGELOG**: Document your changes (if applicable)
4. **Ensure Build Passes**: Make sure `npm run build` succeeds
5. **Follow PR Template**: Fill out the PR template completely

## Review Process

- Maintainers will review your PR
- Address any feedback promptly
- Be open to suggestions and improvements
- Keep PRs focused and reasonably sized

## Questions?

- Open an issue for questions
- Check existing issues and discussions
- Be patient for responses

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

Thank you for contributing! 🎉


