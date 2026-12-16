"use client";

import { useRef, useState } from "react";
import { contact } from "@/content/portfolioContact";
import { scrollToSection } from "@/components/motion/SmoothScroll";
import ScrollReveal from "@/components/motion/ScrollReveal";
import styles from "./about.module.css";
import ui from "./learning.module.css";

const skills = [
  { title: "Interfaces", tools: ["TypeScript", "React", "Next.js"], detail: "I use these to build The Fold and the learning interface for Mentrith." },
  { title: "Backend", tools: ["Python", "FastAPI", "PostgreSQL"], detail: "Mentrith keeps its API and practice logic in a single backend with a relational database." },
  { title: "Algorithms", tools: ["C++", "Codeforces", "LeetCode"], detail: "I practise under contest constraints, then revisit the problems I couldn’t solve independently." },
  { title: "Quality", tools: ["Vitest", "Playwright", "Axe"], detail: "I check geometry, keyboard navigation, responsive layouts and accessibility before merging portfolio changes." },
];

const resume = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Rachit Kaushik | Engineering résumé</title>
<style>
@page{size:A4;margin:18mm}body{margin:0 auto;padding:6vw;max-width:740px;font:15px/1.55 Arial,sans-serif;color:#202934}
h1{font:42px Georgia,serif;letter-spacing:-1.6px;margin:0}
h2{font:13px monospace;letter-spacing:2px;text-transform:uppercase;border-top:1px solid #adb7c2;padding-top:14px;margin:26px 0 12px}
h3{font-size:16px;margin:16px 0 4px}p{margin:6px 0}a{color:#224563;overflow-wrap:anywhere}
@media print{body{padding:0;font-size:10.5pt}a{color:inherit}h1{font-size:30pt}h2{margin-top:18px}}
</style></head><body>
<h1>Rachit Kaushik</h1><p>Software development · Applied AI · India</p>
<p><a href="mailto:${contact.email}">${contact.email}</a> · <a href="https://rachitkaushik.engineer">rachitkaushik.engineer</a><br>
<a href="${contact.github}">GitHub / iRachitKaushik</a> · <a href="${contact.linkedin}">LinkedIn / irachitkaushik</a></p>
<h2>Profile</h2><p>B.Tech student in Computer Science and Engineering (AI &amp; ML). I build web applications and learning tools, with a focus on accessible interfaces and testable software.</p>
<h2>Selected projects</h2>
<h3>Mentrith · In development</h3>
<p>Building an adaptive platform for data structures and algorithms practice. The design distinguishes guided attempts from independent solves to inform future review. Next.js, TypeScript, FastAPI and PostgreSQL.</p>
<h3><a href="https://spend-wise-theta-eosin.vercel.app/">SpendWise</a> · Personal finance</h3>
<p>Built a web application for tracking income and expenses, savings goals and recurring payments. Designed a sample overview that explains the product before account creation.</p>
<h3><a href="https://rachitkaushik.engineer">The Fold</a> · Interactive portfolio</h3>
<p>Built a responsive Next.js portfolio with animated graphics, reduced-motion support and an automated workflow for unit, browser and accessibility testing.</p>
<h2>Technical skills</h2><p>C++, Python, TypeScript, SQL · React, Next.js, FastAPI, PostgreSQL · Git, GitHub Actions, Vitest, Playwright</p>
<h2>Competitive programming</h2>
<p><a href="https://codeforces.com/profile/rachitkaushik">Codeforces / rachitkaushik</a> · <a href="https://leetcode.com/u/iRachitKaushik/">LeetCode / iRachitKaushik</a></p>
</body></html>`;

function downloadResume() {
  const url = URL.createObjectURL(new Blob([resume], { type: "text/html;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "Rachit-Kaushik-Resume.html";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function Console() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [reply, setReply] = useState("Try work, coding, lab, contact or resume.");
  function run(input: string) {
    const cmd = input.trim().toLowerCase();
    if (["home", "coding", "about", "work", "lab", "learning", "contact"].includes(cmd)) {
      dialog.current?.close();
      scrollToSection("#" + cmd);
    } else if (cmd === "resume") downloadResume();
    else if (cmd === "clear") setReply("");
    else if (cmd === "fold" || cmd === "rk") setReply("╲    ╱╲    ╱\n ╲  ╱  ╲  ╱\n  ╲╱ RK ╲╱\n\nYou found the fold.");
    else setReply((cmd === "help" ? "" : "Unknown command. ") + "home · coding · about · work · lab · learning · contact · resume · clear");
  }
  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()}>Open terminal</button>
      <dialog className={ui.terminal} ref={dialog} aria-label="Portfolio terminal" data-lenis-prevent>
        <button type="button" onClick={() => dialog.current?.close()}>Close ×</button>
        <output aria-live="polite">{reply}</output>
        <form onSubmit={event => {
          event.preventDefault();
          const form = event.currentTarget;
          run(String(new FormData(form).get("command")));
          form.reset();
        }}>
          <label htmlFor="fold-command">rk $</label>
          <input id="fold-command" name="command" autoComplete="off" placeholder="help" maxLength={48} />
          <button type="submit">Run</button>
        </form>
      </dialog>
    </>
  );
}

export default function About() {
  const [selected, setSelected] = useState(0);
  const focus = skills[selected];
  return (
    <ScrollReveal>
      <section id="about" tabIndex={-1} className={styles.section} aria-labelledby="about-title">
        <div className={styles.index} data-reveal-index data-reveal="text">
          <span>01 / ABOUT</span><span>RACHIT KAUSHIK</span>
        </div>
        <div className={styles.statement}>
          <h2 id="about-title" data-reveal-title>
            <span data-title-line="normal"><span data-title-inner>I build to understand.</span></span>
            <span data-title-line="muted"><span data-title-inner>I learn to create.</span></span>
          </h2>
        </div>
        <div className={styles.details}>
          <div className={styles.focus}>
            <span>TECHNICAL SKILLS</span>
            <div className={ui.controls} role="group" aria-label="Technical skills">
              {skills.map((item, i) => (
                <button type="button" key={item.title} onClick={() => setSelected(i)}
                  aria-pressed={selected === i}>{item.title}</button>
              ))}
            </div>
            <div aria-live="polite">
              <div className={ui.pathway} key={focus.title}>
                {focus.tools.map(tool => <span key={tool}>{tool}</span>)}
              </div>
              <p className={ui.note}>{focus.detail}</p>
            </div>
          </div>
          <div className={styles.description}>
            <p>I’m Rachit Kaushik, a computer science student in India studying AI and machine learning. I write C++ for contests and build web apps with TypeScript and Python.</p>
            <p>Right now I’m working on Mentrith. It started with a question from my own practice. If I solve a problem with a hint today, can I solve it on my own next week?</p>
            <div className={ui.utility}>
              <button type="button" onClick={downloadResume}>Download résumé (HTML) ↓</button>
              <Console />
            </div>
          </div>
        </div>
      </section>
    </ScrollReveal>
  );
}
