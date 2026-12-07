// Per ogni video: risposta oEmbed e comportamento reale nel player incorporato (errore o riproduzione).
import { chromium } from "playwright";
import fs from "node:fs";

const html = fs.readFileSync("index.html", "utf8");
const ids = [...html.matchAll(/\{id:"([\w-]{11})"/g)].map(m => m[1]);
ids.push("M7lc1UVf-VE"); // video di prova di YouTube, sicuramente incorporabile
const out = [];

for (const id of ids) {
  const r = await fetch(`https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=${id}`);
  let title = "";
  try { title = (await r.json()).title; } catch { }
  out.push(`oembed ${id} ${r.status} ${title}`);
}

const browser = await chromium.launch({ args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"] });
const page = await browser.newPage();
await page.goto("http://localhost:8000/tests/blank.html");
await page.addScriptTag({ url: "https://www.youtube.com/iframe_api" });
await page.waitForFunction(() => window.YT && window.YT.Player, null, { timeout: 20000 });
for (const id of ids) {
  const res = await page.evaluate(id => new Promise(done => {
    const d = document.createElement("div"); d.id = "p" + id.replace(/[^\w]/g, ""); document.body.appendChild(d);
    let finished = false;
    const end = v => { if (!finished) { finished = true; done(v); } };
    const p = new YT.Player(d.id, {
      width: 480, height: 270, videoId: id, playerVars: { mute: 1, playsinline: 1, origin: location.origin },
      events: {
        onReady: e => { e.target.mute(); e.target.playVideo(); },
        onStateChange: e => { if (e.data === 1) end("PLAYING dur=" + Math.round(p.getDuration())); },
        onError: e => end("ERRORE " + e.data),
      },
    });
    setTimeout(() => end("timeout stato=" + (p.getPlayerState ? p.getPlayerState() : "?")), 15000);
  }), id);
  out.push(`player ${id} ${res}`);
}
await page.screenshot({ path: "diag-out/embed.png", fullPage: false });
await browser.close();
fs.mkdirSync("diag-out", { recursive: true });
fs.writeFileSync("diag-out/embed.txt", out.join("\n"));
console.log(out.join("\n"));
