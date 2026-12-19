"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import ScrollReveal from "@/components/motion/ScrollReveal";
import styles from "./learning.module.css";

const areas = [
  {
    title: "Computer Science",
    topics: [
      "Data Structures",
      "Algorithms",
      "Object-Oriented Programming",
      "Database Management",
    ],
    description:
      "Developing a strong foundation in computational thinking, problem solving and efficient algorithms.",
  },
  {
    title: "Software Engineering",
    topics: [
      "Python",
      "C++",
      "Java",
      "Git",
      "Web Development",
    ],
    description:
      "Learning to build reliable, maintainable software through practical implementation and experimentation.",
  },
  {
    title: "Artificial Intelligence",
    topics: [
      "Mathematics",
      "Machine Learning",
      "Deep Learning",
      "Intelligent Systems",
    ],
    description:
      "Exploring the mathematical and computational foundations of intelligent software.",
  },
  {
    title: "Product Engineering",
    topics: [
      "System Design",
      "Research",
      "Product Development",
      "Experimentation",
    ],
    description:
      "Turning ideas into useful products through research, iterative development and continuous improvement.",
  },
];

export default function Learning() {
  const [active, setActive] =
    useState<number | null>(null);

  return (
    <ScrollReveal>
      <section
        id="learning"
        className={styles.section}
        aria-labelledby="learning-title"
      >
        <div
          className={styles.index} data-reveal-index
          data-reveal="text"
        >
          <span>04 / LEARNING</span>
          <span>CONTINUOUS DEVELOPMENT</span>
        </div>

        <div
          className={styles.statement}
        >
          <h2 id="learning-title" data-reveal-title>
<span data-title-line="normal"><span data-title-inner>Never finished.</span></span>
<span data-title-line="muted"><span data-title-inner>Always evolving.</span></span>
</h2>
        </div>

        <div className={styles.list}>
          {areas.map((area, i) => {
            const expanded = active === i;

            return (
              <article
                key={area.title}
                className={styles.area}
                data-expanded={expanded}
                data-reveal="text"
              >
                <h3>
                  <button
                    type="button"
                    className={styles.trigger}
                    aria-expanded={expanded}
                    aria-controls={`learning-panel-${i}`}
                    onClick={() =>
                      setActive(expanded ? null : i)
                    }
                  >
                    <span className={styles.number}>
                      {String(i + 1).padStart(2, "0")}
                    </span>

                    <span className={styles.title}>
                      {area.title}
                    </span>

                    <span
                      className={styles.symbol}
                      aria-hidden="true"
                    >
                      +
                    </span>
                  </button>
                </h3>

                <div
                  id={`learning-panel-${i}`}
                  className={styles.panel}
                  aria-hidden={!expanded}
                >
                  <div className={styles.panelInner}>
                    <div className={styles.content}>
                      <p>{area.description}</p>

                      <ul className={styles.topics}>
                        {area.topics.map(topic => (
                          <li key={topic}>{topic}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div
          className={styles.endnote}
          data-reveal="text"
        >
          LEARNING THROUGH BUILDING.
        </div>
      </section>
    </ScrollReveal>
  );
}

// Snapshot of the public profiles. Keep the date with the displayed figures.
const savedRounds = [
  { date: "11 Dec", name: "Round 1140", rating: 402, change: 402, rank: 9479 },
  { date: "14 Dec", name: "Edu 197", rating: 702, change: 300, rank: 5567 },
  { date: "15 Dec", name: "Round 1141", rating: 1016, change: 314, rank: 2158 },
];
const snapshot = { Easy: 87, Medium: 28, Hard: 1, activeDays: 79, streak: 37 };
const formatCount = new Intl.NumberFormat("en-US");
function useChartEntrance() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    const target = root?.querySelector<HTMLElement | SVGElement>("[data-chart]");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (!target || reduced.matches || !("IntersectionObserver" in window)) return;

    // Do not replay an entrance on an already visible chart or after a data refresh.
    if (target.getBoundingClientRect().top < innerHeight) return;
    let animation: Animation | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (reduced.matches || document.querySelector('[data-render-state="paused"]')) return;
      const ring = target.getAttribute("data-chart") === "ring";
      animation = target.animate(ring
        ? [{ opacity: 0, transform: "scale(.94)" }, { opacity: 1, transform: "scale(1)" }]
        : [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0)" }],
        { duration: 640, easing: "cubic-bezier(.22,1,.36,1)" });
    }, { rootMargin: "36px 0px" });
    const finish = () => animation?.cancel();
    observer.observe(target);
    reduced.addEventListener("change", finish);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", finish);
      finish();
    };
  }, []);
  return ref;
}

function RatingHistory({ data }: { data: Activity | null }) {
  const rounds = data?.rating?.recent ?? savedRounds;
  const peak = data?.rating?.peak ?? 1016;
  const ceiling = Math.max(1200, ...rounds.map(r => r.rating + 120));
  const floor = Math.min(0, ...rounds.map(r => r.rating));
  const points = rounds.map(({ rating }, i) => ({
    x: rounds.length > 1 ? 16 + 368 * i / (rounds.length - 1) : 200,
    y: 95 - (rating - floor) * 90 / (ceiling - floor),
  }));
  const trend = points.map(({ x, y }) => x + "," + y).join(" ");
  const ref = useChartEntrance();
  const [choice, setSelected] = useState<number | null>(null);
  const selected = Math.min(choice ?? rounds.length - 1, rounds.length - 1);
  const round = rounds[selected];

  return (
    <div className={styles.profile} ref={ref}>
      <a className={styles.profileLink} href="https://codeforces.com/profile/rachitkaushik"
        target="_blank" rel="noopener noreferrer">
        Codeforces <small>@rachitkaushik ↗</small>
      </a>
      <div className={styles.plot}>
        <div className={styles.chartReadout}>
          <strong aria-hidden="true">
            {formatCount.format(round.rating)}
          </strong>
          <span>{round.name} · {round.change >= 0 ? "+" : ""}{round.change}<br />Rank #{formatCount.format(round.rank)}</span>
        </div>
        <div className={styles.chartFrame} data-chart="rating">
        <svg className={styles.curve} viewBox="0 0 400 100" preserveAspectRatio="none"
          aria-hidden="true">
          <defs>
            <linearGradient id="fold-rating-fill" x1="0" x2="0" y1="0" y2="1">
              <stop stopColor="#bcd2ee" stopOpacity=".22" />
              <stop offset="1" stopColor="#bcd2ee" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[15, 50, 85].map(y => (
            <line key={y} x1="0" x2="400" y1={y} y2={y} stroke="#303030" strokeDasharray="2 5" />
          ))}
          <g>
            <polygon points={"16,100 " + trend + " 384,100"} fill="url(#fold-rating-fill)" />
            <polyline points={trend} stroke="#c6d8ee" strokeWidth="2" fill="none" />
          </g>
        </svg>
        {points.map(({ x, y }, i) => (
          <i key={x} aria-hidden="true" data-selected={selected === i}
            style={{ left: x / 4 + "%", top: y + "%" }} />
        ))}
        </div>
        <div className={styles.rounds} style={{ gridTemplateColumns: "repeat(" + rounds.length + ", 1fr)" }} role="group" aria-label="Contest rating history">
          {rounds.map((item, i) => (
            <button type="button" key={item.date + item.name + i} aria-pressed={selected === i}
              aria-label={item.date + ", " + item.name + ", rating " + item.rating + ", rank " + item.rank}
              onClick={() => setSelected(i)}>
              {item.date}
            </button>
          ))}
        </div>
      </div>
      <div className={styles.summary}>
        <span>Rating {formatCount.format(rounds[rounds.length - 1].rating)}</span>
        <span>{data?.rating?.contests ?? rounds.length} rated contests</span>
        <span>Peak {formatCount.format(peak)}</span>
      </div>
    </div>
  );
}

