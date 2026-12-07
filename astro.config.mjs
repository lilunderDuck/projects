// @ts-check
import { defineConfig } from 'astro/config';

import solidJs from "@astrojs/solid-js";

const isProd = process.env['NODE_ENV'] === "production"

// https://astro.build/config
export default defineConfig({
  publicDir: "./src/public",
  integrations: [solidJs()],
  site: "https://lilunderduck.github.io/",
  base: isProd ? "/projects" : "",
  outDir: "./docs"
})