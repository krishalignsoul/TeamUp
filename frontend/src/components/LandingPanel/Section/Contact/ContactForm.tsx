"use client";

import { useState } from "react";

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

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+]?[\d\s()-]{7,15}$/;

export default function ContactForm() {
  const [values, setValues] = useState<ContactFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const validate = (data: ContactFormValues): ContactFormErrors => {
    const nextErrors: ContactFormErrors = {};

    if (!data.fullName.trim()) {
      nextErrors.fullName = "Full name is required.";
    } else if (data.fullName.trim().length < 2) {
      nextErrors.fullName = "Please enter at least 2 characters.";
    }

    if (!data.email.trim()) {
      nextErrors.email = "Email address is required.";
    } else if (!EMAIL_REGEX.test(data.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!data.phone.trim()) {
      nextErrors.phone = "Phone number is required.";
    } else if (!PHONE_REGEX.test(data.phone.trim())) {
      nextErrors.phone = "Please enter a valid phone number (7–15 digits).";
    }

    if (!data.subject.trim()) {
      nextErrors.subject = "Subject is required.";
    }

    if (!data.message.trim()) {
      nextErrors.message = "Message is required.";
    } else if (data.message.trim().length < 10) {
      nextErrors.message = "Message should be at least 10 characters.";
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
          Send a Message
        </span>
        <h2 className="mt-2 text-2xl font-bold text-[#0f1a14]">Contact Form</h2>
        <p className="mt-2 text-xs leading-relaxed text-[#4b6355]">
          <strong>Demonstration Mode:</strong> This static form validates your input on the
          frontend only. No real emails are sent and no data is stored.
        </p>
      </div>

      {submitted && (
        <div
          role="status"
          className="mb-6 rounded-[14px] border border-[#86efac] bg-[#e8f8ee] p-4 text-sm font-medium text-[#15803d]"
        >
          Validation passed! Your message was simulated in demonstration mode (no email was sent
          or saved).
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div>
          <label htmlFor="contact-fullName" className="mb-1.5 block text-sm font-semibold text-[#0f1a14]">
            Full Name <span className="text-rose-600">*</span>
          </label>
          <input
            id="contact-fullName"
            type="text"
            value={values.fullName}
            onChange={(e) => handleChange("fullName", e.target.value)}
            placeholder="Enter your full name"
            className="w-full rounded-[14px] border border-[#e3e8e4] bg-[#f6f8f5] px-4 py-3 text-sm text-[#0f1a14] placeholder:text-[#6b8576] focus:border-[#16a34a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16a34a]/20"
          />
          {errors.fullName && <p className="mt-1.5 text-xs text-rose-600">{errors.fullName}</p>}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-email" className="mb-1.5 block text-sm font-semibold text-[#0f1a14]">
              Email Address <span className="text-rose-600">*</span>
            </label>
            <input
              id="contact-email"
              type="email"
              value={values.email}
              onChange={(e) => handleChange("email", e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-[14px] border border-[#e3e8e4] bg-[#f6f8f5] px-4 py-3 text-sm text-[#0f1a14] placeholder:text-[#6b8576] focus:border-[#16a34a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16a34a]/20"
            />
            {errors.email && <p className="mt-1.5 text-xs text-rose-600">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="contact-phone" className="mb-1.5 block text-sm font-semibold text-[#0f1a14]">
              Phone Number <span className="text-rose-600">*</span>
            </label>
            <input
              id="contact-phone"
              type="tel"
              value={values.phone}
              onChange={(e) => handleChange("phone", e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full rounded-[14px] border border-[#e3e8e4] bg-[#f6f8f5] px-4 py-3 text-sm text-[#0f1a14] placeholder:text-[#6b8576] focus:border-[#16a34a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16a34a]/20"
            />
            {errors.phone && <p className="mt-1.5 text-xs text-rose-600">{errors.phone}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="contact-subject" className="mb-1.5 block text-sm font-semibold text-[#0f1a14]">
            Subject <span className="text-rose-600">*</span>
          </label>
          <input
            id="contact-subject"
            type="text"
            value={values.subject}
            onChange={(e) => handleChange("subject", e.target.value)}
            placeholder="How can we help?"
            className="w-full rounded-[14px] border border-[#e3e8e4] bg-[#f6f8f5] px-4 py-3 text-sm text-[#0f1a14] placeholder:text-[#6b8576] focus:border-[#16a34a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16a34a]/20"
          />
          {errors.subject && <p className="mt-1.5 text-xs text-rose-600">{errors.subject}</p>}
        </div>

        <div>
          <label htmlFor="contact-message" className="mb-1.5 block text-sm font-semibold text-[#0f1a14]">
            Message <span className="text-rose-600">*</span>
          </label>
          <textarea
            id="contact-message"
            rows={4}
            value={values.message}
            onChange={(e) => handleChange("message", e.target.value)}
            placeholder="Write your message here..."
            className="w-full rounded-[14px] border border-[#e3e8e4] bg-[#f6f8f5] px-4 py-3 text-sm text-[#0f1a14] placeholder:text-[#6b8576] focus:border-[#16a34a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16a34a]/20"
          />
          {errors.message && <p className="mt-1.5 text-xs text-rose-600">{errors.message}</p>}
        </div>

        <button
          type="submit"
          className="inline-flex w-full items-center justify-center rounded-[14px] bg-[#16a34a] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#15803d]"
        >
          Submit Message
        </button>
      </form>
    </div>
  );
}