function SolvedProblems({ solved }: { solved: Activity["solved"] }) {
  const stats = solved ?? snapshot;
  const levels = [
    { name: "Easy", count: stats.Easy, color: "#e2e9f3" },
    { name: "Medium", count: stats.Medium, color: "#95abc5" },
    { name: "Hard", count: stats.Hard, color: "#d8ae76" },
  ];
  const total = levels.reduce((sum, item) => sum + item.count, 0);
  const ref = useChartEntrance();
  const [selected, setSelected] = useState<number | null>(null);
  const active = selected === null ? null : levels[selected];
  const count = active?.count ?? total;

  return (
    <div className={styles.profile} ref={ref}>
      <a className={styles.profileLink} href="https://leetcode.com/u/iRachitKaushik/"
        target="_blank" rel="noopener noreferrer">
        LeetCode <small>@iRachitKaushik ↗</small>
      </a>
      <div className={styles.solves}>
        <div className={styles.dial} aria-hidden="true">
          <svg data-chart="ring" viewBox="0 0 200 200" fill="none" strokeWidth="11">
            <circle cx="100" cy="100" r="89" stroke="#222" />
            {levels.map((level, i) => {
              const start = levels.slice(0, i).reduce((sum, d) => sum + d.count, 0);
              const length = level.count;
              return (
                <circle key={level.name} cx="100" cy="100" r="89" pathLength={total || 1}
                  transform="rotate(-90 100 100)" stroke={level.color}
                  strokeDasharray={Math.max(0, length - 0.35) + " " + total}
                  strokeDashoffset={-start} opacity={!active || active === level ? 1 : 0.18} />
              );
            })}
          </svg>
          <strong>{count}</strong>
          <span className={styles.dialLabel}>{active?.name ?? "Solved"}</span>
        </div>
        <div className={styles.breakdown} role="group" aria-label="Problems solved by difficulty">
          {levels.map((level, i) => (
            <button key={level.name} type="button" aria-pressed={selected === i}
              style={{ "--swatch": level.color } as CSSProperties}
              onClick={() => setSelected(selected === i ? null : i)}>
              {level.name} <b>{level.count}</b>
            </button>
          ))}
        </div>
      </div>
      <div className={styles.summary}>
        <span>{total} solved</span>
        {stats.activeDays !== null && <span>{stats.activeDays} active days</span>}
        {stats.streak !== null && <span>{stats.streak}-day best streak</span>}
      </div>
    </div>
  );
}

