import { NoInternetBanner } from "@/components/common";
import { Footer, Navbar } from "@/components/LandingPanel/layout";

export default function LandingLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip text-[#0f1a14]">
      <NoInternetBanner />
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
