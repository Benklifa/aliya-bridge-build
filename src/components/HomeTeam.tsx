import Placeholder from "./Placeholder";

const members = [
  {
    name: "Michael Hanania Benklifa",
    title: "Investment Adviser Representative",
    credentials: "Series 65 | Licensed Life Insurance Producer | Dual MBA",
    photo: "/images/team/michael.jpg",
    alt: "Michael Hanania Benklifa",
    bio: [
      "Michael Hanania Benklifa is the Managing Member and Chief Compliance Officer of Aliya Financial LLC, and has 30 years of experience in the financial industry. He is a Series 65 licensed Investment Adviser Representative and a Licensed Life Insurance Producer. Michael has also earned his FINRA Series 7 and 63, along with dual MBAs from Texas A&M University and École Supérieure de Commerce in France. He holds a B.A. in Philosophy, is fluent in English and French, and is conversant in Hebrew.",
    ],
  },
  {
    name: "Lisa Geller",
    title: "Co-owner, Operations and Administration",
    credentials: "CISM | MBA (NYU Stern) | 25+ Years Banking Experience",
    photo: "/images/team/lisa.jpg",
    alt: "Lisa Geller",
    bio: [
      "Lisa Geller has over 25 years of experience in banking, finance, program management, and risk governance. She holds Certified Information Security Manager (CISM) and Open FAIR (Risk Analysis) certifications, a dual MBA in Finance and Technology from the NYU Stern School of Business, and a BA in Communications from SUNY Albany.",
      "Her work centers on client logistics, budgeting, financing and real estate solutions, and internal operations.",
    ],
  },
];

const HomeTeam = () => (
  <section id="team" className="bg-primary pt-8 pb-10 scroll-mt-32" aria-labelledby="home-team-heading">
    <div className="container mx-auto px-4">
      <div className="max-w-5xl mx-auto">
        <h2 id="home-team-heading" className="font-serif text-2xl font-bold text-white text-center mb-2">
          Meet Michael and Lisa
        </h2>
        <hr className="hairline-gold" />
        <p className="text-center text-white font-serif-italic fs-body-lg mt-4 mb-8">
          A husband and wife team. Michael Benklifa provides all investment advice.
        </p>
        <Placeholder className="max-w-3xl mx-auto mb-6">
          confirm these two headshots for the live site, or supply final professional photos
        </Placeholder>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {members.map((m) => (
            <div key={m.name} className="cta-panel shadow-lg p-6">
              <div className="flex items-start gap-4 mb-4">
                <img
                  src={m.photo}
                  alt={m.alt}
                  width={400}
                  height={480}
                  loading="lazy"
                  decoding="async"
                  className="w-24 h-28 sm:w-28 sm:h-32 rounded-md object-cover flex-shrink-0"
                />
                <div>
                  <h3 className="font-serif text-xl font-bold text-primary leading-tight">{m.name}</h3>
                  <p className="font-serif-italic text-gold-700 mt-1">{m.title}</p>
                  <p className="text-primary/70 text-sm mt-1">{m.credentials}</p>
                </div>
              </div>
              {m.bio.map((p) => (
                <p key={p} className="text-primary leading-normal mb-3 last:mb-0 text-sm sm:text-base">
                  {p}
                </p>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default HomeTeam;
