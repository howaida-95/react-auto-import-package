import type { PluginOption } from "vite";
import { unlink } from "node:fs/promises";
import { resolve } from "node:path";
import AutoImport from "unplugin-auto-import/vite";
import Components from "unplugin-react-components/vite";
import {
  createReactAutoImportPreset,
  type ProjectAutoImportConfig
} from "./presets";

const trackedSourceFilePattern =
  /[\\/](src|app|pages|components|features)[\\/].+\.(js|jsx|ts|tsx)$/;

const clearGeneratedArtifacts = async (projectRoot: string) => {
  const generatedFiles = [
    "types/auto-imports.d.ts",
    "types/components.d.ts",
    "types/.eslintrc-auto-import.json"
  ];

  await Promise.all(
    generatedFiles.map(async (file) => {
      try {
        await unlink(resolve(projectRoot, file));
      } catch (error: unknown) {
        if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
          throw error;
        }
      }
    })
  );
};

type InternalAutoImportOptions = Parameters<typeof AutoImport>[0];
type InternalComponentsOptions = Parameters<typeof Components>[0];

export interface ReactAutoImportViteOptions {
  /**
   * Project-specific hooks, modules, and scan dirs (merged into the built-in preset).
   */
  project?: ProjectAutoImportConfig;
  /**
   * When true (default), passes `viteOptimizeDeps: false` into unplugin-auto-import so
   * auto-imported packages are not forced into `optimizeDeps.include`. They stay as ESM
   * and Rollup can drop unused exports in production builds.
   *
   * Set to false to restore the plugin default (`viteOptimizeDeps: true`).
   * Override anytime with `autoImport: { viteOptimizeDeps: … }` (merged last).
   */
  preferEsmTreeShaking?: boolean;
  autoImport?: InternalAutoImportOptions;
  /**
   * Enable `unplugin-react-components` (local + resolver-based UI libs).
   * Pass `resolvers: [AntdResolver(), MuiResolver()]` from `react-auto-import/resolvers`.
   */
  components?: InternalComponentsOptions;
  hmrFullReloadOnFileMove?: boolean;
}

export const reactAutoImportVite = (
  options: ReactAutoImportViteOptions = {}
): PluginOption[] => {
  const autoImportPreset = createReactAutoImportPreset(options.project);

  const plugins: PluginOption[] = [
    AutoImport({
      dts: "types/auto-imports.d.ts",
      eslintrc: {
        enabled: true,
        filepath: "types/.eslintrc-auto-import.json",
        globalsPropValue: true
      },
      ...(options.preferEsmTreeShaking === false
        ? {}
        : { viteOptimizeDeps: false }),
      ...autoImportPreset,
      ...options.autoImport
    }),
    {
      name: "react-auto-import-hmr-reload",
      configureServer(server) {
        if (options.hmrFullReloadOnFileMove === false) {
          return;
        }

        const onFsChange = async (file: string) => {
          if (!trackedSourceFilePattern.test(file)) {
            return;
          }

          await clearGeneratedArtifacts(server.config.root);
          server.ws.send({ type: "full-reload" });
        };

        server.watcher.on("add", onFsChange);
        server.watcher.on("unlink", onFsChange);
        server.watcher.on("unlinkDir", onFsChange);
      },
      handleHotUpdate(context) {
        if (options.hmrFullReloadOnFileMove === false) {
          return;
        }

        if (trackedSourceFilePattern.test(context.file)) {
          void clearGeneratedArtifacts(context.server.config.root).finally(() => {
            context.server.ws.send({ type: "full-reload" });
          });
        }
      }
    }
  ];

  if (options.components) {
    plugins.push(
      Components({
        dts: true,
        ...options.components
      })
    );
  }

  return plugins;
};

export default reactAutoImportVite;
