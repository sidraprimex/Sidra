import { sidraAdminDb } from "@/lib/server/firebaseAdmin";
import { normalizeSellerCommerceSettings } from "@/services/businessConfigurationService";
import type { SellerCommerceSettings } from "@/types/seller-subscription";

export async function getPublicSellerPricing() {
  try {
    const snapshot = await sidraAdminDb().collection("settings").doc("sellerCommerce").get();
    return { settings: normalizeSellerCommerceSettings(snapshot.data() as Partial<SellerCommerceSettings> | undefined), usingDefaults: !snapshot.exists };
  } catch {
    return { settings: normalizeSellerCommerceSettings(), usingDefaults: true };
  }
}
