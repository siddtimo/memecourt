// MemeCourt ⚖️ — the internet's pettiest courtroom.
// Memes go on trial. The jury votes. Judge Giggles delivers the verdict.
const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = process.env.VERCEL ? "/tmp/db.json" : path.join(__dirname, "data", "db.json");

app.use(express.json({ limit: "100kb" }));
app.use(express.static(path.join(__dirname, "public")));

// ---------- tiny JSON database (zero-config, swap for Postgres later) ----------
const SEED = [
  { title: "The Group Project Ghost", defendant: "That One Teammate", caption: "Me presenting the project I did alone while my team watches like it's a Netflix premiere 🍿", image: "", funny: 128, guilty: 14 },
  { title: "Monday Morning Villain Arc", defendant: "My Alarm Clock", caption: "Snoozed 7 times. Still somehow the victim in this story 😭", image: "", funny: 96, guilty: 31 },
  { title: "Wi-Fi Betrayal at 99%", defendant: "Hostel Wi-Fi", caption: "Download stopped at 99%. The last 1% is my villain origin story 💀", image: "", funny: 154, guilty: 9 },
  { title: "Mom Said 'We Have Food at Home'", defendant: "Fridge Leftovers", caption: "Day 4 of the same dal. We are in a committed relationship now 🍛", image: "", funny: 87, guilty: 22 },
  { title: "Exam Hall Telepathy", defendant: "My Brain", caption: "Studied everything except the one chapter that came. Every. Single. Time. 📚", image: "", funny: 141, guilty: 18 },
  { title: "The '5 Minutes Away' Lie", defendant: "Best Friend", caption: "'5 mins away' — sent from bed, 40 minutes ago, still in pyjamas 🛌", image: "", funny: 112, guilty: 27 },
];

function loadDB() {
  if (fs.existsSync(DB_PATH)) {
    try { return JSON.parse(fs.readFileSync(DB_PATH, "utf8")); } catch { /* reseed */ }
  }
  const db = {
    cases: SEED.map((s, i) => ({
      id: crypto.randomUUID(),
      ...s,
      createdAt: new Date(Date.now() - (SEED.length - i) * 36e5).toISOString(),
      voters: {},
    })),
  };
  saveDB(db);
  return db;
}
function saveDB(db) {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}
let db = loadDB();

// ---------- Judge Giggles: a very serious, totally rule-based humor engine ----------
const VERDICTS = {
  acquitted: [
    "ACQUITTED! This meme is so funny the court laughed through the entire hearing. Case dismissed, snacks for everyone. 🎉",
    "NOT GUILTY. The jury is still giggling. Defendant walks free with a standing ovation. 👏",
    "ACQUITTED with honours. This meme shall be framed in the Hall of Fame. 🖼️",
  ],
  guilty: [
    "GUILTY of first-degree cringe. Sentence: 30 days of dad jokes and no Wi-Fi after 10 PM. 💀",
    "GUILTY. The courtroom groaned in unison. Defendant must apologise to the group chat. 📱",
    "GUILTY. Even the court stenographer stopped typing out of second-hand embarrassment. 😬",
  ],
  hung: [
    "HUNG JURY. Half the court is laughing, half is cringing. A retrial is scheduled after lunch. 🍔",
    "DEADLOCKED. Judge Giggles needs a coffee before deciding this one. ☕",
  ],
  pending: [
    "The jury is still deliberating… cast your vote to tip the scales of justice. ⚖️",
  ],
};

function judge(c) {
  const total = c.funny + c.guilty;
  // caption spice: emojis, relatability words, punchiness
  const spice =
    (c.caption.match(/\p{Emoji_Presentation}/gu) || []).length * 4 +
    (/\b(me|mom|exam|wifi|wi-fi|monday|friend|brain|home)\b/i.test(c.caption) ? 12 : 0) +
    Math.max(0, 20 - Math.abs(c.caption.length - 70) / 4);
  const juryScore = total ? (c.funny / total) * 100 : 50;
  const humorScore = Math.round(Math.min(100, juryScore * 0.8 + spice * 0.5));
  let status = "pending";
  if (total >= 5) status = juryScore >= 60 ? "acquitted" : juryScore <= 40 ? "guilty" : "hung";
  const pool = VERDICTS[status];
  const verdict = pool[parseInt(c.id.replace(/\D/g, "").slice(0, 4) || "0", 10) % pool.length];
  return { status, humorScore, verdict, totalVotes: total };
}
const present = (c) => ({ ...c, voters: undefined, ...judge(c) });

