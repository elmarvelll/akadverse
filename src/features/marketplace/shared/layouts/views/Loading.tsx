// Marketplace pages that bring their own frame (create a business, vendor pages, the delivery dashboard): the frame, then an outline.
import { DetailPageLoading } from "@/components/skeletons";
import MarketplacePageShell from "@/features/marketplace/shared/components/MarketplacePageShell";

export default function Loading() {
  return <MarketplacePageShell width="6xl"><DetailPageLoading /></MarketplacePageShell>;
}
