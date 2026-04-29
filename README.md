# react-auto-import

Nuxt-like auto-import experience for React and Next.js using build-time plugins.

## Features

- Auto-import common React APIs (`useState`, `useEffect`, etc.)
- Auto-import exports/default exports recursively from project trees (`src`, `app`, `pages`) plus common roots (`components`, `features`)
- Auto-import local components by filename from any scanned folder
- Generate stable TypeScript declaration files in `types/`
- Generate ESLint globals config to avoid `no-undef` noise

## Install

```bash
npm i -D react-auto-import unplugin-auto-import unplugin-react-components
```

## Vite + React

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { reactAutoImportVite } from "react-auto-import/vite";

export default defineConfig({
  plugins: [react(), ...reactAutoImportVite()]
});
```

## Project configuration (hooks, modules, dirs, UI libraries)

Use the `project` option so your app controls extra React hooks, third-party
packages, scan folders, and (with `components`) Ant Design / MUI / etc.

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { reactAutoImportVite } from "react-auto-import/vite";
import { AntdResolver, MuiResolver } from "react-auto-import/resolvers";

export default defineConfig({
  plugins: [
    react(),
    ...reactAutoImportVite({
      project: {
        // Extra React 19+ APIs as they ship (merged with built-in list)
        reactImports: ["use", "useOptimistic"],
        // More react-dom entry points if you need them
        reactDomImports: ["flushSync"],
        // Any npm package: "module" -> ["named", "exports"]
        modules: {
          swr: ["useSWR"],
          "react-router-dom": ["useNavigate", "useParams"]
        },
        // Extra scan roots (merged with defaults). Use dirsOverride: true to replace defaults.
        dirs: ["widgets/**", "lib/**"]
      },
      // Resolvers map JSX tag names to real imports (antd, MUI, …)
      components: {
        resolvers: [AntdResolver(), MuiResolver()],
        exclude: [/node_modules/, /\/__.+\//]
      }
    })
  ]
});
```

Install UI packages in your app as usual (`antd`, `@mui/material`, etc.).
`react-auto-import/resolvers` only re-exports resolvers from
`unplugin-react-components`.

For full control, you can still pass `autoImport: { ... }` — it is merged after
the preset and can override `dirs` entirely if needed.

### TanStack Query & Redux Toolkit (auto-import, not JSX resolvers)

React Query and RTK expose **hooks and functions**, not JSX components. Use
**`project.libraryModules`**, **`project.modules`**, or the built-in maps from
`react-auto-import/modules` — not `components.resolvers`.

```bash
npm i @tanstack/react-query @reduxjs/toolkit react-redux
# optional:
npm i swiper
```

**Opt in per package** (recommended): only enabled libraries are registered, which
keeps unused packages out of the auto-import graph and pairs well with production
tree-shaking.

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { reactAutoImportVite } from "react-auto-import/vite";

export default defineConfig({
  plugins: [
    react(),
    ...reactAutoImportVite({
      project: {
        libraryModules: {
          tanstackQuery: true,
          reduxToolkit: true,
          reactRedux: false,
          swiper: false
        },
        // Extra packages merge on top (same as before)
        modules: { "react-router-dom": ["useNavigate", "useParams"] }
      }
    })
  ]
});
```

**Manual maps** (same as earlier): merge or use the bundled `modulesDataStack`.

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { reactAutoImportVite } from "react-auto-import/vite";
import {
  modulesDataStack,
  modulesTanStackQuery,
  modulesReduxToolkit,
  mergeModules
} from "react-auto-import/modules";

export default defineConfig({
  plugins: [
    react(),
    ...reactAutoImportVite({
      project: {
        modules: modulesDataStack
        // Or: mergeModules(modulesTanStackQuery, modulesReduxToolkit, { … })
      }
    })
  ]
});
```

You can import the same symbols from the root package:
`import { modulesDataStack } from "react-auto-import"`.

**Swiper:** `npm i swiper`, then `libraryModules: { swiper: true }`, or use
`modulesSwiper` / `mergeModules(modulesDataStack, modulesSwiper)` from
`react-auto-import` or `react-auto-import/modules`. Import CSS in the app as usual
(e.g. `import 'swiper/css'` and any module styles you need).

### Vite tree-shaking (ESM)

By default, `reactAutoImportVite` sets **`viteOptimizeDeps: false`** on
`unplugin-auto-import` (`preferEsmTreeShaking`, on by default) so dependencies
are not forced into Vite’s dependency pre-bundle. Unused named exports can be
dropped in production like normal ESM. Set `preferEsmTreeShaking: false` if you
need the previous behavior, or pass `autoImport: { viteOptimizeDeps: true }` to
override.

## Next.js (Webpack mode)

`next.config.mjs`

```js
import { withReactAutoImportWebpack } from "react-auto-import/webpack";

/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack(config) {
    return withReactAutoImportWebpack(config);
  }
};

export default nextConfig;
```

Turbopack support is not guaranteed for this package because it relies on webpack plugins.
For Next.js App Router projects, keep explicit imports for server/client boundary-sensitive files when needed.

## TypeScript setup

Ensure generated declaration files are included in your app `tsconfig.json`:

```json
{
  "include": [
    "src",
    "types/auto-imports.d.ts"
  ]
}
```

## ESLint setup

The package writes `types/.eslintrc-auto-import.json`. Extend it from your root ESLint config:

```json
{
  "extends": ["./types/.eslintrc-auto-import.json"]
}
```

## Optional presets

```ts
import { presetLodash } from "react-auto-import/presets";
```

Use this preset by merging into `autoImport.imports` options when calling wrappers.

## Project-wide component auto-import

By default, this package scans project trees recursively and enables filename-based default import:

- `src/**`, `app/**`, `pages/**`, `components/**`, `features/**`
- file patterns: `*.js`, `*.jsx`, `*.ts`, `*.tsx`
- filename guard: only files with valid JS identifier names are auto-imported (prevents broken globals from numeric/kebab filenames)

You can override this with `autoImport.dirs` and `autoImport.dirsScanOptions`:

```ts
reactAutoImportVite({
  autoImport: {
    dirs: ["src/**", "features/**", "shared/**", "widgets/**", "lib/**"],
    dirsScanOptions: {
      filePatterns: ["*.{ts,tsx}"]
    }
  }
});
```

Named-export component auto-import can be enabled by passing the optional
`components` config (uses `unplugin-react-components` and may parse many files):

```ts
reactAutoImportVite({
  components: {
    exclude: [/src\/legacy\//]
  }
});
```

For the most stable default behavior without extra parsing, prefer default exports
for UI components when using filename-based auto-import.

## File move behavior in dev

The Vite wrapper sends a full reload when JS/TS source files change under
`src`, `app`, `pages`, `components`, or `features` to avoid stale transformed
imports after move/rename operations. It also clears generated files in
`types/` (`auto-imports.d.ts`, `components.d.ts`, `.eslintrc-auto-import.json`)
so they regenerate automatically.

You can disable this if needed:

```ts
reactAutoImportVite({
  hmrFullReloadOnFileMove: false
});
```

## Node support

- Node `>=20.19.0`

## Why this package exists

This package intentionally composes `unplugin-auto-import` with sensible defaults
instead of implementing a custom AST transform engine.
