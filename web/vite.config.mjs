import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const webRoot = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: webRoot,
  plugins: [react()],
  base: process.env.NODE_ENV === "production" ? "/WarhammerSim/" : "/",
  build: {
    outDir: resolve(webRoot, "../build"),
    emptyOutDir: true
  }
});
