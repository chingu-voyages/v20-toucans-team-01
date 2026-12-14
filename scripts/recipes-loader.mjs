import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import yaml from "yaml";
import lunr from "lunr";
import sharp from "sharp";

const FRONTMATTER_RE = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;

export function stripBom(text) {
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

export function extractPlainText(mdxBody) {
  return mdxBody
    .replace(/<\/?RecipeLayout\s*>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\s*(?:[-*+]|\d+\.)\s+/gm, "")
    .replace(/[*_`~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function pruneExcerpt(text, maxLength = 60) {
  if (text.length <= maxLength) {
    return text;
  }
  const clipped = text.slice(0, maxLength);
  const lastSpace = clipped.lastIndexOf(" ");
  const base = lastSpace > 20 ? clipped.slice(0, lastSpace) : clipped;
  return `${base.trimEnd()}…`;
}

async function findMdxFiles(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await findMdxFiles(full)));
    } else if (entry.isFile() && entry.name.endsWith(".mdx")) {
      files.push(full);
    }
  }
  return files;
}

export async function loadRecipesData(rootDir) {
  const recipesDir = path.join(rootDir, "recipes");
  const mdxFiles = await findMdxFiles(recipesDir);
  const recipes = [];
  const documents = [];
  const store = {};

  for (const filePath of mdxFiles) {
    const raw = stripBom(await fs.readFile(filePath, "utf-8"));
    const match = FRONTMATTER_RE.exec(raw);
    if (!match) {
      throw new Error(`Missing YAML frontmatter in ${filePath}`);
    }
    const frontmatter = yaml.parse(match[1]) ?? {};
    const body = match[2] ?? "";
    const { title, slug, type, difficulty, category, image } = frontmatter;

    if (!title || !slug || !type || !difficulty || !image) {
      throw new Error(`Incomplete frontmatter in ${filePath}`);
    }

    const plainText = extractPlainText(body);
    const excerpt = pruneExcerpt(plainText, 60);
    const mdxRelPath = path
      .relative(rootDir, filePath)
      .split(path.sep)
      .join("/");
    const imageAbsPath = path.resolve(path.dirname(filePath), image);
    const routePath = `/${type}/${difficulty}/${slug}`;

    recipes.push({
      title: String(title),
      slug: String(slug),
      type: String(type),
      difficulty: String(difficulty),
      category: category ? String(category) : "",
      excerpt,
      path: routePath,
      mdxRelPath,
      imageAbsPath,
    });

    documents.push({
      slug: String(slug),
      title: String(title),
      excerpt,
      type: String(type),
      difficulty: String(difficulty),
      content: plainText,
    });

    store[slug] = {
      title: String(title),
      excerpt,
      type: String(type),
      difficulty: String(difficulty),
    };
  }

  const index = lunr(function buildIndex() {
    this.ref("slug");
    this.field("title");
    this.field("excerpt");
    this.field("type");
    this.field("difficulty");
    this.field("content");
    for (const doc of documents) {
      this.add(doc);
    }
  });

  return {
    recipes,
    lunrData: {
      index: index.toJSON(),
      store,
    },
  };
}

async function fileExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function contentHash(filePath) {
  const buf = await fs.readFile(filePath);
  return crypto.createHash("sha256").update(buf).digest("hex").slice(0, 10);
}

export async function ensureOptimizedImages(rootDir, recipes) {
  const cacheDir = path.join(rootDir, ".cache", "optimized-images");
  await fs.mkdir(cacheDir, { recursive: true });

  const recipeImages = {};

  for (const recipe of recipes) {
    const hash = await contentHash(recipe.imageAbsPath);
    const prefix = `${recipe.slug}-${hash}`;
    const thumbWebpFile = `${prefix}-256.webp`;
    const thumbJpgFile = `${prefix}-256.jpg`;
    const heroWebpFile = `${prefix}-640.webp`;
    const heroJpgFile = `${prefix}-640.jpg`;

    const thumbWebpPath = path.join(cacheDir, thumbWebpFile);
    const thumbJpgPath = path.join(cacheDir, thumbJpgFile);
    const heroWebpPath = path.join(cacheDir, heroWebpFile);
    const heroJpgPath = path.join(cacheDir, heroJpgFile);

    if (!(await fileExists(thumbWebpPath))) {
      await sharp(recipe.imageAbsPath)
        .resize(256, 256, { fit: "cover" })
        .webp({ quality: 80 })
        .toFile(thumbWebpPath);
    }
    if (!(await fileExists(thumbJpgPath))) {
      await sharp(recipe.imageAbsPath)
        .resize(256, 256, { fit: "cover" })
        .jpeg({ quality: 82, mozjpeg: true })
        .toFile(thumbJpgPath);
    }
    if (!(await fileExists(heroWebpPath))) {
      await sharp(recipe.imageAbsPath)
        .resize(640, 640, { fit: "cover" })
        .webp({ quality: 82 })
        .toFile(heroWebpPath);
    }
    if (!(await fileExists(heroJpgPath))) {
      await sharp(recipe.imageAbsPath)
        .resize(640, 640, { fit: "cover" })
        .jpeg({ quality: 84, mozjpeg: true })
        .toFile(heroJpgPath);
    }

    const blurBuf = await sharp(recipe.imageAbsPath)
      .resize(16, 16, { fit: "cover" })
      .webp({ quality: 40 })
      .toBuffer();

    recipeImages[recipe.slug] = {
      thumbWebp: `/images/optimized/${thumbWebpFile}`,
      thumbFallback: `/images/optimized/${thumbJpgFile}`,
      heroWebp: `/images/optimized/${heroWebpFile}`,
      heroFallback: `/images/optimized/${heroJpgFile}`,
      blurDataURL: `data:image/webp;base64,${blurBuf.toString("base64")}`,
    };
  }

  const mealTypes = ["breakfast", "brunch", "lunch", "dinner"];
  const mealTypeImages = {};

  for (const mealType of mealTypes) {
    const srcPath = path.join(rootDir, "images", `${mealType}.png`);
    const hash = await contentHash(srcPath);
    const webpFile = `meal-${mealType}-${hash}.webp`;
    const tracedFile = `meal-${mealType}-${hash}-light.webp`;

    const webpPath = path.join(cacheDir, webpFile);
    const tracedPath = path.join(cacheDir, tracedFile);

    if (!(await fileExists(webpPath))) {
      await sharp(srcPath)
        .resize(512, 512, { fit: "cover" })
        .webp({ quality: 82 })
        .toFile(webpPath);
    }
    if (!(await fileExists(tracedPath))) {
      await sharp(srcPath)
        .resize(512, 512, { fit: "cover" })
        .grayscale()
        .linear(0.32, 175)
        .webp({ quality: 75 })
        .toFile(tracedPath);
    }

    mealTypeImages[mealType] = {
      srcWebp: `/images/optimized/${webpFile}`,
      tracedLight: `/images/optimized/${tracedFile}`,
    };
  }

  return { cacheDir, recipeImages, mealTypeImages };
}