type Day = { date: string; level: number };
type Activity = {
  updated: string;
  solved: { Easy: number; Medium: number; Hard: number; activeDays: number | null; streak: number | null } | null;
  ratingAt?: string;
  solvedAt?: string;
  days: Day[] | null;
  rating: { recent: typeof savedRounds; peak: number; contests: number } | null;
};

function Calendar({ days }: { days: Day[] }) {
  const ref = useChartEntrance();
  const [index, setIndex] = useState<number | null>(null);
  const visible = days.slice(days.findIndex(day => new Date(day.date).getUTCDay() === 0));
  const last = visible.length - 1;
  const activeDays = visible.filter(d => d.level > 0).length;
  const hovered = visible[Math.min(last, index ?? last)];
  const dateLabel = (day: Day) => new Date(day.date).toLocaleDateString("en-GB", {
    timeZone: "UTC", month: "short", day: "numeric", year: "numeric",
  });
  const levels = ["No activity", "Low", "Moderate", "High", "Very high"];
  return (
    <div className={styles.calendar} style={{ minHeight: "clamp(300px, 24vw, 360px)" }} ref={ref}>
      <div className={styles.codingHeading}>
        <a href="https://github.com/iRachitKaushik" target="_blank" rel="noopener noreferrer">
          GitHub ↗
        </a>
        <small>
          <span style={{ whiteSpace: "nowrap" }}>{activeDays} active days</span>{" · "}
          <span style={{ whiteSpace: "nowrap" }}>{dateLabel(visible[0])} – {dateLabel(visible[last])}</span>
        </small>
      </div>
      <div data-chart="calendar" className={styles.weeks} aria-hidden="true" onPointerLeave={e => { if (e.pointerType === "mouse") setIndex(null); }}>
        {visible.map((day, i) => (
          <span key={day.date} data-level={day.level}
            onPointerEnter={() => setIndex(i)} onClick={() => setIndex(i)} />
        ))}
      </div>
      <div className={styles.legend}>
        <span>{index === null ? "Public contributions" : dateLabel(hovered) + " · " + levels[hovered.level]}</span>
        <span>Less <i /> <i /> <i /> <i /> <i /> More</span>
      </div>
      <input type="range" min="0" max={last} value={Math.min(last, index ?? last)}
        aria-label="Inspect GitHub activity by day"
        aria-valuetext={dateLabel(hovered) + " " + levels[hovered.level]}
        onChange={event => setIndex(Number(event.target.value))} />
    </div>
  );
}

export function CodingActivity() {
  const [data, setData] = useState<Activity | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    let pending = false;
    let nextCheck = 0;
    async function refresh() {
      if (pending || document.hidden || Date.now() < nextCheck) return;
      pending = true;
      nextCheck = Date.now() + 300_000;
      try {
        const response = await fetch("/api/activity", {
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]),
        });
        if (!response.ok) return;
        const result: Activity = await response.json();
        if (!result?.updated || controller.signal.aborted) return;
        if (result.rating && result.solved && result.days) nextCheck = Date.now() + 3600_000;
        setData(previous => ({
          ...result,
          days: result.days ?? previous?.days ?? null,
          rating: result.rating ?? previous?.rating ?? null,
          solved: result.solved ?? previous?.solved ?? null,
          ratingAt: result.rating ? result.updated : previous?.ratingAt,
          solvedAt: result.solved ? result.updated : previous?.solvedAt,
        }));
      } catch {
        // Keep the last successful values and their original timestamps.
      } finally {
        pending = false;
      }
    }
    void refresh();
    const timer = window.setInterval(refresh, 300_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  function checked(platform: string, timestamp?: string) {
    const stamp = timestamp ?? "2026-12-16";
    const label = new Date(stamp).toLocaleDateString("en-GB", {
      day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata",
    });
    return <time dateTime={stamp}>{platform} {timestamp ? "checked" : "snapshot"} · {label}</time>;
  }
  return (
    <section className={styles.coding} id="coding" aria-labelledby="coding-title">
      <div className={styles.codingHeading}>
        <h2 id="coding-title">Competitive programming</h2>
        {checked("Codeforces", data?.ratingAt)}
      </div>
      <div className={styles.profiles}>
        <RatingHistory data={data} />
        <SolvedProblems solved={data?.solved ?? null} />
      </div>
      <p className={styles.note} style={{ textAlign: "right" }}>
        {checked("LeetCode", data?.solvedAt)}
      </p>
      {data?.days?.length ? <Calendar days={data.days} /> : (
        <div className={styles.calendar} style={{ minHeight: "clamp(300px, 24vw, 360px)" }}>
          <a href="https://github.com/iRachitKaushik" target="_blank" rel="noopener noreferrer">
            View GitHub activity ↗
          </a>
        </div>
      )}
    </section>
  );
}
