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

export const companyLabels = {
  name: "Company Name",
  phone: "Contact Number",
  email: "Email Address",
  address: "Office Address",
  days: "Working Days",
  hours: "Working Hours",
  eyebrow: "Company Information",
  title: "Get in Touch",
  description: "Have questions about TeamUp, turf partnerships, or upcoming features? Review the placeholder company details below.",
} as const;

export const contactPage = {
  title: "Contact Us",
  description: "Reach out with questions or feedback about TeamUp.",
} as const;

export const pageMetadata = {
  title: "Contact Us — TeamUp",
  description: "Contact TeamUp or test the demonstration contact form.",
} as const;
