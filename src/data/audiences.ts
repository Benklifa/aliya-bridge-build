import { Plane, Sunrise, Shuffle, ShieldHalf, type LucideIcon } from "lucide-react";

export interface AudienceLink {
  label: string;
  to: string;
  external?: boolean;
}

export interface Audience {
  slug: string;
  icon: LucideIcon;
  /** Card headline on the homepage and the Who We Serve page. */
  cardTitle: string;
  /** Short, client-voice card text. */
  cardText: string;
  pageTitle: string; // browser tab name
  metaDescription: string;
  headline: string;
  intro: string;
  soundFamiliar: string[];
  howWeHelp: string[];
  related: AudienceLink[];
  relatedHeading: string;
  /** At most one small-print line per page, only where needed. */
  smallPrint?: string;
  placeholders?: string[];
}

export const audiences: Audience[] = [
  {
    slug: "making-aliya",
    icon: Plane,
    cardTitle: "Dreaming of Aliya",
    cardText:
      "You can already picture life in Israel. Now you want your U.S. accounts packed as carefully as everything else.",
    pageTitle: "Making Aliya",
    metaDescription:
      "Investment advice for Americans getting ready to make Aliya, from Aliya Financial, a cross-border investment adviser.",
    headline: "We've stood where you're standing.",
    intro:
      "Michael and Lisa made Aliya themselves. We know the excitement, the boxes, and the 2 a.m. 'wait, what about our money?' moments.",
    soundFamiliar: [
      "You're wondering what happens to your IRA and brokerage accounts once you land.",
      "Your savings are in dollars, and soon your groceries will be in shekels.",
      "You want the money sorted out before the movers show up.",
    ],
    howWeHelp: [
      "Investment advice for your U.S. accounts, before and after the move.",
      "Retirement-income modeling in dollars and shekels.",
      "A clear look at the currency exposure in your portfolio.",
      "Coordination with your tax and estate professionals.",
    ],
    relatedHeading: "Keep exploring",
    related: [
      { label: "Making Aliya: what to think about", to: "/life-events/aliya" },
      { label: "Preparing for Aliya", to: "/aliya-plan" },
    ],
    smallPrint: "Aliya Financial is based in the United States and is not licensed in Israel.",
  },
  {
    slug: "retirement",
    icon: Sunrise,
    cardTitle: "Retirement is getting real",
    cardText:
      "The paychecks stop and your savings start doing the work. Let's make sure they're ready for the job.",
    pageTitle: "Retirement",
    metaDescription:
      "Investment advice for people approaching or in retirement, from Aliya Financial, a cross-border investment adviser.",
    headline: "You built the nest egg. Now let it take care of you.",
    intro:
      "Retirement is when your savings go to work. We help you invest for the income you'll live on, whether you stay in the U.S., move to Israel, or split your time.",
    soundFamiliar: [
      "You want to know how long your savings need to last.",
      "You're weighing when to claim Social Security.",
      "You'd like your portfolio to match the life you're about to start.",
    ],
    howWeHelp: [
      "Portfolio management built around the income you need.",
      "Retirement-income modeling that shows how your accounts can support your goals.",
      "Coordination with your tax professional on IRA and 401(k) withdrawals.",
    ],
    relatedHeading: "Keep exploring",
    related: [{ label: "Retirement: what to think about", to: "/life-events/retirement" }],
  },
  {
    slug: "life-changes",
    icon: Shuffle,
    cardTitle: "Life just changed",
    cardText:
      "An inheritance, a wedding, a divorce, an empty nest. When life shifts, your investments deserve a fresh look.",
    pageTitle: "Life Changes",
    metaDescription:
      "Investment advice after an inheritance, marriage, divorce, or empty nest, from Aliya Financial, a cross-border investment adviser.",
    headline: "When life changes, your money should too.",
    intro:
      "Some changes you celebrate. Some you just get through. Either way, your investments deserve a fresh look, and you deserve someone in your corner.",
    soundFamiliar: [
      "You've received an inheritance and want to make thoughtful choices with it.",
      "You're combining two financial lives into one.",
      "You're starting over and want your investments to reflect your new reality.",
      "The kids have moved out and the next chapter is wide open.",
    ],
    howWeHelp: [
      "A calm, clear review of where your investments stand today.",
      "A portfolio that fits your new chapter.",
      "Coordination with your attorney or tax professional when you need it.",
    ],
    relatedHeading: "Find your situation",
    related: [
      { label: "Inheritance", to: "/life-events/inheritance" },
      { label: "Marriage", to: "/life-events/marriage" },
      { label: "Divorce", to: "/life-events/divorce" },
      { label: "Empty Nest", to: "/life-events/empty-nest" },
      { label: "Estate Questions", to: "/life-events/estate-planning" },
    ],
  },
  {
    slug: "hedging-strategies",
    icon: ShieldHalf,
    cardTitle: "Ready for the market's rough days",
    cardText:
      "Markets rise and fall. If you want strategies that can help manage the falls, options may have a place in your portfolio.",
    pageTitle: "Hedging and Options Strategies",
    metaDescription:
      "Options-based and hedging strategies as part of investment advice from Aliya Financial, a cross-border investment adviser.",
    headline: "Markets move. Your strategy can be ready.",
    intro:
      "Michael wrote two books on options, and options-based strategies are part of his practice. If you want a portfolio with a strategy for down markets, let's talk.",
    soundFamiliar: [
      "You'd like a strategy for down markets before they arrive.",
      "You're curious how options can be used to hedge a portfolio or generate income.",
      "You want someone to explain the tradeoffs in plain English.",
    ],
    howWeHelp: [
      "Portfolio strategies that can include hedging with options.",
      "A straight explanation of what each strategy costs and what it can and can't do.",
      "Ongoing management as markets change.",
    ],
    relatedHeading: "Michael's books",
    related: [
      { label: "Think Like an Option Trader", to: "https://www.amazon.com/Think-Like-Option-Trader-Options/dp/0133065308", external: true },
      { label: "Profiting with Iron Condor Options", to: "https://www.amazon.com/Profiting-Iron-Condor-Options-Strategies/dp/0134394607", external: true },
    ],
    smallPrint:
      "Options and hedging strategies involve costs and risks, may not be suitable for all investors, and do not prevent losses.",
    placeholders: [
      "a short, compliance-approved example of how a hedging strategy works, with no performance numbers",
    ],
  },
];

export const getAudience = (slug: string) => audiences.find((a) => a.slug === slug);
