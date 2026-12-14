import fs from "node:fs/promises";
import path from "node:path";
import {
  stripBom,
  loadRecipesData,
  ensureOptimizedImages,
} from "../scripts/recipes-loader.mjs";

const VIRTUAL_DATA_ID = "virtual:recipes-data";
const RESOLVED_DATA_ID = `\0${VIRTUAL_DATA_ID}`;

const VIRTUAL_COMPONENTS_ID = "virtual:recipe-components";
const RESOLVED_COMPONENTS_ID = `\0${VIRTUAL_COMPONENTS_ID}`;

const MIME_TYPES = {
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
};

export function stripMdxBomPlugin() {
  return {
    name: "strip-mdx-bom",
    enforce: "pre",
    async load(id) {
      const cleanId = id.split("?")[0];
      if (!cleanId.endsWith(".mdx")) {
        return null;
      }
      const raw = await fs.readFile(cleanId, "utf-8");
      return stripBom(raw);
    },
  };
}

export function recipesDataPlugin() {
  let rootDir = process.cwd();
  let isSsrBuild = false;
  let cachedState = null;

  async function ensureState() {
    if (cachedState) {
      return cachedState;
    }
    const { recipes, lunrData } = await loadRecipesData(rootDir);
    const { cacheDir, recipeImages, mealTypeImages } =
      await ensureOptimizedImages(rootDir, recipes);
    const publicRecipes = recipes.map((r) => ({
      title: r.title,
      slug: r.slug,
      type: r.type,
      difficulty: r.difficulty,
      category: r.category,
      excerpt: r.excerpt,
      path: r.path,
      mdxRelPath: r.mdxRelPath,
      image: recipeImages[r.slug],
    }));
    cachedState = {
      recipes: publicRecipes,
      mealTypeImages,
      lunrData,
      cacheDir,
    };
    return cachedState;
  }

  return {
    name: "toucan-recipes-data",
    configResolved(config) {
      rootDir = config.root;
      isSsrBuild = Boolean(config.build?.ssr);
    },
    async buildStart() {
      await ensureState();
    },
    resolveId(id) {
      if (id === VIRTUAL_DATA_ID) {
        return RESOLVED_DATA_ID;
      }
      if (id === VIRTUAL_COMPONENTS_ID) {
        return RESOLVED_COMPONENTS_ID;
      }
      return null;
    },
    async load(id) {
      if (id === RESOLVED_DATA_ID) {
        const { recipes, mealTypeImages, lunrData } = await ensureState();
        const clientRecipes = recipes.map((r) => {
          const copy = { ...r };
          delete copy.mdxRelPath;
          return copy;
        });
        return [
          `export const recipes = ${JSON.stringify(clientRecipes)};`,
          `export const mealTypeImages = ${JSON.stringify(mealTypeImages)};`,
          `export const lunrData = ${JSON.stringify(lunrData)};`,
        ].join("\n");
      }

      if (id === RESOLVED_COMPONENTS_ID) {
        const { recipes } = await ensureState();
        const imports = [];
        const entries = [];
        recipes.forEach((recipe, idx) => {
          const ident = `Recipe_${idx}`;
          imports.push(`import ${ident} from "/${recipe.mdxRelPath}";`);
          entries.push(`  ${JSON.stringify(recipe.slug)}: ${ident},`);
        });
        return [
          ...imports,
          "export const recipeComponents = {",
          ...entries,
          "};",
        ].join("\n");
      }

      return null;
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith("/images/optimized/")) {
          next();
          return;
        }
        try {
          const { cacheDir } = await ensureState();
          const relName = path.basename(req.url.split("?")[0]);
          const targetPath = path.join(cacheDir, relName);
          const data = await fs.readFile(targetPath);
          const ext = path.extname(relName).toLowerCase();
          res.setHeader(
            "Content-Type",
            MIME_TYPES[ext] || "application/octet-stream",
          );
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
          res.end(data);
        } catch {
          next();
        }
      });
    },
    async writeBundle(options) {
      if (isSsrBuild) {
        return;
      }
      const { cacheDir } = await ensureState();
      const outDir = options.dir || path.join(rootDir, "public");
      const destDir = path.join(outDir, "images", "optimized");
      await fs.mkdir(destDir, { recursive: true });
      const files = await fs.readdir(cacheDir);
      await Promise.all(
        files.map((file) =>
          fs.copyFile(path.join(cacheDir, file), path.join(destDir, file)),
        ),
      );
    },
  };
}
