import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, mergeConfig, type UserConfig } from "vite";

const localConfigPath = join(dirname(fileURLToPath(import.meta.url)), "vite.config.local.ts");

export default defineConfig(async () => {
  const config: UserConfig = { envPrefix: ["VITE_", "ENV"], plugins: [tailwindcss(), react()] };

  if (!existsSync(localConfigPath)) {
    return config;
  }

  const local = (await import(pathToFileURL(localConfigPath).href)) as { default: UserConfig };
  return mergeConfig(config, local.default);
});
