import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import mdx from "@mdx-js/rollup";
import remarkFrontmatter from "remark-frontmatter";
import {
  stripMdxBomPlugin,
  recipesDataPlugin,
} from "./vite-plugins/recipes-plugin.mjs";

export default defineConfig({
  publicDir: false,
  plugins: [
    stripMdxBomPlugin(),
    {
      enforce: "pre",
      ...mdx({
        remarkPlugins: [remarkFrontmatter],
        providerImportSource: "@mdx-js/react",
      }),
    },
    recipesDataPlugin(),
    react(),
  ],
  build: {
    outDir: "public",
    emptyOutDir: true,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "react-vendor",
              test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/,
            },
            {
              name: "chakra-vendor",
              test: /node_modules[\\/](@chakra-ui|@ark-ui|@zag-js|@emotion|@floating-ui)[\\/]/,
            },
            {
              name: "recipes-mdx",
              test: /[\\/]recipes[\\/].*\.mdx$/,
            },
          ],
        },
      },
    },
  },
});
