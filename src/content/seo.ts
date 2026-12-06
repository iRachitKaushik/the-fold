export const seo = {
  name: "Rachit Kaushik",
  title: "Rachit Kaushik - Independent Builder",
  url: "https://rachitkaushik.engineer",
  description:
    "Aspiring AI engineer and independent builder from India. Exploring artificial intelligence, software engineering and meaningful product development.",
  github: "https://github.com/iRachitKaushik",
};

export const indexable =
  process.env.PORTFOLIO_INDEXABLE === "1" &&
  process.env.VERCEL_ENV === "production";
