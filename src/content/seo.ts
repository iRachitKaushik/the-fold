export const seo = {
  name: "Rachit Kaushik",
  title: "Rachit Kaushik - Independent Builder",
  url: "https://rachitkaushik.engineer",
  description:
    "I build software in India. Explore SpendWise for tracking cash and UPI spending, and Mentrith for planning coding practice.",
  github: "https://github.com/iRachitKaushik",
};

export const indexable =
  process.env.PORTFOLIO_INDEXABLE === "1" &&
  process.env.VERCEL_ENV === "production";
