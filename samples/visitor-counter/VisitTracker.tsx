"use client";

import {useEffect} from "react";
import {HOUR_MS, istanbulDay} from "./istanbul-time";

const LAST_VISIT_KEY = "davetie:last-visit";

/**
 * Counts a browser once per hour. It only remembers the time of its last count,
 * nothing that identifies it. Placed on sales pages, never on invitations.
 */
export default function VisitTracker() {
  useEffect(() => {
    const now = Date.now();
    let last: number;
    try {
      last = Number(localStorage.getItem(LAST_VISIT_KEY)) || 0;
      if (Math.floor(last / HOUR_MS) === Math.floor(now / HOUR_MS)) return;
      localStorage.setItem(LAST_VISIT_KEY, String(now));
    } catch {
      // Without storage every page view would count again, so count nothing.
      return;
    }

    void fetch("/api/visits", {
      method: "POST",
      headers: {"content-type": "application/json"},
      body: JSON.stringify({
        zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        newToday: istanbulDay(last) !== istanbulDay(now),
      }),
      keepalive: true,
    }).catch(() => {});
  }, []);

  return null;
}
