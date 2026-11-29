import Link from "next/link";
import TrackerForm from "@/components/TrackerForm";

export default async function FormPage({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  const { type } = await params;

  return (
    <main className="page-shell">
      <header className="topbar">
        <Link href="/" className="brand">SWASTHARA<span>.</span></Link>
        <Link href="/" className="back-link">← Dashboard</Link>
      </header>

      <TrackerForm type={type} />
    </main>
  );
}
