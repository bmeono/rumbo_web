// src/utils/imageUtils.js
import { IMAGES_URL } from "../services/api";

export function getImageUrl(path) {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  return `${IMAGES_URL}${path}`;
}
