// The installed Sharp ESM build does not resolve its bundled declarations.
// Describe only the image pipeline used by officialBrandImage.ts.
declare module "sharp" {
  interface BrandImagePipeline {
    resize(width: number, height: number, options: { fit: "contain" }): BrandImagePipeline;
    png(): BrandImagePipeline;
    toBuffer(): Promise<Buffer>;
  }
  export default function sharp(input: Buffer): BrandImagePipeline;
}
