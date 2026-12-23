import type { CompanyInfoData } from "@/content/LandingPanel/landing.types";

export const COMPANY_INFO: CompanyInfoData = {
  companyName: "TeamUp (Project Showcase)",
  contactNumber: process.env.NEXT_PUBLIC_CONTACT_NUMBER || "[Placeholder: +91 00000 00000]",
  email: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "contact@example.com (Placeholder)",
  officeAddress: "[Placeholder: Street Address, City, State, PIN Code]",
  workingDays: "Monday – Saturday (Placeholder)",
  workingHours: "9:00 AM – 6:00 PM IST (Placeholder)",
  notice:
    "Company contact details shown here are editable placeholders for demonstration until official details are configured.",
};
