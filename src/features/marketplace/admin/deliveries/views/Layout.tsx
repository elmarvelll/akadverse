import DeliveryNavigation from "@/features/marketplace/admin/deliveries/components/DeliveryNavigation";

export default function DeliveryLayout({ children }: { children: React.ReactNode }) {
  return <><DeliveryNavigation />{children}</>;
}
