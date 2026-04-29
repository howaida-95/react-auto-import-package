import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { reactAutoImportVite } from "../../src/vite";

export default defineConfig({
  plugins: [react(), ...reactAutoImportVite()]
});
