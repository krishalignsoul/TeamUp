import CompanyInfo from "@/components/LandingPanel/Section/Contact/CompanyInfo";
import ContactForm from "@/components/LandingPanel/Section/Contact/ContactForm";

export default function ContactUs() {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-24 pt-14 sm:px-6 lg:px-8">
      <div className="mb-12 max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-[#0f1a14] sm:text-4xl">
          Contact Us
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#4b6355]">
          Reach out with questions or feedback about TeamUp.
        </p>
      </div>

      {/* Mobile: CompanyInfo first, ContactForm below. Desktop: Two columns */}
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <CompanyInfo />
        </div>
        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
