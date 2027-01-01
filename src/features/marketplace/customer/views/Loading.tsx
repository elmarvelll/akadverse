// The storefront: a heading and product cards.
import { HeaderBones } from "@/components/skeletons";
import { ProductGridSkeleton } from "@/features/marketplace/shared/components/ProductGrid";
import MarketplacePageShell from "@/features/marketplace/shared/components/MarketplacePageShell";

export default function Loading() {
  return <MarketplacePageShell width="6xl" back={null}><div className="space-y-8"><HeaderBones /><ProductGridSkeleton count={8} /></div></MarketplacePageShell>;
}