// ---------- API ----------
app.get("/api/health", (_req, res) => res.json({ ok: true, court: "in session ⚖️" }));

app.get("/api/cases", (req, res) => {
  let cases = db.cases.map(present);
  const q = (req.query.q || "").toLowerCase();
  if (q) cases = cases.filter((c) => (c.title + c.caption + c.defendant).toLowerCase().includes(q));
  if (req.query.status) cases = cases.filter((c) => c.status === req.query.status);
  const sort = req.query.sort || "new";
  cases.sort((a, b) =>
    sort === "funny" ? b.funny - a.funny :
    sort === "score" ? b.humorScore - a.humorScore :
    sort === "controversial" ? Math.abs(50 - (b.funny / (b.totalVotes || 1)) * 100) - Math.abs(50 - (a.funny / (a.totalVotes || 1)) * 100) :
    new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ cases });
});

app.post("/api/cases", (req, res) => {
  const { title, defendant, caption, image } = req.body || {};
  if (!title?.trim() || !caption?.trim())
    return res.status(400).json({ error: "A case needs a title and a caption, counsellor." });
  if (image && !/^https?:\/\//.test(image))
    return res.status(400).json({ error: "Image must be an http(s) URL." });
  const c = {
    id: crypto.randomUUID(),
    title: title.trim().slice(0, 90),
    defendant: (defendant || "Anonymous Meme").trim().slice(0, 60),
    caption: caption.trim().slice(0, 280),
    image: image || "",
    funny: 0, guilty: 0, voters: {},
    createdAt: new Date().toISOString(),
  };
  db.cases.unshift(c); saveDB(db);
  res.status(201).json({ case: present(c) });
});

app.post("/api/cases/:id/vote", (req, res) => {
  const { vote, voterId } = req.body || {};
  if (!["funny", "guilty"].includes(vote) || !voterId)
    return res.status(400).json({ error: "Vote must be 'funny' or 'guilty' with a voterId." });
  const c = db.cases.find((x) => x.id === req.params.id);
  if (!c) return res.status(404).json({ error: "Case not found. It may have escaped custody." });
  const prev = c.voters[voterId];
  if (prev === vote) return res.json({ case: present(c), note: "Vote already counted." });
  if (prev) c[prev]--;               // changing your mind? allowed, this is a chill court
  c[vote]++; c.voters[voterId] = vote;
  saveDB(db);
  res.json({ case: present(c) });
});

app.get("/api/leaderboard", (_req, res) => {
  const cases = db.cases.map(present);
  res.json({
    hallOfFame: [...cases].sort((a, b) => b.humorScore - a.humorScore).slice(0, 5),
    wallOfShame: [...cases].sort((a, b) => b.guilty - a.guilty).slice(0, 5),
  });
});

app.get("/api/daily", (_req, res) => {
  // deterministic "Case of the Day" — same for everyone, changes at midnight
  const day = Math.floor(Date.now() / 864e5);
  const c = db.cases[day % db.cases.length];
  res.json({ case: c ? present(c) : null });
});

app.get("/api/stats", (_req, res) => {
  const cases = db.cases.map(present);
  res.json({
    totalCases: cases.length,
    totalVotes: cases.reduce((s, c) => s + c.totalVotes, 0),
    acquitted: cases.filter((c) => c.status === "acquitted").length,
    guilty: cases.filter((c) => c.status === "guilty").length,
    avgHumor: cases.length ? Math.round(cases.reduce((s, c) => s + c.humorScore, 0) / cases.length) : 0,
  });
});

app.listen(PORT, () => console.log(`⚖️  MemeCourt is in session → http://localhost:${PORT}`));
