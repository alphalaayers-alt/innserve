import { notFound } from "next/navigation";
import Dashboard from "../Dashboard";
import { pages } from "../routes";

export const dynamicParams = false;
export function generateStaticParams() {
  return pages.slice(1).map(name => ({ module: name.toLowerCase() }));
}

export default async function ModulePage({ params }: { params: Promise<{ module: string }> }) {
  const slug = (await params).module;
  const page = pages.find(name => name.toLowerCase() === slug);
  if (!page) notFound();
  return <Dashboard page={page} />;
}
