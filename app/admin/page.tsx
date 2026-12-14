import { notFound } from "next/navigation";
import { isLocalAdminEnabled } from "@/lib/admin-guard";
import { getAdminDropsOverview } from "@/lib/admin-drops";
import { isGeminiConfigured } from "@/lib/ai-sourcing";
import { AdminStudio } from "@/components/AdminStudio";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Local Sourcing Studio",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  if (!isLocalAdminEnabled()) {
    notFound();
  }

  const overview = getAdminDropsOverview();

  return (
    <AdminStudio
      initialData={{
        ...overview,
        configStatus: {
          geminiConfigured: isGeminiConfigured(),
          cjConfigured: Boolean(
            process.env.CJ_API_KEY?.trim() ||
              process.env.CJ_ACCESS_TOKEN?.trim()
          ),
          beehiivConfigured: Boolean(
            process.env.BEEHIIV_API_KEY?.trim() &&
              process.env.BEEHIIV_PUBLICATION_ID?.trim()
          ),
        },
      }}
    />
  );
}
