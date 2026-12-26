<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=12,20,27&height=200&section=header&text=MemeCourt%20%E2%9A%96%EF%B8%8F&fontSize=64&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=Memes%20go%20on%20trial.%20You%20are%20the%20jury.&descAlignY=58" width="100%" />

[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-ff5ca8?style=for-the-badge)](#-contributing)

**The internet's pettiest courtroom.** File a case against a meme, let the jury vote 😂 *Funny* or 💀 *Guilty*, and watch **Judge Giggles** — a totally serious, rule-based humor engine — deliver the verdict.

</div>

---

## 📸 What it looks like

> Dark, courtroom-meets-arcade UI: a gold-bordered **⭐ Case of the Day** spotlight, live courtroom stats, a case-filing form, **🏆 Hall of Fame** / **💀 Wall of Shame** leaderboards, and a grid of meme case cards — each with a humor-score meter, Judge Giggles' written verdict, and big 😂/💀 jury buttons.

*(Run it locally and drop your own screenshot here — `docs/screenshot.png`.)*

## ✨ Features

- 📜 **File a case** — title, defendant, caption, optional meme image URL
- 🗳️ **Jury voting** — 😂 Funny vs 💀 Guilty, one vote per juror (change your mind anytime, this is a chill court)
- 👨‍⚖️ **Judge Giggles** — humor score (0–100) from jury ratio + caption "spice" (emojis, relatability, punchiness), with rotating written verdicts: *Acquitted 🎉 / Guilty 💀 / Hung Jury 🤔 / Deliberating ⏳*
- ⭐ **Case of the Day** — deterministic daily spotlight, same for everyone, rotates at midnight
- 🏆 **Leaderboards** — Hall of Fame (funniest) & Wall of Shame (most guilty votes)
- 🔍 **Search, filter & sort** — by verdict, votes, humor score, or most controversial
- 📊 **Live courtroom stats** — cases, votes, acquittals, average humor
- 🌱 **Seeded & zero-config** — 6 relatable starter cases, JSON-file database, no signup, no API keys

## 🏗️ Architecture

```mermaid
flowchart LR
    subgraph Client["🖥️ Browser (Vanilla JS)"]
        UI["Case cards · Jury buttons<br/>Leaderboards · Search"]
    end
    subgraph Server["⚙️ Node + Express"]
        API["REST API<br/>/api/cases · /vote<br/>/leaderboard · /daily · /stats"]
        JUDGE["👨‍⚖️ Judge Giggles<br/>humor-scoring engine"]
        DB[("🗄️ JSON DB<br/>data/db.json")]
    end
    UI -->|fetch JSON| API
    API --> JUDGE
    API <--> DB
    JUDGE -->|verdict + score| API
```

## 🚀 Quick start

```bash
git clone https://github.com/siddtimo/memecourt.git
cd memecourt
npm install
npm start          # → http://localhost:3000
```

That's it. No database setup, no `.env`, no build step. (`npm run dev` for auto-reload.)

## 🔌 API

| Method | Endpoint | What it does |
|---|---|---|
| `GET` | `/api/health` | Is the court in session? |
| `GET` | `/api/cases?q=&sort=new\|funny\|score\|controversial&status=` | List / search / sort cases |
| `POST` | `/api/cases` | File a case `{title, defendant, caption, image?}` |
| `POST` | `/api/cases/:id/vote` | Jury vote `{vote: "funny"\|"guilty", voterId}` |
| `GET` | `/api/leaderboard` | Hall of Fame + Wall of Shame |
| `GET` | `/api/daily` | Case of the Day |
| `GET` | `/api/stats` | Courtroom statistics |

```bash
curl -X POST localhost:3000/api/cases -H 'Content-Type: application/json' \
  -d '{"title":"The 99% Download","defendant":"Hostel Wi-Fi","caption":"Stopped at 99%. Villain origin story 💀"}'
```

## 🧠 How Judge Giggles decides

```
humorScore = 0.8 × (funny ÷ totalVotes × 100) + 0.5 × captionSpice
captionSpice = emojis × 4 + relatability bonus + caption-length sweet spot
verdict (≥5 votes):  ≥60% funny → Acquitted · ≤40% → Guilty · else Hung Jury
```

## 🗂️ Project structure

```
memecourt/
├── server.js          # Express API + Judge Giggles + JSON DB
├── public/
│   ├── index.html     # courtroom UI
│   ├── style.css      # dark arcade-court theme
│   └── app.js         # fetch, render, vote
├── data/db.json       # auto-created, gitignored
└── package.json
```

## 🛣️ Roadmap

- [ ] Real accounts + juror streaks/badges
- [ ] Image upload (not just URLs) + meme templates
- [ ] WebSocket live verdict reveals 🎉
- [ ] Postgres + deploy (Render/Railway) with a public courtroom
- [ ] "Appeal" mode — defendants plead their case in comments

## 🤝 Contributing

PRs welcome — especially new verdict lines for Judge Giggles. Keep it fun, keep it kind.

## 👤 Author

**Siddhartha Patel** — [@siddtimo](https://github.com/siddtimo) · [LinkedIn](https://www.linkedin.com/in/siddhartha-patel-b26109242)

## 📄 License

[MIT](LICENSE) — no memes were harmed in the making of this project.
