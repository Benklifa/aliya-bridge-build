import { Link } from "react-router-dom";
import { PieChart, TrendingUp, Briefcase, Calendar, FileText } from "lucide-react";

const ServicesPreview = () => {
  const services = [
    {
      icon: PieChart,
      title: "The whole picture, not just the portfolio",
      description: "Your goals, your cash flow, and any move to Israel, all in one conversation. On estate matters, we work alongside your attorneys.",
    },
    {
      icon: TrendingUp,
      title: "Portfolios that keep up with your life",
      description: "Hands-on portfolio management with a tax-aware eye on both sides of the ocean. Investing involves risk.",
    },
    {
      icon: Briefcase,
      title: "Beyond stocks and bonds",
      description: "Access to alternative investment strategies and risk management solutions for eligible accredited investors seeking portfolio diversification.",
    },
    {
      icon: Calendar,
      title: "Turn savings into a paycheck",
      description: "Social Security timing, IRA withdrawals and pensions, lined up so your savings can start paying you.",
    },
    {
      icon: FileText,
      title: "Aliya, ready when you are",
      description: "Moving to Israel? Your investments can make the trip too: currency, accounts, and coordination with your tax professionals.",
    }
  ];

  return (
    <section className="pt-6 pb-10 bg-primary">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="fs-h1 font-serif font-bold text-white mb-2">
              Advice that travels with you.
            </h1>
            <hr className="hairline-gold" />
            <p className="fs-body-lg font-serif-italic text-white max-w-2xl mx-auto mt-4">
              Retirement, life's big turns, or a move across the ocean. Here's where we come in.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service, index) => {
              const IconComponent = service.icon;
              return (
                <div
                  key={index}
                  className="bg-card rounded-lg card-shadow p-5 hover:shadow-lg transition-shadow group"
                >
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-accent/20 transition-colors">
                      <IconComponent size={20} className="text-accent" />
                    </div>

                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-primary mb-1">
                        {service.title}
                      </h3>
                      <p className="text-sm text-card-foreground leading-snug">
                        {service.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServicesPreview;
