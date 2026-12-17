import { NoInternetBanner } from "@/components/common/NoInternetBanner";
import Footer from "@/components/LandingPanel/layout/Footer";
import Navbar from "@/components/LandingPanel/layout/Navbar";

export default function LandingLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col text-[#0f1a14]">
      <NoInternetBanner />
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
