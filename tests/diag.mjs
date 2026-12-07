// Diagnosi: avvia il gioco in Chromium e registra cosa fa il player di YouTube.
import { chromium } from "playwright";
import fs from "node:fs";

const URL = process.env.GAME_URL || "http://localhost:8000/index.html";
const OUT = "diag-out";
fs.mkdirSync(OUT, { recursive: true });

const configs = [
  { name: "telefono", viewport: { width: 393, height: 851 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2.75,
    userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36" },
  { name: "desktop", viewport: { width: 1280, height: 800 } },
];

const browser = await chromium.launch({ args: ["--no-sandbox"] });
for (const cfg of configs) {
  const { name, ...opts } = cfg;
  const ctx = await browser.newContext({ ...opts, locale: "it-IT" });
  const page = await ctx.newPage();
  const lines = [];
  const log = s => { lines.push(s); console.log(`[${name}] ${s}`); };
  page.on("console", m => log(`console.${m.type()}: ${m.text()}`));
  page.on("pageerror", e => log(`pageerror: ${e.message}`));
  page.on("requestfailed", r => log(`requestfailed: ${r.url().slice(0, 120)} ${r.failure()?.errorText}`));

  await page.goto(URL, { waitUntil: "load" });
  await page.waitForTimeout(3000);
  await page.click('#durSeg [data-v="15"]');
  await page.click('#rndSeg [data-v="5"]');
  await page.click("#go");
  for (let i = 0; i < 60; i++) {
    await page.waitForTimeout(500);
    const s = await page.evaluate(() => {
      const f = document.querySelector("#stage iframe");
      const r = f ? f.getBoundingClientRect() : null;
      return {
        gk: window.__gk ? window.__gk() : null,
        curtain: document.querySelector("#curtain").hidden ? "nascosto" : document.querySelector("#cTitle").textContent,
        diag: document.querySelector("#diag").textContent,
        time: document.querySelector("#time").textContent,
        iframe: r ? `${Math.round(r.width)}x${Math.round(r.height)}` : "nessuno",
      };
    });
    log(`t=${(i + 1) / 2}s ${JSON.stringify(s)}`);
    if (i === 11 || i === 29 || i === 59) await page.screenshot({ path: `${OUT}/${name}-${(i + 1) / 2}s.png` });
  }
  fs.writeFileSync(`${OUT}/${name}.txt`, lines.join("\n"));
  await ctx.close();
}
await browser.close();
