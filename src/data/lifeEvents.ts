import {
  PiggyBank,
  Scroll,
  Heart,
  HeartCrack,
  Home,
  FileText,
  Plane,
  type LucideIcon,
} from "lucide-react";

export interface LifeEvent {
  slug: string;
  label: string;
  /** Optional fixed Meta Pixel content_name; defaults to label. */
  pixelName?: string;
  icon: LucideIcon;
  hoverBlurb: string;
  pageTitle: string;
  // Browser tab and search description (see src/lib/routeMeta.ts). No "planning" as a service name.
  metaDescription: string;
  pageIntro: string;
  whyItMatters: string[];
  howWeHelp: string[];
  /** One-line, catchy blurb for the homepage "life moments" card. */
  cardBlurb: string;
  /** Optional page overrides (used by the Aliya page). */
  headline?: string;
  soundFamiliar?: string[];
  smallPrint?: string;
}

export const lifeEvents: LifeEvent[] = [
  {
    slug: "retirement",
    label: "Retirement",
    cardBlurb: "Years of saving, ready to become a paycheck.",
    icon: PiggyBank,
    hoverBlurb:
      "Retirement resets your income, tax bracket, and healthcare picture all at once, and if Israel is part of the plan, the timing of that reset matters even more.",
    pageTitle: "Retirement Income Questions",
    metaDescription:
      "Questions about retirement income, account withdrawals, and Social Security, including how a move to Israel can affect them. General information from a cross-border investment adviser.",
    pageIntro:
      "Retirement is one of the biggest financial pivots you'll make: income shifts from a paycheck to a mix of Social Security, pensions, and withdrawals, and every one of those pieces is taxed differently depending on where you live.",
    whyItMatters: [
      "The order you draw from taxable, tax-deferred, and Roth accounts can materially change your lifetime tax bill.",
      "Social Security claiming age, pension elections, and required minimum distributions are largely irreversible once made.",
      "If a move to Israel is on the table, the 10-year Israeli tax exemption window interacts directly with retirement income timing.",
    ],
    howWeHelp: [
      "Build a retirement income sequence designed for tax efficiency across U.S. and, if relevant, Israeli rules.",
      "Model Social Security and pension claiming strategies against your actual retirement date and lifestyle needs.",
      "Coordinate required minimum distributions, Roth conversions, and healthcare costs into one plan, not a patchwork of decisions.",
    ],
  },
  {
    slug: "inheritance",
    label: "Inheritance",
    cardBlurb: "Someone left you something. Let's make good choices with it.",
    icon: Scroll,
    hoverBlurb:
      "Receiving or settling an inheritance brings tax, timing, and cross-border reporting questions that are easy to get wrong and expensive to unwind.",
    pageTitle: "Receiving an Inheritance",
    metaDescription:
      "Questions about receiving or helping settle an inheritance, including U.S. and Israeli reporting and tax timing. General information from a cross-border investment adviser.",
    pageIntro:
      "Whether you're receiving an inheritance or helping settle one, the financial and reporting questions that follow rarely have obvious answers, especially once a second country and currency are involved.",
    whyItMatters: [
      "Inherited accounts (IRAs, brokerage accounts, property) each carry different tax treatment and distribution rules.",
      "Cross-border inheritances can trigger U.S. reporting requirements (like FBAR or Form 3520) that are easy to miss.",
      "Timing of a sale or transfer, especially real estate or foreign assets, can significantly change the tax outcome.",
    ],
    howWeHelp: [
      "Walk through what you've inherited and what it means for your tax filings, both U.S. and cross-border.",
      "Help you decide whether to hold, sell, or restructure inherited assets in light of your own financial plan.",
      "Coordinate with your attorney and CPA so nothing falls between the cracks of estate administration.",
    ],
  },
  {
    slug: "marriage",
    label: "Marriage",
    cardBlurb: "Two lives, two sets of accounts, one fresh start.",
    icon: Heart,
    hoverBlurb:
      "Combining finances with a spouse means combining tax situations, goals, and sometimes two different countries' worth of accounts.",
    pageTitle: "Money Questions When You Marry",
    metaDescription:
      "Questions about combining accounts, benefits, and goals when you marry, including when one or both spouses may move to Israel. General information from a cross-border investment adviser.",
    pageIntro:
      "Marriage merges more than two lives. It merges two financial histories, two sets of goals, and often two different sets of accounts, benefits, and tax considerations.",
    whyItMatters: [
      "Filing status changes affect tax brackets, deductions, and retirement account contribution limits.",
      "Beneficiary designations, wills, and insurance coverage typically need to be updated after a marriage.",
      "If one spouse is considering Aliya and the other isn't yet ready, that gap needs careful attention of its own.",
    ],
    howWeHelp: [
      "Build a combined financial picture that respects both partners' goals and timelines.",
      "Update beneficiary designations, insurance, and account titling to reflect your new household.",
      "Model shared scenarios, including an Aliya timeline that may not be identical for both spouses.",
    ],
  },
  {
    slug: "divorce",
    label: "Divorce",
    cardBlurb: "A new chapter deserves a clear picture of your money.",
    icon: HeartCrack,
    hoverBlurb:
      "Dividing a household's finances means dividing accounts, taxes, and sometimes assets held in two different currencies.",
    pageTitle: "Money Questions in a Divorce",
    metaDescription:
      "Questions about dividing accounts and setting up a new household budget in a divorce, including cross-border assets. General information from a cross-border investment adviser.",
    pageIntro:
      "Divorce requires untangling shared accounts, shared tax history, and shared plans. That process gets more complex, not less, when cross-border assets or an Aliya timeline are involved.",
    whyItMatters: [
      "Splitting retirement accounts, real estate, and investment accounts each carries its own tax and timing considerations.",
      "Filing status, dependents, and support arrangements change your tax picture going forward.",
      "Estate documents, beneficiaries, and insurance almost always need to be revisited after a divorce.",
    ],
    howWeHelp: [
      "Help you understand the financial implications of different settlement structures before they're final.",
      "Build a fresh picture of your new household's finances, including income, savings, and goals.",
      "Update beneficiaries and insurance, and we can coordinate with your estate attorneys on estate documents, so your plan matches your new reality.",
    ],
  },
  {
    slug: "empty-nest",
    label: "Empty Nest",
    cardBlurb: "The house is quiet. The possibilities aren't.",
    icon: Home,
    hoverBlurb:
      "When the kids move out, your home, your budget, and your timeline all deserve a second look, especially if Aliya moves from 'someday' to 'now.'",
    pageTitle: "Money Questions for Empty Nesters",
    metaDescription:
      "Questions about cash flow, savings, and housing once children leave home, including an Aliya timeline. General information from a cross-border investment adviser.",
    pageIntro:
      "Once the kids are out on their own, the financial plan built around raising them usually needs one too: freed-up cash flow, a house that may no longer fit, and a timeline that's suddenly a lot more open.",
    whyItMatters: [
      "Money once earmarked for tuition, activities, and dependents can be redirected toward retirement, savings, or an Aliya timeline.",
      "A larger home may no longer make financial or practical sense; downsizing (or relocating) changes your tax and cash-flow picture.",
      "This is often the first real window to seriously think through Aliya without day-to-day parenting logistics in the way.",
    ],
    howWeHelp: [
      "Redirect freed-up cash flow toward retirement savings, debt payoff, or an Aliya fund, deliberately, not by default.",
      "Model the financial impact of downsizing, relocating, or selling a home you no longer need.",
      "If Aliya is now on the table, let's look together at what your timeline could look like.",
    ],
  },
  {
    slug: "estate-planning",
    label: "Estate Questions",
    cardBlurb: "Make sure what you leave behind lands where you meant it to.",
    // Meta Pixel content_name kept as the original label so reporting stays continuous.
    pixelName: "Estate Planning",
    icon: FileText,
    hoverBlurb:
      "U.S. and Israeli inheritance law don't automatically agree with each other, so estate planning across both takes deliberate coordination.",
    pageTitle: "Estate Questions Before Aliya",
    metaDescription:
      "Questions to raise with U.S. and Israeli estate attorneys before a move to Israel, such as wills and beneficiary forms. Aliya Financial does not draft wills or give legal advice.",
    pageIntro:
      "A will and a beneficiary form that work perfectly in the U.S. don't automatically carry the same effect in Israel. Cross-border estate planning means making sure your wishes hold up in both places.",
    whyItMatters: [
      "U.S. and Israeli inheritance law can conflict. Without coordination, a plan valid in one country may not hold in the other.",
      "Beneficiary designations on retirement and brokerage accounts generally override what's written in a will.",
      "Currency, property, and account location all affect how, and how quickly, assets can pass to heirs.",
    ],
    howWeHelp: [
      "Review your beneficiary designations and account titling against your actual estate wishes.",
      "Coordinate with U.S. and Israeli estate attorneys so your plan is consistent in both jurisdictions.",
      "This is the same thinking behind the Y'rusha (Legacy) element of our A.L.I.Y.A. framework. See how it fits the bigger picture on our Framework page.",
    ],
  },
  {
    slug: "aliya",
    label: "Aliya",
    cardBlurb: "Packing for Aliya? Let's pack your portfolio too.",
    headline: "We've stood where you're standing.",
    soundFamiliar: [
      "You're wondering what happens to your IRA and brokerage accounts once you land.",
      "Your savings are in dollars, and soon your groceries will be in shekels.",
      "You want the money sorted out before the movers show up.",
    ],
    smallPrint: "Aliya Financial is based in the United States and is not licensed in Israel.",
    icon: Plane,
    hoverBlurb:
      "Making Aliya touches your taxes, your accounts, your real estate, and your retirement timeline all at once. This is the transition we specialize in.",
    pageTitle: "Money Questions Before Aliya",
    metaDescription:
      "U.S. money questions to consider before a move to Israel, such as retirement accounts, taxes, currency, and real estate. General information from a cross-border investment adviser.",
    pageIntro:
      "Michael and Lisa made Aliya themselves. We know the excitement, the boxes, and the 2 a.m. 'wait, what about our money?' moments.",
    whyItMatters: [
      "The 10-year Israeli tax exemption window creates a real, time-limited planning opportunity for new olim.",
      "IRA, Roth, and pension withdrawals are taxed differently once you're an Israeli tax resident.",
      "Deciding whether to sell, hold, rent, or buy real estate on either side of the move has lasting tax and cash-flow effects.",
    ],
    howWeHelp: [
      "Investment advice for your U.S. accounts, before and after the move.",
      "Retirement-income modeling in dollars and shekels.",
      "A clear look at the currency exposure in your portfolio.",
      "Coordination with your tax and estate professionals.",
      "A real estate strategy to sell, hold, rent, or buy that fits your specific situation.",
    ],
  },
];

export const getLifeEvent = (slug: string) =>
  lifeEvents.find((event) => event.slug === slug);
