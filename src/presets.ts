import type { Options as AutoImportOptions } from "unplugin-auto-import/types";
import {
  mergeModules,
  modulesReactRedux,
  modulesReduxToolkit,
  modulesSwiper,
  modulesTanStackQuery
} from "./library-modules";
import { defaultProjectImportDirs, defaultReactImports } from "./shared";

export const builtinLibraryModuleKeys = [
  "tanstackQuery",
  "reduxToolkit",
  "reactRedux",
  "swiper"
] as const;

export type BuiltinLibraryModuleKey = (typeof builtinLibraryModuleKeys)[number];

const builtinLibraryMaps: Record<
  BuiltinLibraryModuleKey,
  Record<string, string[]>
> = {
  tanstackQuery: modulesTanStackQuery,
  reduxToolkit: modulesReduxToolkit,
  reactRedux: modulesReactRedux,
  swiper: modulesSwiper
};

function resolveProjectModules(
  project?: ProjectAutoImportConfig
): Record<string, string[]> | undefined {
  const chunks: Array<Record<string, string[]>> = [];

  if (project?.libraryModules) {
    for (const key of builtinLibraryModuleKeys) {
      if (project.libraryModules[key] === true) {
        chunks.push(builtinLibraryMaps[key]);
      }
    }
  }

  const custom = project?.modules;

  if (chunks.length === 0 && custom == null) {
    return undefined;
  }

  return custom != null ? mergeModules(...chunks, custom) : mergeModules(...chunks);
}

/**
 * Project-level defaults merged into unplugin-auto-import.
 * Use this from `reactAutoImportVite({ project: { ... } })` / webpack equivalent.
 */
export interface ProjectAutoImportConfig {
  /**
   * Extra React API / hook names from `react` (merged after built-in defaults).
   * Use when React adds new hooks or you want symbols beyond the default list.
   */
  reactImports?: string[];
  /**
   * Extra names from `react-dom` (merged after `createPortal`).
   */
  reactDomImports?: string[];
  /**
   * Arbitrary packages: module path → exported names to auto-import.
   * Example: `{ swr: ['useSWR'], 'react-router-dom': ['useNavigate'] }`
   *
   * Merged after any `libraryModules` entries (same package keys combine and de-duplicate).
   */
  modules?: Record<string, string[]>;
  /**
   * Opt in to built-in third-party symbol lists (TanStack Query, RTK, react-redux, Swiper).
   * Only keys set to `true` are registered — omit a key or set `false` to skip that package
   * entirely so the bundler never sees those imports (better tree-shaking boundaries).
   */
  libraryModules?: Partial<Record<BuiltinLibraryModuleKey, boolean>>;
  /**
   * Extra directory globs for local default-export-by-filename scanning.
   * Merged with package defaults unless `dirsOverride` is true.
   */
  dirs?: string[];
  /**
   * If true, only `dirs` (and no package defaults) are used for scanning.
   */
  dirsOverride?: boolean;
}

export const createReactAutoImportPreset = (
  project?: ProjectAutoImportConfig
): AutoImportOptions => {
  const reactImportsList = [
    ...defaultReactImports,
    ...(project?.reactImports ?? [])
  ];

  const reactDomImportsList = [
    "createPortal",
    ...(project?.reactDomImports ?? [])
  ];

  const dirs = project?.dirsOverride
    ? [...(project.dirs?.length ? project.dirs : defaultProjectImportDirs)]
    : [...defaultProjectImportDirs, ...(project?.dirs ?? [])];

  const mergedModules = resolveProjectModules(project);

  const moduleImports =
    mergedModules != null
      ? Object.entries(mergedModules).map(([from, imports]) => ({
          from,
          imports: [...imports]
        }))
      : [];

  return {
    imports: [
      {
        from: "react",
        imports: reactImportsList
      },
      {
        from: "react-dom",
        imports: reactDomImportsList
      },
      ...moduleImports
    ],
    dirs,
    defaultExportByFilename: true,
    dirsScanOptions: {
      filePatterns: ["*.{js,jsx,ts,tsx}"],
      fileFilter: (file) =>
        /[\\/][A-Za-z_$][\w$]*\.(js|jsx|ts|tsx)$/.test(file),
      types: true
    }
  };
};

export const presetLodash = {
  lodash: [
    "cloneDeep",
    "debounce",
    "isEqual",
    "merge",
    "pick",
    "uniqBy"
  ]
};
