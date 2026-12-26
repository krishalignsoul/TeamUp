import CrmDataProvider from "@/app/crm/layout/CrmDataProvider";

export default function CrmLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <CrmDataProvider>{children}</CrmDataProvider>;
}
