import type { Metadata } from "next";
import { LegalPage } from "@/components/sections/legal/LegalPage";
import { termsConditions } from "@/content/legal/terms";

export const metadata: Metadata = {
  title: termsConditions.title,
  description: termsConditions.summary,
};

export default function TermsPage() {
  return <LegalPage doc={termsConditions} />;
}
