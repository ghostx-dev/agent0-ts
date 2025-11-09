# Build Options - Ignore TypeScript Errors

## Updated Build Scripts

The `package.json` has been updated with options to ignore TypeScript errors:

### Option 1: Regular Build (Skip Library Checks)
```bash
npm run build
```
- Uses: `tsc --skipLibCheck`
- **Skips type checking in node_modules and .d.ts files**
- Still checks your source code
- **Recommended for most cases**

### Option 2: Force Build (Ignore All Errors)
```bash
npm run build:force
```
- Uses: `tsc --skipLibCheck --noEmitOnError false`
- **Builds even if there are TypeScript errors**
- Will generate output files regardless of errors
- **Use only when you're sure the code works despite errors**

## On Ubuntu Server

Update your build commands:

```bash
# Option 1: Skip library checks (recommended)
npm run build

# Option 2: Force build (ignore all errors)
npm run build:force
```

## What Changed

**package.json scripts:**
```json
{
  "scripts": {
    "build": "tsc --skipLibCheck",
    "build:force": "tsc --skipLibCheck --noEmitOnError false"
  }
}
```

## Flags Explained

- `--skipLibCheck`: Skips type checking of declaration files (*.d.ts). Faster builds, ignores third-party library errors.
- `--noEmitOnError false`: Generates JavaScript files even if there are TypeScript errors.

## When to Use Each Option

### Use `npm run build` when:
- ✅ You want faster builds
- ✅ You trust your dependencies are correctly typed
- ✅ You want to catch errors in YOUR code but not in libraries

### Use `npm run build:force` when:
- ⚠️ You have TypeScript errors but know the code works
- ⚠️ You need to build urgently for testing
- ⚠️ You're dealing with type definition issues in dependencies

## Warning

Using `build:force` will **hide real errors** in your code. Only use it temporarily while fixing the root cause.

## Best Practice

1. Try `npm run build` first
2. Only use `npm run build:force` if absolutely necessary
3. Fix the underlying TypeScript errors when possible
