import type { Metadata } from "next";
import { LegalPage } from "@/components/sections/legal/LegalPage";
import { privacyPolicy } from "@/content/legal/privacy";

export const metadata: Metadata = {
  title: privacyPolicy.title,
  description: privacyPolicy.summary,
};

export default function PrivacyPolicyPage() {
  return <LegalPage doc={privacyPolicy} />;
}
