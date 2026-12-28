import { notFound, redirect } from "next/navigation";
import { getDropById } from "@/lib/drops";

export const revalidate = 3600;

interface ShortIdPageProps {
  params: Promise<{ dropId: string }>;
}

/**
 * Supports social-bio numeric short links like `/014` or `/14`
 * redirecting straight to `/drops/mechanical-keycap-fidget-keychain`.
 * Any non-numeric path cleanly triggers Next.js 404.
 */
export default async function DropShortIdRedirectPage({
  params,
}: ShortIdPageProps) {
  const { dropId } = await params;

  if (!/^\d{1,4}$/.test(dropId)) {
    notFound();
  }

  const drop = getDropById(dropId);
  if (!drop) {
    notFound();
  }

  redirect(`/drops/${drop.slug}/`);
}
