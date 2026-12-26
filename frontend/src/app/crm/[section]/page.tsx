import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CrmShell from "@/app/crm/layout/CrmShell";
import { EmptyState } from "@/components/PanelUI/PanelUI";
import { crmNavigationConfig, crmSecondaryNavigation } from "@/config/crm/navigation.config";
import { crmSiteConfig } from "@/config/crm/site.config";
import { CRM_ROUTES } from "@/constants/routes";
import { crmLayoutContent } from "@/content/crm/layout";

/** Menu pages that are not built yet. Give a page its own folder and it takes over from this one. */
const SECTIONS = [...crmNavigationConfig, ...crmSecondaryNavigation].filter((item) => item.href !== CRM_ROUTES.dashboard);

interface CrmSectionPageProps {
  params: Promise<{ section: string }>;
}

async function getSection({ params }: CrmSectionPageProps) {
  const { section } = await params;
  const page = SECTIONS.find((item) => item.href === `${CRM_ROUTES.root}/${section}`);
  if (!page) notFound();
  return page;
}

export function generateStaticParams() {
  return SECTIONS.map((item) => ({ section: item.href.slice(CRM_ROUTES.root.length + 1) }));
}

export async function generateMetadata(props: CrmSectionPageProps): Promise<Metadata> {
  const { label } = await getSection(props);
  return { title: `${label} — ${crmSiteConfig.title}` };
}

export default async function CrmSectionPage(props: CrmSectionPageProps) {
  const { label } = await getSection(props);

  return (
    <CrmShell title={label}>
      <EmptyState title={crmLayoutContent.emptyTitle} text={crmLayoutContent.emptyText} />
    </CrmShell>
  );
}
