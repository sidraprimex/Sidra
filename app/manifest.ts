import type { MetadataRoute } from "next";
import { sidraBrandIdentity as brand } from "@/config/brandIdentity";
export default function manifest(): MetadataRoute.Manifest {
  return { name: brand.name, short_name: "Sidra", description: "Handmade and resin art marketplace", start_url: "/", display: "browser", background_color: "#F8F4F0", theme_color: "#3B1E35", icons: [
    { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
    { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
  ] };
}
