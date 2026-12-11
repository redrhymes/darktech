import type { Metadata } from "next";

import { ContactForm } from "@/components/sections/ContactForm";
import { FAQ } from "@/components/sections/FAQ";

export const metadata: Metadata = {
  title: { absolute: "Contact | Darktech" },
  description:
    "Start a conversation with Darktech. Tell us about your brand and where you want to take it."
};

export default function ContactPage() {
  return (
    <>
      <ContactForm />
      <FAQ />
    </>
  );
}
