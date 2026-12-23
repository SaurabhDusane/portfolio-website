#!/usr/bin/env node
/**
 * Make the resume PDFs from the built resume pages (run `npm run build` first).
 *
 *   /resume          → public/resume.pdf
 *   /resume/<focus>  → public/resume-<focus>.pdf   (see data/resume.ts)
 *
 *   npm run resume:pdfs    remake the PDFs whose page changed, and save them
 *   npm run check:resume   only check that every resume fits on one page (CI)
 *
 * After a change reaches main, .github/workflows/resume-pdfs.yml runs the first
 * one and commits the result, so the PDFs never need remaking by hand.
 * data/resume-pdfs.json records what each PDF was made from: a page whose
 * content and resume styles haven't changed keeps its PDF, and its date.
 */
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { createHash } from "node:crypto";
import { chromium } from "playwright";

const CHECK = process.argv.includes("--check");
const OUT = path.resolve("out");
const PUBLIC = path.resolve("public");
const RECORD = path.resolve("data/resume-pdfs.json");
const TYPES = { ".html": "text/html", ".js": "application/javascript", ".css": "text/css", ".woff2": "font/woff2" };
const sha = (data) => createHash("sha256").update(data).digest("hex").slice(0, 16);

if (!fs.existsSync(path.join(OUT, "resume.html"))) {
  console.error("No ./out/resume.html. Run `npm run build` first.");
  process.exit(1);
}

const focusDir = path.join(OUT, "resume");
const focuses = fs.existsSync(focusDir)
  ? fs.readdirSync(focusDir).filter((f) => f.endsWith(".html")).map((f) => f.slice(0, -5)).sort()
  : [];
const resumes = [
  { route: "/resume", pdf: "resume.pdf" },
  ...focuses.map((f) => ({ route: `/resume/${f}`, pdf: `resume-${f}.pdf` })),
];

const server = http
  .createServer((req, res) => {
    const p = path.join(OUT, decodeURIComponent(req.url.split("?")[0]));
    const file = [p, `${p}.html`].find((c) => c.startsWith(OUT) && fs.statSync(c, { throwIfNoEntry: false })?.isFile());
    res.writeHead(file ? 200 : 404, { "content-type": TYPES[path.extname(file ?? "")] ?? "application/octet-stream" });
    return file ? fs.createReadStream(file).pipe(res) : res.end();
  })
  .listen(0);
const base = `http://localhost:${server.address().port}`;

const before = fs.existsSync(RECORD) ? JSON.parse(fs.readFileSync(RECORD, "utf8")) : {};
const record = {};
const problems = [];
const browser = await chromium.launch();

for (const { route, pdf } of resumes) {
  const page = await browser.newPage({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto(base + route, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  // What the PDF depends on: the resume's content, its links and its styles.
  const source = await page.evaluate(() => {
    const article = document.querySelector("article.resume");
    if (!article) return null;
    const rules = [];
    const collect = (list, inResumeRule) => {
      for (const rule of list) {
        const mine = inResumeRule || (rule.selectorText ?? "").includes(".resume");
        if (rule.cssRules?.length) collect(rule.cssRules, mine);
        if (mine) rules.push(rule.cssText);
      }
    };
    for (const sheet of document.styleSheets) collect(sheet.cssRules, false);
    return [article.outerHTML, ...rules].join("\n");
  });
  if (!source) {
    problems.push(`${route} has no resume on it.`);
    continue;
  }
  const bytes = await page.pdf({ format: "Letter", preferCSSPageSize: true, tagged: true });
  await page.close();

  const pages = (bytes.toString("latin1").match(/\/Type\s*\/Page\b/g) ?? []).length;
  if (pages !== 1) {
    problems.push(`${route} prints on ${pages} pages. Shorten something in data/ so it fits on one.`);
    continue;
  }

  const file = path.join(PUBLIC, pdf);
  const content = sha(source);
  const current = fs.existsSync(file) ? sha(fs.readFileSync(file)) : null;
  const fresh = before[pdf]?.content === content && before[pdf]?.file === current;
  if (fresh) {
    record[pdf] = before[pdf];
    console.log(`✓ ${pdf}: one page, up to date`);
  } else if (CHECK) {
    console.log(`✓ ${pdf}: one page; it will be remade after this reaches main`);
  } else {
    fs.writeFileSync(file, bytes);
    record[pdf] = { content, file: sha(bytes) };
    console.log(`✓ ${pdf}: remade from ${route}`);
  }
}
await browser.close();
server.close();

if (problems.length) {
  console.error(`\n✗ ${problems.join("\n✗ ")}`);
  process.exit(1);
}
if (!CHECK) {
  // A version removed from data/resume.ts takes the PDF this script made for it along.
  for (const pdf of Object.keys(before)) {
    if (!record[pdf]) {
      fs.rmSync(path.join(PUBLIC, pdf), { force: true });
      console.log(`✓ ${pdf}: removed, its page is gone`);
    }
  }
  fs.writeFileSync(RECORD, `${JSON.stringify(record, null, 2)}\n`);
}
