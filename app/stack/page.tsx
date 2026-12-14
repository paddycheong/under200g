import type { Metadata } from "next";
import { StackPageView } from "@/components/StackPageView";

export const metadata: Metadata = {
  title: "Lean Dropshipping Sourcing Stack",
  description:
    "The exact fulfillment, validation, storefront, and automation stack built for testing lightweight Chinese micro-novelties under 200g.",
};

export default function SourcingStackPage() {
  return <StackPageView />;
}
