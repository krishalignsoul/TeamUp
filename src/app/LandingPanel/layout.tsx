import { NoInternetBanner } from "@/components/NoInternetBanner/NoInternetBanner";
import Footer from "@/app/LandingPanel/layout/Footer";
import Header from "@/app/LandingPanel/layout/Header";

export default function LandingLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip text-[#0f1a14]">
      <NoInternetBanner />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
