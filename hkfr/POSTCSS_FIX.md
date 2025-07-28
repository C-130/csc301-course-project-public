# PostCSS Configuration Fix

## Issue
After implementing Vitest testing, `npm run build` was failing with PostCSS configuration errors.

## Root Cause
The PostCSS configuration was using ES module imports, but Next.js expects PostCSS plugins to be specified as strings when using the object syntax.

## Solution
Changed `postcss.config.mjs` from:
```javascript
import tailwindcss from '@tailwindcss/postcss'

const config = {
  plugins: [tailwindcss],
};
```

To:
```javascript
const config = {
  plugins: {
    '@tailwindcss/postcss': {},
  },
};
```

## Result
- ✅ `npm run build` now works correctly
- ✅ All 62 tests still pass
- ✅ Dev server works normally
- ✅ PostCSS processing works for both development and production

## Key Learning
Next.js PostCSS configuration should use string-based plugin names in the object format rather than imported modules when using `.mjs` config files.