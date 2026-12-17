"use client";
import { usePlans } from "@/hooks/use-api";
import { Card, DataState, PageHeader } from "@/components/admin/ui";
import { getCloudinaryImageUrl, getCloudinaryVideoPoster, getCloudinaryVideoUrl } from "@/lib/utils";

// Galerie des médias des plans (lecture seule)
export default function MediasPage() {
  const { data, error, isLoading } = usePlans(1);
  const mediaItems = (data?.data ?? []).flatMap((p) => {
    if (p.media && p.media.length > 0) {
      return p.media.map((m) => ({
        type: m.type,
        src: m.type === "VIDEO"
          ? (getCloudinaryImageUrl(m.posterUrl, 480) || getCloudinaryVideoPoster(m.url) || m.url)
          : (getCloudinaryImageUrl(m.url, 480) || m.url),
        videoUrl: m.type === "VIDEO" ? (getCloudinaryVideoUrl(m.url) || m.url) : null,
        titre: p.titre,
      }));
    }
    const photos: Array<{
      type: "PHOTO" | "VIDEO";
      src: string;
      videoUrl: string | null;
      titre: string;
    }> = (p.images ?? []).map((src) => ({
      type: "PHOTO",
      src: getCloudinaryImageUrl(src, 480) || src,
      videoUrl: null,
      titre: p.titre,
    }));
    if (p.videoUrl) {
      const optimizedVideo = getCloudinaryVideoUrl(p.videoUrl) || p.videoUrl;
      photos.push({
        type: "VIDEO",
        src: getCloudinaryVideoPoster(p.videoUrl) || optimizedVideo,
        videoUrl: optimizedVideo,
        titre: p.titre,
      });
    }
    return photos;
  });

  return (
    <>
      <PageHeader title="Médias" subtitle="Images et vidéos récemment publiées sur les plans" />
      <Card>
        <DataState isLoading={isLoading} error={error} isEmpty={!mediaItems.length}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {mediaItems.map((m, i) =>
              m.videoUrl ? (
                <video
                  key={`${m.videoUrl}-${i}`}
                  src={m.videoUrl}
                  poster={m.src !== m.videoUrl ? m.src : undefined}
                  controls
                  preload="metadata"
                  className="aspect-square w-full rounded-xl bg-black object-cover"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={`${m.src}-${i}`}
                  src={m.src}
                  alt={m.titre}
                  className="aspect-square w-full rounded-xl object-cover"
                />
              )
            )}
          </div>
        </DataState>
      </Card>
    </>
  );
}
