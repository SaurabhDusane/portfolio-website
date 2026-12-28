"use client";

import { useEffect } from "react";
import { track } from "@/lib/analytics";
import { personalInfo } from "@/data/personal";

const SITES: [RegExp, string][] = [
  [/(^|\.)github\.com$/, "GitHub"],
  [/(^|\.)medium\.com$/, "Medium"],
  [/(^|\.)linkedin\.com$/, "LinkedIn"],
  [/(^|\.)(x|twitter)\.com$/, "X"],
];

/**
 * One listener for the whole site: records resume downloads and clicks out to
 * GitHub, the blog, Medium, LinkedIn and X, without touching every link component.
 */
export default function TrackClicks() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!(a instanceof HTMLAnchorElement)) return;
      const url = new URL(a.href, location.href);
      const page = location.pathname;
      if (url.origin === location.origin) {
        if (/^\/resume[\w-]*\.pdf$/.test(url.pathname)) track("Resume download", { page });
        return;
      }
      if (!/^https?:$/.test(url.protocol)) return;
      const site =
        url.origin === personalInfo.blog
          ? personalInfo.blogName
          : (SITES.find(([re]) => re.test(url.hostname))?.[1] ?? url.hostname);
      track("Outbound click", { site, page });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
