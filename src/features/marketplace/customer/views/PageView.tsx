// src/features/marketplace/customer/views/PageView.tsx
//
// The student marketplace homepage — reachable at
// /student/marketplace via the "Marketplace" workspace card on
// src/features/workspace/student/views/PageView.tsx.
//
// Every section has distinct loading / empty / error states (./_components/use-load.ts): pulsing skeletons while a
// request is in flight, "no …" only after the backend returned zero rows, and an error with "Try again" otherwise.
// Popular Skills is hidden in the standalone Marketplace (./_components/marketplace-features.ts).
//
// Products and featured businesses use the existing Marketplace APIs.
// Skills entry points are disabled until a real listing flow is available.

"use client";

import { useState } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import DashboardNavbar from "@/features/workspace/shared/components/student/DashboardNavbar";
import MarketplaceNavbar from "@/features/marketplace/shared/components/MarketplaceNavbar";
import Hero from "@/features/marketplace/shared/components/Hero";
import SpotlightCard from "@/features/marketplace/shared/components/SpotlightCard";
import MarketplaceComingSoon from "@/features/marketplace/shared/components/MarketplaceComingSoon";
import MarketplaceCartDrawer from "@/features/marketplace/shared/components/MarketplaceCartDrawer";
import ProductDetailModal from "@/features/marketplace/shared/components/ProductDetailModal";
import MarketplaceFooter from "@/features/marketplace/shared/components/MarketplaceFooter";
import { ProductGrid, SpotlightList, toCardProduct } from "@/features/marketplace/shared/components/ProductGrid";
import { SKILLS_ENABLED } from "@/features/marketplace/shared/components/marketplace-features";
import { useLoad } from "@/features/marketplace/shared/components/use-load";
import { useCart } from "@/features/marketplace/shared/components/useCart";
import { useVendorCart } from "@/features/marketplace/shared/components/useVendorCart";
import api from "@/lib/http/axios";
import type { ProductSearchResult } from "@/types/search";
import type { FeaturedBusiness, FeaturedVendor } from "@/types/marketplace-browse";

function SectionHeading({ children }: { children: React.ReactNode }) {
  return <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-5">{children}</h2>;
}

export default function MarketplacePage() {
  const [cartOpen, setCartOpen] = useState(false);
  const [detailProductId, setDetailProductId] = useState<string | null>(null);
  const cart = useCart();
  const vendorCart = useVendorCart();
  const refreshCarts = () => {
    cart.refresh();
    vendorCart.refresh();
  };

  const popularProducts = useLoad("popular-products", () =>
    api.get<{ products: ProductSearchResult[] }>("/marketplace/search/products", { params: { limit: 8 } }).then((res) => res.data.products.map(toCardProduct)),
  );
  const popularVendorItems = useLoad("popular-vendor-items", () =>
    api.get<{ products: ProductSearchResult[] }>("/marketplace/vendor/popular-items", { params: { limit: 8 } }).then((res) => res.data.products.map(toCardProduct)),
  );
  const topBusinesses = useLoad("top-businesses", () => api.get<{ businesses: FeaturedBusiness[] }>("/marketplace/businesses/featured").then((res) => res.data.businesses));
  const schoolVendors = useLoad("school-vendors", () => api.get<{ vendors: FeaturedVendor[] }>("/marketplace/vendor/featured").then((res) => res.data.vendors));

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-clip">
      <DashboardNavbar />
      <div className="pt-16">
        <MarketplaceNavbar cartCount={cart.count + vendorCart.count} onCartClick={() => setCartOpen(true)} />
        <MarketplaceCartDrawer
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          business={{ items: cart.items, subtotal: cart.subtotal, onUpdateQuantity: cart.updateQuantity, onRemove: cart.removeItem, status: cart.status }}
          vendor={{ items: vendorCart.items, subtotal: vendorCart.subtotal, onUpdateQuantity: vendorCart.updateQuantity, onRemove: vendorCart.removeItem, status: vendorCart.status }}
        />
        <ProductDetailModal productId={detailProductId} onClose={() => setDetailProductId(null)} onAdded={refreshCarts} />

        <Hero />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-16 space-y-12 sm:space-y-16">
          <section>
            <SectionHeading>Popular Vendor Items</SectionHeading>
            <ProductGrid
              state={popularVendorItems}
              onRetry={popularVendorItems.retry}
              onShowDetails={setDetailProductId}
              emptyMessage="No vendor items are currently available."
              errorMessage="Couldn't load vendor items."
            />
          </section>

          <section>
            <SectionHeading>School Vendors</SectionHeading>
            <SpotlightList
              state={schoolVendors}
              onRetry={schoolVendors.retry}
              emptyMessage="No vendors are currently available."
              errorMessage="Couldn't load vendors."
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
            >
              {(vendors) =>
                vendors.map((vendor) => (
                  <Link key={vendor.id} href={`/marketplace/vendor/${vendor.id}`} className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
                    <SpotlightCard
                      image={vendor.secureUrl}
                      name={vendor.name}
                      subtitle={[vendor.vendorCategory, vendor.location].filter(Boolean).join(" · ") || "School Vendor"}
                      ordersFulfilled={vendor.itemCount}
                      countLabel="items"
                    />
                  </Link>
                ))
              }
            </SpotlightList>
          </section>

          <section>
            <SectionHeading>Popular Products</SectionHeading>
            <ProductGrid state={popularProducts} onRetry={popularProducts.retry} onShowDetails={setDetailProductId} emptyMessage="No products listed yet." />
          </section>

          {SKILLS_ENABLED && (
            <section>
              <SectionHeading>Popular Skills</SectionHeading>
              <MarketplaceComingSoon label="Skills" icon={Sparkles} />
            </section>
          )}

          <section className="grid md:grid-cols-2 gap-10">
            <div className="min-w-0">
              <SectionHeading>Top Businesses</SectionHeading>
              <SpotlightList
                state={topBusinesses}
                onRetry={topBusinesses.retry}
                emptyMessage="No businesses yet."
                errorMessage="Couldn't load businesses."
                className="space-y-3"
              >
                {(businesses) =>
                  businesses.map((business) => (
                    <SpotlightCard
                      key={business.id}
                      image={business.secureUrl}
                      name={business.name}
                      subtitle={business.industry}
                      ordersFulfilled={business.productCount}
                    />
                  ))
                }
              </SpotlightList>
            </div>
          </section>
        </div>

        <MarketplaceFooter />
      </div>
    </div>
  );
}
