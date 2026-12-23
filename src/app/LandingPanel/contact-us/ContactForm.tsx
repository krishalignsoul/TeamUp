"use client";

import { useState } from "react";
import { EMAIL_REGEX, PHONE_REGEX } from "@/lib/utils";
import { contactForm } from "@/content/LandingPanel/Contact/contactForm";

interface ContactFormValues {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

type ContactFormErrors = Partial<Record<keyof ContactFormValues, string>>;

const INITIAL_VALUES: ContactFormValues = {
  fullName: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
};

export default function ContactForm() {
  const [values, setValues] = useState<ContactFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const validate = (data: ContactFormValues): ContactFormErrors => {
    const nextErrors: ContactFormErrors = {};

    if (!data.fullName.trim()) {
      nextErrors.fullName = contactForm.nameRequired;
    } else if (data.fullName.trim().length < 2) {
      nextErrors.fullName = contactForm.nameTooShort;
    }

    if (!data.email.trim()) {
      nextErrors.email = contactForm.emailRequired;
    } else if (!EMAIL_REGEX.test(data.email.trim())) {
      nextErrors.email = contactForm.emailInvalid;
    }

    if (!data.phone.trim()) {
      nextErrors.phone = contactForm.phoneRequired;
    } else if (!PHONE_REGEX.test(data.phone.trim())) {
      nextErrors.phone = contactForm.phoneInvalid;
    }

    if (!data.subject.trim()) {
      nextErrors.subject = contactForm.subjectRequired;
    }

    if (!data.message.trim()) {
      nextErrors.message = contactForm.messageRequired;
    } else if (data.message.trim().length < 10) {
      nextErrors.message = contactForm.messageTooShort;
    }

    return nextErrors;
  };

  const handleChange = (field: keyof ContactFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitted) {
      setSubmitted(false);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validate(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      setSubmitted(true);
      setValues(INITIAL_VALUES);
    }
  };

  return (
    <div className="liquid-glass rounded-[26px] p-6 sm:p-8">
      <div className="mb-6">
        <span className="text-xs font-semibold uppercase tracking-widest text-[#16a34a]">
          {contactForm.eyebrow}
        </span>
        <h2 className="mt-2 text-2xl font-bold text-[#0f1a14]">{contactForm.title}</h2>
        <p className="mt-2 text-xs leading-relaxed text-[#4b6355]">
          <strong>{contactForm.demoLabel}</strong> {contactForm.demoDescription}
        </p>
      </div>

      {submitted && (
        <div
          role="status"
          className="mb-6 rounded-[14px] border border-[#86efac] bg-[#e8f8ee] p-4 text-sm font-medium text-[#15803d]"
        >
          {contactForm.success}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div>
          <label htmlFor="contact-fullName" className="mb-1.5 block text-sm font-semibold text-[#0f1a14]">
            {contactForm.name} <span className="text-rose-600">*</span>
          </label>
          <input
            id="contact-fullName"
            type="text"
            value={values.fullName}
            onChange={(e) => handleChange("fullName", e.target.value)}
            placeholder={contactForm.namePlaceholder}
            className="w-full rounded-[14px] border border-[#e3e8e4] bg-[#f6f8f5] px-4 py-3 text-sm text-[#0f1a14] placeholder:text-[#6b8576] focus:border-[#16a34a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16a34a]/20"
          />
          {errors.fullName && <p className="mt-1.5 text-xs text-rose-600">{errors.fullName}</p>}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-email" className="mb-1.5 block text-sm font-semibold text-[#0f1a14]">
              {contactForm.email} <span className="text-rose-600">*</span>
            </label>
            <input
              id="contact-email"
              type="email"
              value={values.email}
              onChange={(e) => handleChange("email", e.target.value)}
              placeholder={contactForm.emailPlaceholder}
              className="w-full rounded-[14px] border border-[#e3e8e4] bg-[#f6f8f5] px-4 py-3 text-sm text-[#0f1a14] placeholder:text-[#6b8576] focus:border-[#16a34a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16a34a]/20"
            />
            {errors.email && <p className="mt-1.5 text-xs text-rose-600">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="contact-phone" className="mb-1.5 block text-sm font-semibold text-[#0f1a14]">
              {contactForm.phone} <span className="text-rose-600">*</span>
            </label>
            <input
              id="contact-phone"
              type="tel"
              value={values.phone}
              onChange={(e) => handleChange("phone", e.target.value)}
              placeholder={contactForm.phonePlaceholder}
              className="w-full rounded-[14px] border border-[#e3e8e4] bg-[#f6f8f5] px-4 py-3 text-sm text-[#0f1a14] placeholder:text-[#6b8576] focus:border-[#16a34a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16a34a]/20"
            />
            {errors.phone && <p className="mt-1.5 text-xs text-rose-600">{errors.phone}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="contact-subject" className="mb-1.5 block text-sm font-semibold text-[#0f1a14]">
            {contactForm.subject} <span className="text-rose-600">*</span>
          </label>
          <input
            id="contact-subject"
            type="text"
            value={values.subject}
            onChange={(e) => handleChange("subject", e.target.value)}
            placeholder={contactForm.subjectPlaceholder}
            className="w-full rounded-[14px] border border-[#e3e8e4] bg-[#f6f8f5] px-4 py-3 text-sm text-[#0f1a14] placeholder:text-[#6b8576] focus:border-[#16a34a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16a34a]/20"
          />
          {errors.subject && <p className="mt-1.5 text-xs text-rose-600">{errors.subject}</p>}
        </div>

        <div>
          <label htmlFor="contact-message" className="mb-1.5 block text-sm font-semibold text-[#0f1a14]">
            {contactForm.message} <span className="text-rose-600">*</span>
          </label>
          <textarea
            id="contact-message"
            rows={4}
            value={values.message}
            onChange={(e) => handleChange("message", e.target.value)}
            placeholder={contactForm.messagePlaceholder}
            className="w-full rounded-[14px] border border-[#e3e8e4] bg-[#f6f8f5] px-4 py-3 text-sm text-[#0f1a14] placeholder:text-[#6b8576] focus:border-[#16a34a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16a34a]/20"
          />
          {errors.message && <p className="mt-1.5 text-xs text-rose-600">{errors.message}</p>}
        </div>

        <button
          type="submit"
          className="inline-flex w-full items-center justify-center rounded-[14px] bg-[#16a34a] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#15803d]"
        >
          {contactForm.submit}
        </button>
      </form>
    </div>
  );
}
