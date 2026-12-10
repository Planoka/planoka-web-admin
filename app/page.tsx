import { redirect } from "next/navigation";

// La racine envoie vers le dashboard
export default function Home() { redirect("/dashboard"); }
