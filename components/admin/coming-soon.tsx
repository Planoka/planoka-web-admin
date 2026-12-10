import { Card, PageHeader } from "./ui";
import { PakoSays } from "./mascot";

// Page d'attente pour les modules qui ont besoin d'une route backend dédiée
export function ComingSoon({ title, needs }: { title: string; needs: string }) {
  return (
    <>
      <PageHeader title={title} />
      <Card>
        <PakoSays className="py-6" message="Ce module arrive bientôt !" />
        <p className="text-center text-sm text-ink/60">Il lui faut côté backend : <b>{needs}</b>.</p>
      </Card>
    </>
  );
}
