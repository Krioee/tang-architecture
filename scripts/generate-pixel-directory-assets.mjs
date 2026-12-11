import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const API_BASE = "https://api.pixellab.ai/v2";
const MIN_REMAINING_GENERATIONS = 15;
const MAX_GENERATION_CALLS = 10;
const IMAGE_SIZE = { width: 96, height: 64 };
const STYLE_STRENGTH = 25;

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputDir = path.join(rootDir, "src/assets/navigation/pixel-directory-side");
const manifestPath = path.join(outputDir, "manifest.json");

const sharedDescription = [
  "strict orthographic front elevation for a horizontal 2D pixel platform game",
  "Tang dynasty Chinese architecture",
  "flat readable silhouette with chunky deliberate pixels",
  "warm ochre, brick red, dark ink brown, muted jade green and rice-paper cream palette",
  "the complete structure sits on one horizontal ground line",
  "transparent background",
  "no isometric view, no top-down view, no three-quarter view, no perspective depth",
  "no visible side walls, no realistic 3D rendering, no people, no text, no letters, no signage",
].join(", ");

const negativeDescription = [
  "isometric",
  "top-down",
  "three-quarter view",
  "perspective",
  "visible side wall",
  "3D render",
  "photorealistic",
  "background scenery",
  "person",
  "text",
  "logo",
  "cropped building",
].join(", ");

const landmarks = [
  {
    id: "home-gate",
    filename: "home-gate-side.png",
    model: "pixen",
    seed: 62601,
    maxAttempts: 3,
    description:
      "a frontal Tang dynasty city ward gate, symmetrical red timber posts, one open central passage and a simplified tiled hip roof",
  },
  {
    id: "changle-house",
    filename: "changle-house-side.png",
    model: "bitforge",
    seed: 62602,
    maxAttempts: 2,
    description:
      "a humble low single-story commoner's cottage, thick straw thatched roof, unpainted timber frame, plain rammed-earth wall and a short bamboo fence, no palace columns and no upper floor",
  },
  {
    id: "imperial-office",
    filename: "imperial-office-side.png",
    model: "bitforge",
    seed: 62603,
    maxAttempts: 2,
    description:
      "a dignified symmetrical Tang government hall seen directly from the front, broad tiled roof, red columns, cream wall panels and a shallow stone stair",
  },
  {
    id: "xinchang-mansion",
    filename: "xinchang-mansion-side.png",
    model: "bitforge",
    seed: 62604,
    maxAttempts: 2,
    description:
      "an elegant Tang noble residence frontage, ornate central gatehouse, enclosed cream walls and layered roof silhouette compressed into one flat elevation",
  },
  {
    id: "lidao-garden",
    filename: "lidao-garden-side.png",
    model: "bitforge",
    seed: 62605,
    maxAttempts: 2,
    description:
      "a horizontal Tang scholar garden frontage, small open pavilion beside a moon gate, one pine tree and scholar rock, all arranged on one flat ground line",
  },
];

class QuotaStopError extends Error {}

async function fileExists(filePath) {
  try {
    await stat(filePath);
    return true;
  } catch {
    return false;
  }
}

