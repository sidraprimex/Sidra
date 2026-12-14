import { officialBrandPng } from "@/lib/server/officialBrandImage";
export const size = { width: 48, height: 48 };
export const contentType = "image/png";
export const dynamic = "force-static";
export default function Icon() { return officialBrandPng(48); }
