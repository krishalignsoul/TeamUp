import { COMPANY_INFO } from "@/content/LandingPanel/Contact/company";

export default function CompanyInfo() {
  const details = [
    { label: "Company Name", value: COMPANY_INFO.companyName },
    { label: "Contact Number", value: COMPANY_INFO.contactNumber },
    { label: "Email Address", value: COMPANY_INFO.email },
    { label: "Office Address", value: COMPANY_INFO.officeAddress },
    { label: "Working Days", value: COMPANY_INFO.workingDays },
    { label: "Working Hours", value: COMPANY_INFO.workingHours },
  ];

  return (
    <div className="liquid-glass flex flex-col justify-between rounded-[26px] p-6 sm:p-8">
      <div>
        <span className="text-xs font-semibold uppercase tracking-widest text-[#16a34a]">
          Company Information
        </span>
        <h2 className="mt-2 text-2xl font-bold text-[#0f1a14]">Get in Touch</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#4b6355]">
          Have questions about TeamUp, turf partnerships, or upcoming features? Review the
          placeholder company details below.
        </p>

        <dl className="mt-8 space-y-5">
          {details.map((item) => (
            <div key={item.label} className="border-b border-[#e3e8e4] pb-4 last:border-b-0 last:pb-0">
              <dt className="text-xs font-semibold uppercase tracking-wider text-[#6b8576]">
                {item.label}
              </dt>
              <dd className="mt-1 text-sm font-semibold text-[#0f1a14] sm:text-base">{item.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-8 rounded-[16px] border border-[#fed7aa] bg-[#fff7ed] p-4 text-xs leading-relaxed text-[#9a3412]">
        {COMPANY_INFO.notice}
      </div>
    </div>
  );
}
