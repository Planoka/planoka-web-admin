"use client";
import { usePlans } from "@/hooks/use-api";
import { Card, DataState, PageHeader } from "@/components/admin/ui";

// Galerie des images des plans (lecture seule)
export default function MediasPage() {
  const { data, error, isLoading } = usePlans(1);
  const images = (data?.data ?? []).flatMap((p) => (p.images ?? []).map((src) => ({ src, titre: p.titre })));
  return (
    <>
      <PageHeader title="Médias" subtitle="Images récemment publiées sur les plans" />
      <Card>
        <DataState isLoading={isLoading} error={error} isEmpty={!images.length}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {images.map((m, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={i} src={m.src} alt={m.titre} className="aspect-square w-full rounded-xl object-cover" />
            ))}
          </div>
        </DataState>
      </Card>
    </>
  );
}
