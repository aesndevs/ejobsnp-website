import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";

/** The public website: header, page content and footer */
export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <div
        aria-hidden="true"
        className="scroll-progress fixed inset-x-0 top-0 z-[60] h-[3px] bg-linear-to-r from-sky via-brand to-accent"
      />
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
