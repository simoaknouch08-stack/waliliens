import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig } from "vite";

const PLACEHOLDER_DATABASE_ID =
  "00000000-0000-4000-8000-000000000000";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    cloudflare({
      viteEnvironment: { name: "server" },
      config: {
        name: "waliliens",
        main: "../worker/index.ts",
        compatibility_flags: ["nodejs_compat"],
        assets: {
          binding: "ASSETS",
          run_worker_first: true,
          not_found_handling: "single-page-application",
        },
        d1_databases: [
          {
            binding: "DB",
            database_name: "waliliens-d1",
            database_id: PLACEHOLDER_DATABASE_ID,
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
    },
  },
  envDir: path.resolve(import.meta.dirname),
  root: path.resolve(import.meta.dirname, "client"),
  publicDir: path.resolve(import.meta.dirname, "client", "public"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist"),
    emptyOutDir: true,
  },
  server: {
    host: true,
    allowedHosts: ["localhost", "127.0.0.1"],
    fs: { strict: true },
  },
});
