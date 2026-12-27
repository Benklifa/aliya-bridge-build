import { Link, useSearchParams } from "react-router-dom";
import { Mail, Phone } from "lucide-react";
import Layout from "@/components/Layout";
import SharedInquiryForm from "@/components/SharedInquiryForm";
import { BOOKING_RELATIONSHIP_NOTE } from "@/lib/booking";
import { FREE_PLAN_BOOKING_TOPIC } from "@/lib/inquiryFields";

const Book = () => {
  const [searchParams] = useSearchParams();
  const requestedTopic = searchParams.get("topic") || "";
  const defaultTopic = requestedTopic === FREE_PLAN_BOOKING_TOPIC ? FREE_PLAN_BOOKING_TOPIC : "";

  return (
    <Layout>
      <div className="bg-primary pt-6 pb-10">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="fs-h1 font-serif font-bold text-white mb-2">Request a free consultation</h1>
            <hr className="hairline-gold" />
            <p className="fs-body-lg font-serif-italic text-white mt-6">
              Fill out the form and pick a date and time for a free consultation.
            </p>
            <p className="text-sm text-white/70 italic mt-4">{BOOKING_RELATIONSHIP_NOTE}</p>
          </div>
        </div>
      </div>

      <div className="pt-10 pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto cta-panel shadow-lg p-8">
            <SharedInquiryForm
              idPrefix="book"
              formSource="Consultation Request"
              heading="Book an appointment"
              mode="booking"
              defaultTopic={defaultTopic}
            />
          </div>

          <div className="max-w-xl mx-auto mt-8 text-sm text-primary space-y-2">
            <p className="font-semibold">Other ways to reach us</p>
            <p className="flex items-center gap-2">
              <Mail size={16} />
              <a href="mailto:info@aliyafinancial.com" className="underline underline-offset-2">info@aliyafinancial.com</a>
            </p>
            <p className="flex items-center gap-2">
              <Phone size={16} />
              <a href="tel:+15166397000" className="underline underline-offset-2">USA: +1 516-639-7000</a>
            </p>
            <p>
              <Link to="/contact" className="underline underline-offset-2">Contact page</Link>
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Book;
