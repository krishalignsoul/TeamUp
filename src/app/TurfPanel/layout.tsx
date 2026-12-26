import { NoInternetBanner } from "@/components/NoInternetBanner/NoInternetBanner";
import TurfDataProvider from "@/app/TurfPanel/layout/TurfDataProvider";
import TurfShell from "@/app/TurfPanel/layout/TurfShell";

export default function TurfPanelLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <TurfDataProvider>
      <NoInternetBanner />
      <TurfShell>{children}</TurfShell>
    </TurfDataProvider>
  );
}
