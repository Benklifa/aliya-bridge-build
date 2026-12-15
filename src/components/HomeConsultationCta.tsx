import { Link } from "react-router-dom";
import { Calendar } from "lucide-react";

const HomeConsultationCta = () => (
  <section id="consultation" className="bg-primary py-12 scroll-mt-32">
    <div className="container mx-auto px-4 text-center">
      <h2 className="font-serif fs-h2 font-bold text-white mb-2">Your next chapter starts with a conversation.</h2>
      <hr className="hairline-gold mb-6" />
      <Link
        to="/contact"
        className="inline-flex flex-col items-center gap-1 bg-gold-500 text-primary px-9 py-4 rounded-full shadow-[0_8px_24px_rgba(0,0,0,0.35)] hover:bg-gold-600 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(0,0,0,0.45)] transition-all duration-200"
      >
        <span className="inline-flex items-center gap-3 font-serif font-bold text-lg">
          <Calendar size={22} />
          Book a free consultation
        </span>
        <span className="text-sm font-medium">No products. No pressure. Ask us anything.</span>
      </Link>
    </div>
  </section>
);

export default HomeConsultationCta;
