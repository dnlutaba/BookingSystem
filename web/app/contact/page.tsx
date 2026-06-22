import { ContactForm } from "@/components/ContactForm";

export default function ContactPage() {
  return (
    <div className="mx-auto grid max-w-5xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8">
      <div>
        <div className="accent-rule" />
        <h1 className="mt-4 font-heading text-4xl text-secondary">Get in Touch</h1>
        <p className="mt-3 text-muted-foreground">
          Questions about a stay, a group booking, or anything else — we&apos;re
          happy to help.
        </p>
        <div className="mt-8 space-y-2 text-sm text-muted-foreground">
          <p>reservations@mountainlodge.example</p>
          <p>+260 000 000 000</p>
          <p>Mountain Pass Road, Highlands</p>
        </div>
      </div>
      <ContactForm />
    </div>
  );
}
