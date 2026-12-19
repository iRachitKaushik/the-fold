import { connection } from "next/server";

const cf = "rachitkaushik";
const github = "iRachitKaushik";

async function get(url: string) {
  const response = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(5500),
    headers: { "User-Agent": "TheFold-portfolio/1.0" },
  });
  if (!response.ok) throw new Error("Profile unavailable");
  return response;
}

type Rating = {
  ratingUpdateTimeSeconds: number;
  contestName: string;
  rank: number;
  newRating: number;
  oldRating: number;
};

async function history() {
  const payload = await (await get("https://codeforces.com/api/user.rating?handle=" + cf)).json();
  if (payload.status !== "OK" || !Array.isArray(payload.result) || !payload.result.length) return null;
  const rows: Rating[] = payload.result;
  const recent = rows.slice(-3).map(r => {
    if (![r.newRating, r.oldRating, r.rank, r.ratingUpdateTimeSeconds].every(Number.isFinite)) {
      throw new Error("Invalid contest");
    }
    return {
      name: r.contestName.replace("Educational Codeforces Round ", "Edu ")
        .replace("Codeforces Round ", "Round ").split(" (")[0].slice(0, 32),
      date: new Date(r.ratingUpdateTimeSeconds * 1000).toLocaleDateString("en-GB", {
        day: "numeric", month: "short", timeZone: "Asia/Kolkata",
      }),
      rating: r.newRating,
      change: r.newRating - r.oldRating,
      rank: r.rank,
    };
  });
  return { recent, contests: rows.length, peak: Math.max(...rows.map(r => r.newRating)) };
}

// Project only contribution dates and intensity. No private tokens or repository metadata.
async function calendar() {
  const html = await (await get("https://github.com/users/" + github + "/contributions")).text();
  const days = new Map<string, number>();
  for (const [tag] of html.matchAll(/<td\b[^>]*>/gi)) {
    const date = /data-date="(\d{4}-\d{2}-\d{2})"/.exec(tag)?.[1];
    const level = /data-level="([0-4])"/.exec(tag)?.[1];
    if (date && level) days.set(date, Number(level));
  }
  const result = Array.from(days, ([date, level]) => ({ date, level }))
    .sort((a, b) => a.date.localeCompare(b.date)).slice(-182);
  return result.length === 182 ? result : null;
}

async function leetcode() {
  const response = await fetch("https://leetcode.com/graphql/", {
    method: "POST",
    cache: "no-store",
    signal: AbortSignal.timeout(6500),
    headers: {
      "Content-Type": "application/json",
      "Referer": "https://leetcode.com/u/iRachitKaushik/",
    },
    body: JSON.stringify({
      query: `query Portfolio($username: String!) {
        matchedUser(username: $username) {
          submitStatsGlobal { acSubmissionNum { difficulty count } }
          userCalendar { totalActiveDays streak }
        }
      }`,
      variables: { username: "iRachitKaushik" },
    }),
  });
  if (!response.ok) return null;
  const profile = (await response.json()).data?.matchedUser;
  const rows = profile?.submitStatsGlobal?.acSubmissionNum;
  if (!Array.isArray(rows)) return null;
  const counts = Object.fromEntries(rows.map(row => [row.difficulty, row.count]));
  const { Easy, Medium, Hard, All } = counts;
  const { totalActiveDays, streak } = profile.userCalendar ?? {};
  const valid = (n: number) => Number.isSafeInteger(n) && n >= 0;
  if (![Easy, Medium, Hard, All].every(valid) || Easy + Medium + Hard !== All) return null;
  return {
    Easy, Medium, Hard,
    activeDays: valid(totalActiveDays) ? totalActiveDays : null,
    streak: valid(streak) ? streak : null,
  };
}

export async function GET() {
  await connection();
  const [rating, days, solved] = await Promise.all([
    history().catch(() => null),
    calendar().catch(() => null),
    leetcode().catch(() => null),
  ]);
  const ttl = rating && days && solved ? 3600 : 300;
  return Response.json({ rating, days, solved, updated: new Date().toISOString() }, {
    headers: { "Cache-Control": `public, max-age=60, s-maxage=${ttl}, must-revalidate` },
  });
}
