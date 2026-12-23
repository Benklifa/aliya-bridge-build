import Layout from "@/components/Layout";
import { Mail, Phone, MapPin } from "lucide-react";
import SharedInquiryForm from "@/components/SharedInquiryForm";

const Contact = () => {
  return (
    <Layout>
      <div className="bg-primary pt-6 pb-10">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="fs-h1 font-serif font-bold text-white mb-2">
              Contact Us
            </h1>
            <hr className="hairline-gold" />
            <p className="fs-body-lg font-serif-italic text-white mt-6">
              Send an inquiry, or pick a time for a free consultation.
            </p>
            <p className="text-sm text-white/70 italic mt-4">
              Information provided will be used only to respond to your inquiry. Submission does not establish an advisory relationship.
            </p>
          </div>
        </div>
      </div>

      <div className="pt-10 pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="cta-panel shadow-lg p-8">
              <SharedInquiryForm idPrefix="contact" formSource="Contact" heading="Get in Touch" />
            </div>

            <div className="space-y-8">
              <div className="cta-panel shadow-lg p-8">
                <h3 className="font-serif text-2xl font-bold text-primary mb-6">
                  Contact Information
                </h3>

                <div className="space-y-6">
                  <div className="flex items-start space-x-4">
                    <Mail size={24} className="text-gold-600 mt-1" />
                    <div>
                      <h4 className="font-semibold text-primary mb-2">Email</h4>
                      <p className="text-primary">
                        <a href="mailto:info@aliyafinancial.com" className="underline underline-offset-2 hover:text-accent">info@aliyafinancial.com</a>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-4">
                    <Phone size={24} className="text-gold-600 mt-1" />
                    <div>
                      <h4 className="font-semibold text-primary mb-2">Phone</h4>
                      <p className="text-primary">
                        <a href="tel:+15166397000" className="underline underline-offset-2 hover:text-accent">USA: +1 516-639-7000</a>
                      </p>
                      <p className="text-primary">
                        <a href="tel:+972532387207" className="underline underline-offset-2 hover:text-accent">Israel: +972 53-238-7207</a>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-4">
                    <MapPin size={24} className="text-gold-600 mt-1" />
                    <div>
                      <h4 className="font-semibold text-primary mb-2">Location</h4>
                      <p className="text-primary">Highland Park, NJ (USA)</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="cta-panel shadow-lg p-8">
                <h3 className="font-serif text-xl font-bold text-primary mb-4">
                  What to Expect
                </h3>
                <ul className="space-y-3 text-sm text-primary">
                  <li className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-accent rounded-full mt-2 flex-shrink-0" />
                    <span>We aim to respond promptly, typically within 1-2 business days</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-accent rounded-full mt-2 flex-shrink-0" />
                    <span>Initial consultation is for informational purposes only</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-accent rounded-full mt-2 flex-shrink-0" />
                    <span>All communications are confidential</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-accent rounded-full mt-2 flex-shrink-0" />
                    <span>No obligation to proceed after consultation</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Contact;
