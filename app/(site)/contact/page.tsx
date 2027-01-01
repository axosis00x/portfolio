import ContactPage from "@/components/contact/contact-page";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Contact",
  description:
    "Contact Subash Lama Tamang for full-stack development, React, Next.js, portfolio, and UI/UX design work.",
  path: "/contact",
});

export default function Page() {
  return <ContactPage />;
}
