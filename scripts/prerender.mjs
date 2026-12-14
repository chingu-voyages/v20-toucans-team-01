import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const outDir = path.join(rootDir, "public");
const ssrOutDir = path.join(rootDir, ".cache", "ssr");

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function prerender() {
  await build({
    root: rootDir,
    logLevel: "warn",
    build: {
      ssr: path.join(rootDir, "src", "entry-server.jsx"),
      outDir: ssrOutDir,
      emptyOutDir: true,
      rolldownOptions: {
        output: {
          entryFileNames: "entry-server.mjs",
        },
      },
    },
  });

  const serverEntryUrl = pathToFileURL(
    path.join(ssrOutDir, "entry-server.mjs"),
  ).href;
  const { render, getRoutes } = await import(serverEntryUrl);

  const template = await fs.readFile(path.join(outDir, "index.html"), "utf-8");
  const routes = getRoutes();

  for (const route of routes) {
    const { html, title, styleTags } = render(route);
    const pageHtml = template
      .replace(
        "<title>Toucan Recipes</title>",
        `<title>${escapeHtml(title)}</title>`,
      )
      .replace("<!--app-head-->", styleTags)
      .replace(
        '<div id="root"><!--app-html--></div>',
        `<div id="root" data-prerender-route="${escapeHtml(route)}">${html}</div>`,
      );

    let destPath;
    if (route === "/") {
      destPath = path.join(outDir, "index.html");
    } else if (route === "/404") {
      destPath = path.join(outDir, "404.html");
    } else {
      const cleanRoute = route.replace(/^\/+/, "");
      destPath = path.join(outDir, cleanRoute, "index.html");
    }

    await fs.mkdir(path.dirname(destPath), { recursive: true });
    await fs.writeFile(destPath, pageHtml, "utf-8");
  }

  // eslint-disable-next-line no-console
  console.log(`Prerendered ${routes.length} static routes into public/`);
}

prerender().catch((err) => {
  // eslint-disable-next-line no-console
  console.error("Prerender failed:", err);
  process.exit(1);
});
