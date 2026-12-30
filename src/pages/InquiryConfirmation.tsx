import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle } from "lucide-react";
import Layout from "@/components/Layout";

const InquiryConfirmation = () => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(sessionStorage.getItem("aliyaInquiryConfirmation") === "1");
  }, []);

  return (
    <Layout>
      <div className="pt-16 pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-xl mx-auto cta-panel shadow-lg p-8 text-center">
            {ready ? (
              <>
                <CheckCircle size={48} className="text-teal mx-auto mb-4" />
                <h1 className="font-serif text-2xl font-bold text-primary mb-2">Thank you</h1>
                <p className="text-primary/80 mb-6">Your inquiry has been received. We will be in touch shortly.</p>
              </>
            ) : (
              <>
                <h1 className="font-serif text-2xl font-bold text-primary mb-2">Thank you</h1>
                <p className="text-primary/80 mb-6">Your inquiry has been received. We will be in touch shortly.</p>
              </>
            )}
            <Link to="/contact" className="btn-gold px-6 py-3 rounded-md font-semibold inline-block">
              Back to contact
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default InquiryConfirmation;
