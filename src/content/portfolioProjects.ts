export const portfolioProjects = [
  {
    slug: "spendwise",
    liveUrl: "https://spend-wise-theta-eosin.vercel.app/",
    number: "01",
    name: "SpendWise",
    category: "PERSONAL FINANCE",
    tagline: "Understand where your money goes.",
    status: "Active development",
    overview:
      "SpendWise puts cash payments, UPI transactions and monthly budgets on one dashboard.",
    problem:
      "A UPI history leaves out cash. A budget based on that history alone can make a month look cheaper than it was.",
    solution:
      "Log cash and UPI payments, set up recurring expenses and compare category totals with your budget. Import or export a spreadsheet when you need it.",
    architecture:
      "PostgreSQL row-level security restricts each user to their own records. The database enforces access even when a request skips the dashboard.",
    learning:
      "I learned to separate two decisions. The dashboard controls how transactions appear. Database policies control who can read them.",
    future:
      "Test whether people can spot the category that pushed them over budget without opening a spreadsheet.",
  },
] as const;
