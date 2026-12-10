import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const MEDIA_ROOT = process.env.MEDIA_STORAGE_PATH
  ? path.resolve(process.env.MEDIA_STORAGE_PATH)
  : path.resolve(__dirname, "../../../media");

export interface ProcessedImagePaths {
  original: string;
  medium: string;
  thumb: string;
}

export const processImage = async (
  fileBuffer: Buffer,
): Promise<ProcessedImagePaths> => {
  const filename = crypto.randomUUID();
  const filenameWithExt = `${filename}.webp`;

  const originalPath = path.join(MEDIA_ROOT, "original", filenameWithExt);
  const mediumPath = path.join(MEDIA_ROOT, "medium", filenameWithExt);
  const thumbPath = path.join(MEDIA_ROOT, "thumb", filenameWithExt);

  await fs.mkdir(path.dirname(originalPath), { recursive: true });
  await fs.mkdir(path.dirname(mediumPath), { recursive: true });
  await fs.mkdir(path.dirname(thumbPath), { recursive: true });

  const image = sharp(fileBuffer).rotate();

  await Promise.all([
    image.webp({ quality: 80 }).toFile(originalPath),
    image
      .clone()
      .resize(800, null, { withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(mediumPath),
    image
      .clone()
      .resize(300, null, { withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(thumbPath),
  ]);

  return {
    original: `/dcart/media/original/${filenameWithExt}`,
    medium: `/dcart/media/medium/${filenameWithExt}`,
    thumb: `/dcart/media/thumb/${filenameWithExt}`,
  };
};

/**
 * Vérifie si une URL est une image locale (stockée sur le serveur)
 */
export const isLocalImageUrl = (url: unknown): url is string => {
  if (!url || typeof url !== "string") {
    return false;
  }

  if (
    url.startsWith("/dcart/media/original/") ||
    url.startsWith("/media/original/")
  ) {
    return true;
  }

  if (
    url.includes("/dcart/media/original/") ||
    url.includes("/media/original/")
  ) {
    return true;
  }

  return false;
};

// Un fichier déjà absent n'est pas une erreur : la suppression vise
// justement à ce qu'il n'existe plus.
const logUnlinkError = (
  variant: string,
  filename: string,
  err: NodeJS.ErrnoException,
): void => {
  if (err.code === "ENOENT") {
    return;
  }
  console.error(`Erreur suppression ${variant} ${filename}:`, err);
};

export const deleteImage = async (filename: string): Promise<void> => {
  let cleanFilename: string;
  if (filename.includes("/dcart/media/original/")) {
    cleanFilename = path.basename(
      filename.split("/dcart/media/original/")[1] ?? filename,
    );
  } else if (filename.includes("/media/original/")) {
    cleanFilename = path.basename(
      filename.split("/media/original/")[1] ?? filename,
    );
  } else {
    cleanFilename = path.basename(filename);
  }

  const originalPath = path.join(MEDIA_ROOT, "original", cleanFilename);
  const mediumPath = path.join(MEDIA_ROOT, "medium", cleanFilename);
  const thumbPath = path.join(MEDIA_ROOT, "thumb", cleanFilename);

  try {
    await Promise.all([
      fs
        .unlink(originalPath)
        .catch((err) => logUnlinkError("original", cleanFilename, err)),
      fs
        .unlink(mediumPath)
        .catch((err) => logUnlinkError("medium", cleanFilename, err)),
      fs
        .unlink(thumbPath)
        .catch((err) => logUnlinkError("thumb", cleanFilename, err)),
    ]);
  } catch (error) {
    console.error(
      `Erreur générale lors de la suppression de ${cleanFilename}:`,
      error,
    );
    throw error;
  }
};
