import { NoInternetBanner } from "@/components/NoInternetBanner/NoInternetBanner";
import UserDataProvider from "@/app/UserPanel/layout/UserDataProvider";
import UserShell from "@/app/UserPanel/layout/UserShell";

export default function UserPanelLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <UserDataProvider>
      <NoInternetBanner />
      <UserShell>{children}</UserShell>
    </UserDataProvider>
  );
}
