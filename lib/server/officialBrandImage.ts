import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

export async function officialBrandPng(size: number): Promise<Response> {
  const source = await readFile(path.join(process.cwd(), "public", "brand", "sidra-logo.webp"));
  const png = await sharp(source).resize(size, size, { fit: "contain" }).png().toBuffer();
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=3600" } });
}
