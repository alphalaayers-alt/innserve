import { HomePage } from "@/components/HomePage";

import { seo } from "@/components/marketing";

export const metadata=seo("/","Restaurant POS & Billing Software in India – InnServe","Manage table orders, kitchen tickets, GST billing and split payments with InnServe. Compare plans and book a restaurant POS demo.");

export default function Home() {
  return <HomePage />;
}