async function apiRequest(apiKey, pathname, options = {}, retryCount = 0) {
  const response = await fetch(`${API_BASE}${pathname}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if ([429, 529].includes(response.status) && retryCount < 3) {
    await new Promise((resolve) => setTimeout(resolve, 10_000));
    return apiRequest(apiKey, pathname, options, retryCount + 1);
  }

  if (response.status === 402) {
    throw new QuotaStopError("PixelLab reports insufficient subscription generations.");
  }

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`PixelLab ${response.status}: ${message.slice(0, 300)}`);
  }

  return response.json();
}

async function getFreeBalance(apiKey, { requireSpendable = false } = {}) {
  const balance = await apiRequest(apiKey, "/balance", { method: "GET" });
  const { subscription } = balance;

  if (
    !subscription ||
    !["active", "trial"].includes(subscription.status) ||
    typeof subscription.generations !== "number"
  ) {
    throw new QuotaStopError(
      "No active subscription-generation balance is available; paid credits will not be used.",
    );
  }

  if (requireSpendable && subscription.generations < MIN_REMAINING_GENERATIONS + 1) {
    throw new QuotaStopError(
      `Generation stopped with ${subscription.generations} subscription generations remaining.`,
    );
  }

  return subscription.generations;
}

function decodeBase64Image(image) {
  if (!image || image.type !== "base64" || typeof image.base64 !== "string") {
    throw new Error("PixelLab did not return a Base64 PNG image.");
  }

  const encoded = image.base64.includes(",") ? image.base64.split(",", 2)[1] : image.base64;
  return Buffer.from(encoded, "base64");
}

function toBase64Image(buffer) {
  return {
    type: "base64",
    base64: buffer.toString("base64"),
    format: "png",
  };
}

async function createPaletteImage() {
  const colors = [
    [56, 42, 35, 255],
    [123, 52, 42, 255],
    [188, 128, 62, 255],
    [68, 91, 70, 255],
    [239, 220, 170, 255],
  ];
  const width = 20;
  const height = 4;
  const pixels = Buffer.alloc(width * height * 4);

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const color = colors[Math.floor(x / 4)];
      const offset = (y * width + x) * 4;
      pixels.set(color, offset);
    }
  }

  const buffer = await sharp(pixels, { raw: { width, height, channels: 4 } })
    .png()
    .toBuffer();
  return toBase64Image(buffer);
}

async function validatePng(buffer) {
  const source = sharp(buffer);
  const metadata = await source.metadata();

  if (
    metadata.format !== "png" ||
    metadata.width !== IMAGE_SIZE.width ||
    metadata.height !== IMAGE_SIZE.height ||
    !metadata.hasAlpha
  ) {
    throw new Error("Generated asset must be a 96×64 transparent PNG.");
  }

  const { data, info } = await source.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let minX = info.width;
  let minY = info.height;
  let maxX = -1;
  let maxY = -1;
  let opaquePixels = 0;
  let transparentPixels = 0;

  for (let y = 0; y < info.height; y += 1) {
    for (let x = 0; x < info.width; x += 1) {
      const alpha = data[(y * info.width + x) * info.channels + 3];
      if (alpha < 243) transparentPixels += 1;
      if (alpha <= 12) continue;
      opaquePixels += 1;
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    }
  }

  const area = info.width * info.height;
  if (opaquePixels < area * 0.04) {
    throw new Error("Generated asset foreground is empty or too small.");
  }
  if (transparentPixels < area * 0.12) {
    throw new Error("Generated asset does not contain a usable transparent background.");
  }
  if (minX <= 0 || minY <= 0 || maxX >= info.width - 1 || maxY >= info.height - 1) {
    throw new Error("Generated asset touches the canvas edge and appears clipped.");
  }

  return {
    foregroundBounds: { minX, minY, maxX, maxY },
    foregroundCoverage: Number((opaquePixels / area).toFixed(4)),
  };
}

async function readManifest() {
  if (!(await fileExists(manifestPath))) {
    return {
      generatedAt: null,
      imageSize: IMAGE_SIZE,
      reserveGenerations: MIN_REMAINING_GENERATIONS,
      generationCalls: 0,
      landmarks: {},
      history: [],
    };
  }

  return JSON.parse(await readFile(manifestPath, "utf8"));
}

async function writeManifest(manifest) {
  await mkdir(outputDir, { recursive: true });
  await writeFile(
    manifestPath,
    `${JSON.stringify({ ...manifest, generatedAt: new Date().toISOString() }, null, 2)}\n`,
  );
}

function parseListArgument(prefix) {
  return new Set(
    process.argv
      .filter((argument) => argument.startsWith(prefix))
      .flatMap((argument) => argument.slice(prefix.length).split(","))
      .filter(Boolean),
  );
}

async function validateExistingAssets(manifest) {
  let failures = 0;
  for (const landmark of landmarks) {
    const asset = manifest.landmarks[landmark.id];
    if (!asset) {
      console.log(`Missing ${landmark.id}; the UI fallback will be used.`);
      continue;
    }

    const targetPath = path.join(outputDir, asset.filename);
    try {
      const validation = await validatePng(await readFile(targetPath));
      console.log(`Validated ${landmark.id}: ${JSON.stringify(validation.foregroundBounds)}.`);
    } catch (error) {
      failures += 1;
      console.warn(`${landmark.id} validation failed: ${error.message}`);
    }
  }

  if (failures > 0) process.exitCode = 1;
}

async function generateImage(apiKey, landmark, model, seed, styleImage, colorImage) {
  const description = `${sharedDescription}, ${landmark.description}`;

  if (model === "pixen") {
    const response = await apiRequest(apiKey, "/create-image-pixen", {
      method: "POST",
      body: JSON.stringify({
        description,
        image_size: IMAGE_SIZE,
        outline: "single color outline",
        detail: "low detail",
        view: "side",
        no_background: true,
        background_removal_task: "remove_complex_background",
        seed,
        enhance_prompt: false,
      }),
    });
    return { response, description };
  }

  const response = await apiRequest(apiKey, "/create-image-bitforge", {
    method: "POST",
    body: JSON.stringify({
      description,
      negative_description: negativeDescription,
      image_size: IMAGE_SIZE,
      text_guidance_scale: 10,
      style_strength: STYLE_STRENGTH,
      outline: "single color outline",
      shading: "flat shading",
      detail: "low detail",
      view: "side",
      isometric: false,
      oblique_projection: false,
      no_background: true,
      coverage_percentage: 80,
      style_image: styleImage,
      color_image: colorImage,
      seed,
    }),
  });
  return { response, description };
}

async function main() {
  const manifest = await readManifest();

  if (process.argv.includes("--validate-only")) {
    await validateExistingAssets(manifest);
    return;
  }

  const apiKey = process.env.PIXELLAB_API_KEY;
  if (!apiKey) {
    throw new Error("Set PIXELLAB_API_KEY before running this script.");
  }

  const onlyIds = parseListArgument("--only=");
  const forceIds = parseListArgument("--force=");
  const remainingOnly = process.argv.includes("--remaining");
  const safePixen = process.argv.includes("--safe-pixen");
  const selected = landmarks.filter((landmark, index) => {
    if (onlyIds.size > 0) return onlyIds.has(landmark.id);
    if (remainingOnly) return index > 0;
    return true;
  });

  const initialBalance = await getFreeBalance(apiKey);
  console.log(
    `PixelLab subscription generations: ${initialBalance}; reserve ${MIN_REMAINING_GENERATIONS}.`,
  );

  const baselinePath = path.join(outputDir, landmarks[0].filename);
  let styleImage = (await fileExists(baselinePath))
    ? toBase64Image(await readFile(baselinePath))
    : null;
  const colorImage = await createPaletteImage();

  for (const landmark of selected) {
    const targetPath = path.join(outputDir, landmark.filename);
    const prior = manifest.landmarks[landmark.id];
    const forceGeneration = forceIds.has(landmark.id);
    const model = safePixen ? "pixen" : landmark.model;

    if (!forceGeneration && prior && (await fileExists(targetPath))) {
      console.log(`Skipping ${landmark.id}; accepted asset already exists.`);
      if (landmark.id === "home-gate") styleImage = toBase64Image(await readFile(targetPath));
      continue;
    }

    if (model === "bitforge" && !styleImage) {
      throw new Error("Generate and inspect home-gate before generating the remaining landmarks.");
    }

    const priorAttempts = manifest.history.filter((entry) => entry.id === landmark.id).length;
    let generated = false;
    const maxAttempts = safePixen ? 1 : landmark.maxAttempts;
    for (let localAttempt = 0; localAttempt < maxAttempts && !generated; localAttempt += 1) {
      if (manifest.generationCalls >= MAX_GENERATION_CALLS) {
        throw new QuotaStopError(
          `Generation stopped after ${manifest.generationCalls} total calls; the cap is ${MAX_GENERATION_CALLS}.`,
        );
      }

      const balanceBefore = await getFreeBalance(apiKey, { requireSpendable: true });
      const attempt = priorAttempts + localAttempt + 1;
      const seed = landmark.seed + (attempt - 1) * 100;
      console.log(
        `Generating ${landmark.id}, attempt ${attempt}; ${balanceBefore} subscription generations remain.`,
      );

      let historyEntry;
      try {
        const { response, description } = await generateImage(
          apiKey,
          landmark,
          model,
          seed,
          styleImage,
          colorImage,
        );
        manifest.generationCalls += 1;
        const buffer = decodeBase64Image(response.image);
        const validation = await validatePng(buffer);
        const balanceAfter = await getFreeBalance(apiKey);

        await mkdir(outputDir, { recursive: true });
        await writeFile(targetPath, buffer);
        historyEntry = {
          id: landmark.id,
          model,
          seed,
          accepted: true,
          balanceBefore,
          balanceAfter,
          validation,
        };
        manifest.landmarks[landmark.id] = {
          filename: landmark.filename,
          model,
          description,
          negativeDescription: model === "bitforge" ? negativeDescription : null,
          imageSize: IMAGE_SIZE,
          seed,
          styleStrength: model === "bitforge" ? STYLE_STRENGTH : 0,
          balanceBefore,
          balanceAfter,
          usage: response.usage ?? null,
          validation,
        };
        manifest.history.push(historyEntry);
        await writeManifest(manifest);
        generated = true;

        if (landmark.id === "home-gate") styleImage = toBase64Image(buffer);
        console.log(`Saved ${landmark.filename}; ${balanceAfter} generations remain.`);
      } catch (error) {
        if (error instanceof QuotaStopError) throw error;
        const balanceAfter = await getFreeBalance(apiKey);
        historyEntry = {
          id: landmark.id,
          model,
          seed,
          accepted: false,
          balanceBefore,
          balanceAfter,
          error: error.message,
        };
        manifest.history.push(historyEntry);
        await writeManifest(manifest);
        console.warn(`${landmark.id} attempt ${attempt} rejected: ${error.message}`);
      }
    }

    if (!generated) {
      console.warn(`${landmark.id} has no accepted asset; the 2D code fallback will be used.`);
      if (landmark.id === "home-gate") break;
    }
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = error instanceof QuotaStopError ? 2 : 1;
});
