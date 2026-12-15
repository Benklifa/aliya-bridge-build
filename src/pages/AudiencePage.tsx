import { Link, useParams } from "react-router-dom";
import { Check, ArrowRight } from "lucide-react";
import Layout from "@/components/Layout";
import Placeholder from "@/components/Placeholder";
import HomeConsultationCta from "@/components/HomeConsultationCta";
import NotFound from "./NotFound";
import { audiences, getAudience } from "@/data/audiences";

const AudiencePage = () => {
  const { slug = "" } = useParams();
  const a = getAudience(slug);
  if (!a) return <NotFound />;
  const others = audiences.filter((x) => x.slug !== a.slug);

  return (
    <Layout>
      <section className="bg-primary pt-8 pb-12">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <Link to="/who-we-serve" className="inline-block text-sm text-gold-500 hover:underline mb-3" style={{ minHeight: "auto" }}>
              Who we serve
            </Link>
            <h1 className="fs-h1 font-serif font-bold text-white mb-2">{a.headline}</h1>
            <hr className="hairline-gold" />
            <p className="fs-body-lg font-serif-italic text-white mt-6">{a.intro}</p>
          </div>
        </div>
      </section>

      <section className="bg-white py-10">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h2 className="font-serif text-2xl font-bold text-primary mb-4">Sound familiar?</h2>
              <ul className="space-y-3">
                {a.soundFamiliar.map((s) => (
                  <li key={s} className="text-primary leading-snug border-l-4 border-gold-500 pl-3">{s}</li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="font-serif text-2xl font-bold text-primary mb-4">How we help</h2>
              <ul className="space-y-3">
                {a.howWeHelp.map((s) => (
                  <li key={s} className="flex items-start gap-3 text-primary leading-snug">
                    <Check size={20} className="text-gold-700 flex-shrink-0 mt-0.5" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="max-w-5xl mx-auto mt-10">
            <h2 className="font-serif text-xl font-bold text-primary mb-3">{a.relatedHeading}</h2>
            <div className="flex flex-wrap gap-3">
              {a.related.map((l) =>
                l.external ? (
                  <a key={l.to} href={l.to} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-gold-600 px-4 py-2 text-primary hover:bg-gold-50">
                    {l.label} <ArrowRight size={14} />
                  </a>
                ) : (
                  <Link key={l.to} to={l.to} className="inline-flex items-center gap-2 rounded-full border border-gold-600 px-4 py-2 text-primary hover:bg-gold-50">
                    {l.label} <ArrowRight size={14} />
                  </Link>
                ),
              )}
            </div>
            {a.placeholders?.map((p) => (
              <Placeholder key={p} className="mt-6">{p}</Placeholder>
            ))}
            {a.smallPrint && <p className="text-xs text-muted-foreground mt-8">{a.smallPrint}</p>}
          </div>
        </div>
      </section>

      <HomeConsultationCta />

      <section className="bg-white py-8">
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="font-serif text-lg font-bold text-primary mb-3">Other people we serve</h2>
          <div className="flex flex-wrap gap-3">
            {others.map((o) => (
              <Link key={o.slug} to={`/who-we-serve/${o.slug}`} className="text-gold-700 underline font-semibold">
                {o.cardTitle}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default AudiencePage;
