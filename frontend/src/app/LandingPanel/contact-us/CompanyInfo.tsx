import { COMPANY_INFO, companyLabels } from "@/content/LandingPanel/Contact/company";

export default function CompanyInfo() {
  const details = [
    { label: companyLabels.name, value: COMPANY_INFO.companyName },
    { label: companyLabels.phone, value: COMPANY_INFO.contactNumber },
    { label: companyLabels.email, value: COMPANY_INFO.email },
    { label: companyLabels.address, value: COMPANY_INFO.officeAddress },
    { label: companyLabels.days, value: COMPANY_INFO.workingDays },
    { label: companyLabels.hours, value: COMPANY_INFO.workingHours },
  ];

  return (
    <div className="liquid-glass flex flex-col justify-between rounded-[26px] p-6 sm:p-8">
      <div>
        <span className="text-xs font-semibold uppercase tracking-widest text-[#16a34a]">
          {companyLabels.eyebrow}
        </span>
        <h2 className="mt-2 text-2xl font-bold text-[#0f1a14]">{companyLabels.title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#4b6355]">
          {companyLabels.description}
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
