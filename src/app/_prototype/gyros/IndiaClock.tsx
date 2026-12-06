"use client";

import { useSyncExternalStore } from "react";

const formatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: true,
});

function subscribe(callback: () => void) {
  const timer = window.setInterval(callback, 1000);

  return () => window.clearInterval(timer);
}

function getTime() {
  return formatter.format(new Date()).toUpperCase();
}

function getServerTime() {
  return "--:--:--";
}

export default function IndiaClock() {
  const time = useSyncExternalStore(
    subscribe,
    getTime,
    getServerTime
  );

  return (
    <span>
      India - {time} IST
    </span>
  );
}
