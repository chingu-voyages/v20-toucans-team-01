import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import lunr from "lunr";
import { loadRecipesData } from "../scripts/recipes-loader.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

test("loads all 59 MDX recipes with valid frontmatter and images", async () => {
  const { recipes } = await loadRecipesData(rootDir);
  assert.equal(recipes.length, 59);

  const slugs = new Set();
  for (const recipe of recipes) {
    assert.ok(recipe.title, `missing title for ${recipe.mdxRelPath}`);
    assert.ok(recipe.slug, `missing slug for ${recipe.mdxRelPath}`);
    assert.ok(!slugs.has(recipe.slug), `duplicate slug: ${recipe.slug}`);
    slugs.add(recipe.slug);
    assert.ok(recipe.excerpt.length > 0, `empty excerpt for ${recipe.slug}`);
    await fs.access(recipe.imageAbsPath);
  }

  const featured = recipes.find((r) => r.title.toLowerCase() === "pancakes");
  assert.ok(featured, "featured Pancakes recipe must exist");
  assert.equal(featured.path, "/breakfast/easy/pancakes");
});

test("builds a working Lunr search index across titles, types, and content", async () => {
  const { lunrData } = await loadRecipesData(rootDir);
  const index = lunr.Index.load(lunrData.index);

  const misoMatches = index.query((q) => {
    q.term("miso", {
      wildcard: lunr.Query.wildcard.LEADING | lunr.Query.wildcard.TRAILING,
    });
  });
  assert.ok(
    misoMatches.some((m) => m.ref === "miso-soup"),
    "searching 'miso' should match miso-soup",
  );

  const pancakesMatches = index.query((q) => {
    q.term("pancakes", { editDistance: 1 });
  });
  assert.ok(
    pancakesMatches.some((m) => m.ref === "pancakes"),
    "searching 'pancakes' should match pancakes",
  );
});
