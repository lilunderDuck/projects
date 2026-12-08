// @ts-check
import { defineConfig } from 'astro/config';

import solidJs from "@astrojs/solid-js";

const isProd = process.env['NODE_ENV'] === "production"

console.log("You're currently on:", isProd ? "production" : "dev", "mode")

// https://astro.build/config
export default defineConfig({
  publicDir: "./src/public",
  integrations: [solidJs()],
  base: isProd ? "/projects/" : "/",
  outDir: "./docs"
})