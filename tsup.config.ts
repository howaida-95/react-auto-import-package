import { defineConfig } from "tsup";

export default defineConfig({
  entry: [
    "src/index.ts",
    "src/vite.ts",
    "src/webpack.ts",
    "src/presets.ts",
    "src/resolvers.ts",
    "src/library-modules.ts"
  ],
  clean: true,
  dts: true,
  format: ["esm"],
  target: "es2022",
  sourcemap: true
});
