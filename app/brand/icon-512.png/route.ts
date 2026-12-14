import { officialBrandPng } from "@/lib/server/officialBrandImage";
export const dynamic = "force-static";
export async function GET() { return officialBrandPng(512); }
