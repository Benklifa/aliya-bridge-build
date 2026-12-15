import { useState } from "react";
import Placeholder from "./Placeholder";

/**
 * DRAFT preview only. This form never submits anywhere: no network calls,
 * no storage, no tracking. It exists so the layout and wording can be reviewed.
 */
const HomeLeadMagnetDraft = () => {
  const [message, setMessage] = useState("");

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage("Draft preview, not submitted");
  };

  const inputClass =
    "w-full rounded-md border border-border bg-white px-3 py-2 text-primary focus:outline-none focus:ring-2 focus:ring-gold-500";

  return (
    <section className="bg-white py-10" aria-labelledby="lead-magnet-heading">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto border-2 border-dashed border-gold-600 rounded-lg p-6">
          <p className="inline-block bg-gold-500 text-primary text-xs font-bold uppercase px-2 py-1 rounded mb-3" style={{ letterSpacing: "0.1em" }}>
            Draft: not live
          </p>
          <h2 id="lead-magnet-heading" className="font-serif text-2xl font-bold text-primary mb-2">
            Free PDF: What happens to your US brokerage and IRA when you move to Israel
          </h2>
          <Placeholder className="mt-3">
            the PDF itself and its final title. Your Dec 15 notes suggest a "Can I afford to make Aliya?" guide as an alternative to the title above.
          </Placeholder>
          <form onSubmit={onSubmit} noValidate className="space-y-3 mt-4">
            <div>
              <label htmlFor="lm-name" className="block text-sm font-semibold text-primary mb-1">Name</label>
              <input id="lm-name" name="name" type="text" autoComplete="off" className={inputClass} />
            </div>
            <div>
              <label htmlFor="lm-email" className="block text-sm font-semibold text-primary mb-1">Email</label>
              <input id="lm-email" name="email" type="email" autoComplete="off" className={inputClass} />
            </div>
            <label className="flex items-start gap-2 text-sm text-primary">
              <input type="checkbox" name="marketing-consent" defaultChecked={false} className="mt-1" />
              <span>I agree to receive marketing emails from Aliya Financial LLC, including newsletters and information about our services. I can unsubscribe at any time.</span>
            </label>
            <Placeholder>privacy notice text to be supplied and approved by Compliance</Placeholder>
            <button type="submit" className="btn-gold rounded-md px-5 py-2.5 font-semibold">
              Send me the free PDF
            </button>
            {message && (
              <p role="status" className="text-sm font-semibold text-primary">
                {message}
              </p>
            )}
          </form>
          <p className="text-sm text-muted-foreground mt-4">
            Next step, if you like: book a free consultation.
          </p>
          <Placeholder className="mt-3">
            the welcome email series that people receive after they download the PDF (number of emails, subjects and text)
          </Placeholder>
        </div>
      </div>
    </section>
  );
};

export default HomeLeadMagnetDraft;
