# HKFR Documentation

This directory contains the comprehensive documentation for the HKFR (Hong Kong Financial Reporting) platform, built using MkDocs with the Material theme.

## Quick Start

### Prerequisites

- Python 3.8 or higher
- pip package manager

### Installation

1. **Install dependencies**:
   ```bash
   cd docs
   python build.py install
   ```

2. **Serve documentation locally**:
   ```bash
   python build.py serve
   ```

3. **Open your browser** to [http://127.0.0.1:8000](http://127.0.0.1:8000)

## Documentation Structure

```
docs/
├── docs/                    # Documentation source files
│   ├── index.md            # Homepage
│   ├── user-guide/         # User documentation
│   │   ├── getting-started.md
│   │   ├── access.md
│   │   ├── creating-reports.md
│   │   └── collaboration.md
│   ├── developer/          # Developer documentation
│   │   ├── overview.md
│   │   ├── local-setup.md
│   │   ├── architecture.md
│   │   ├── api-reference.md
│   │   └── testing.md
│   ├── infrastructure/     # Infrastructure documentation
│   │   ├── overview.md
│   │   ├── cloud-setup.md
│   │   ├── deployment.md
│   │   └── monitoring.md
│   └── about.md           # Project information
├── mkdocs.yml             # MkDocs configuration
├── requirements.txt       # Python dependencies
├── build.py              # Build and deployment script
└── README.md             # This file
```

## Available Commands

### Using the Build Script

```bash
# Install MkDocs and dependencies
python build.py install

# Start development server
python build.py serve

# Build static site
python build.py build

# Deploy to GitHub Pages
python build.py deploy

# Clean build artifacts
python build.py clean

# Show help
python build.py help
```

### Using MkDocs Directly

```bash
# Install dependencies
pip install -r requirements.txt

# Serve locally
mkdocs serve

# Build static site
mkdocs build

# Deploy to GitHub Pages
mkdocs gh-deploy
```

## Features

### Material Theme
- **Modern Design**: Clean, professional appearance
- **Dark/Light Mode**: User preference toggle
- **Mobile Responsive**: Optimized for all screen sizes
- **Navigation**: Intuitive navigation with search
- **Code Highlighting**: Syntax highlighting for code blocks

### Advanced Features
- **Mermaid Diagrams**: Interactive diagrams and flowcharts
- **Tabbed Content**: Organized content with tabs
- **Admonitions**: Call-out boxes for important information
- **Search**: Full-text search across all documentation
- **Copy Code**: One-click code copying

## Writing Documentation

### Markdown Syntax

The documentation uses standard Markdown with Material theme extensions:

#### Basic Formatting
```markdown
# Heading 1
## Heading 2
### Heading 3

**Bold text**
*Italic text*
`Code text`

[Link text](https://example.com)
```

#### Code Blocks
```markdown
```bash
# Commands
npm install
npm run dev
```

```javascript
// JavaScript code
const example = 'Hello, world!';
console.log(example);
```
```

#### Admonitions
```markdown
!!! info "Information"
    This is an information box.

!!! warning "Warning"
    This is a warning box.

!!! danger "Danger"
    This is a danger box.
```

#### Tabbed Content
```markdown
=== "Tab 1"
    Content for tab 1

=== "Tab 2"
    Content for tab 2
```

#### Mermaid Diagrams
```markdown
```mermaid
graph LR
    A[Start] --> B[Process]
    B --> C[End]
```
```

### Content Guidelines

1. **Be Clear and Concise**: Write for your target audience
2. **Use Examples**: Include code examples and use cases
3. **Stay Updated**: Keep documentation in sync with code changes
4. **Cross-reference**: Link to related sections
5. **Test Instructions**: Verify all instructions work correctly

## Deployment

### GitHub Pages

The documentation is automatically deployable to GitHub Pages:

```bash
python build.py deploy
```

This will:
1. Build the static site
2. Push to the `gh-pages` branch
3. Enable GitHub Pages on your repository

### Custom Domain

To use a custom domain:

1. Create `docs/CNAME` file with your domain
2. Configure DNS to point to GitHub Pages
3. Deploy normally

### CI/CD Integration

For automated deployment, add this GitHub Action:

```yaml
# .github/workflows/docs.yml
name: Deploy Documentation
on:
  push:
    branches: [main]
    paths: ['docs/**']

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-python@v3
        with:
          python-version: 3.x
      
      - run: cd docs && pip install -r requirements.txt
      - run: cd docs && mkdocs gh-deploy --force
```

## Customization

### Theme Configuration

Edit `mkdocs.yml` to customize:

```yaml
theme:
  name: material
  palette:
    - scheme: default
      primary: indigo
      accent: indigo
  features:
    - navigation.tabs
    - navigation.sections
    - search.suggest
```

### Adding Plugins

Add plugins to `requirements.txt` and `mkdocs.yml`:

```yaml
plugins:
  - search
  - mermaid2
  - your-new-plugin
```

### Custom CSS

Add custom styles:

```yaml
# mkdocs.yml
extra_css:
  - stylesheets/extra.css
```

Then create `docs/stylesheets/extra.css`.

## Troubleshooting

### Common Issues

1. **Python Version**: Ensure Python 3.8+ is installed
2. **Pip Dependencies**: Run `pip install --upgrade -r requirements.txt`
3. **Port Conflicts**: Use `mkdocs serve --dev-addr=127.0.0.1:8001`
4. **Build Errors**: Check `mkdocs.yml` syntax

### Getting Help

- **MkDocs Documentation**: [https://www.mkdocs.org/](https://www.mkdocs.org/)
- **Material Theme**: [https://squidfunk.github.io/mkdocs-material/](https://squidfunk.github.io/mkdocs-material/)
- **GitHub Issues**: Report documentation issues in the main repository

## Contributing

### Adding New Pages

1. Create new `.md` file in appropriate directory
2. Add to navigation in `mkdocs.yml`:
   ```yaml
   nav:
     - Home: index.md
     - User Guide:
       - New Page: user-guide/new-page.md
   ```

3. Test locally with `python build.py serve`
4. Submit pull request

### Improving Existing Content

1. Edit the relevant `.md` files
2. Follow the style guide
3. Test changes locally
4. Submit pull request with clear description

---

For questions about the documentation system, create an issue in the main HKFR repository.