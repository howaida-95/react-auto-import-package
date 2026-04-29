import type { Configuration } from "webpack";
import AutoImportWebpack from "unplugin-auto-import/webpack";
import ComponentsWebpack from "unplugin-react-components/webpack";
import {
  createReactAutoImportPreset,
  type ProjectAutoImportConfig
} from "./presets";

type InternalAutoImportOptions = Parameters<typeof AutoImportWebpack>[0];
type InternalComponentsOptions = Parameters<typeof ComponentsWebpack>[0];

export interface ReactAutoImportWebpackOptions {
  project?: ProjectAutoImportConfig;
  autoImport?: InternalAutoImportOptions;
  components?: InternalComponentsOptions;
}

export const reactAutoImportWebpackPlugins = (
  options: ReactAutoImportWebpackOptions = {}
) => {
  const autoImportPreset = createReactAutoImportPreset(options.project);

  const plugins = [
    AutoImportWebpack({
      dts: "types/auto-imports.d.ts",
      eslintrc: {
        enabled: true,
        filepath: "types/.eslintrc-auto-import.json",
        globalsPropValue: true
      },
      ...autoImportPreset,
      ...options.autoImport
    })
  ];

  if (options.components) {
    plugins.push(
      ComponentsWebpack({
        dts: true,
        ...options.components
      })
    );
  }

  return plugins;
};

export const withReactAutoImportWebpack = (
  config: Configuration,
  options: ReactAutoImportWebpackOptions = {}
): Configuration => {
  const plugins = reactAutoImportWebpackPlugins(options);

  return {
    ...config,
    plugins: [...(config.plugins ?? []), ...plugins]
  };
};
