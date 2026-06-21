import type { Metadata } from "next";
import { requireActiveChannel, getThumbnailTests } from "@/lib/supabase/queries";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { ThumbnailModule } from "@/components/features/ThumbnailModule";

export const metadata: Metadata = { title: "Thumbnails" };

export default async function ThumbnailsPage() {
  const { channel } = await requireActiveChannel();
  const tests = await getThumbnailTests(channel.id);

  return (
    <div>
      <PageHeader
        eyebrow="Feature 06 · Thumbnail A/B Lab"
        title="Thumbnail A/B lab"
        description="Upload two variants and a panel of five audience personas votes between them — CTR estimates and improvement notes, before you publish."
      />
      <ThumbnailModule channelId={channel.id} initial={tests} />
    </div>
  );
}
