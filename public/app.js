const voterId = localStorage.getItem("memecourt-voter") ||
  (localStorage.setItem("memecourt-voter", crypto.randomUUID()), localStorage.getItem("memecourt-voter"));
const $ = (s) => document.querySelector(s);
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const EMOJI = ["😂", "💀", "🤣", "😭", "🔥", "🍿", "👀", "🫠"];
const BADGE = { acquitted: "🎉 Acquitted", guilty: "💀 Guilty", hung: "🤔 Hung jury", pending: "⏳ Deliberating" };

function card(c, daily = false) {
  const emoji = EMOJI[[...c.id].reduce((a, ch) => a + ch.charCodeAt(0), 0) % EMOJI.length];
  return `<article class="card">
    ${daily ? "<strong>⭐ Case of the Day</strong>" : ""}
    ${c.image ? `<img src="${esc(c.image)}" alt="meme" loading="lazy" onerror="this.remove()">` : `<div class="placeholder">${emoji}</div>`}
    <span class="badge">${BADGE[c.status]} · Humor ${c.humorScore}/100</span>
    <h3>${esc(c.title)}</h3>
    <div class="def">Defendant: <b>${esc(c.defendant)}</b></div>
    <p class="caption">${esc(c.caption)}</p>
    <div class="meter"><i style="width:${c.humorScore}%"></i></div>
    <div class="verdict">👨‍⚖️ <b>Judge Giggles:</b> ${esc(c.verdict)}</div>
    <div class="votes">
      <button class="funny" onclick="vote('${c.id}','funny')">😂 Funny (${c.funny})</button>
      <button class="guilty" onclick="vote('${c.id}','guilty')">💀 Guilty (${c.guilty})</button>
    </div></article>`;
}

async function load() {
  const q = new URLSearchParams({ q: $("#search").value, sort: $("#sort").value, status: $("#filter").value });
  const [{ cases }, board, stats, daily] = await Promise.all([
    fetch(`/api/cases?${q}`).then((r) => r.json()),
    fetch("/api/leaderboard").then((r) => r.json()),
    fetch("/api/stats").then((r) => r.json()),
    fetch("/api/daily").then((r) => r.json()),
  ]);
  $("#cases").innerHTML = cases.length ? cases.map((c) => card(c)).join("") : "<p>No cases found. The courtroom is suspiciously quiet…</p>";
  $("#daily").innerHTML = daily.case ? card(daily.case, true) : "";
  $("#fame").innerHTML = board.hallOfFame.map((c) => `<li>${esc(c.title)} <small>· humor ${c.humorScore}</small></li>`).join("");
  $("#shame").innerHTML = board.wallOfShame.map((c) => `<li>${esc(c.title)} <small>· ${c.guilty} guilty votes</small></li>`).join("");
  $("#stats").innerHTML =
    `<span>📁 ${stats.totalCases} cases</span><span>🗳️ ${stats.totalVotes} jury votes</span>` +
    `<span>🎉 ${stats.acquitted} acquitted</span><span>💀 ${stats.guilty} guilty</span><span>😂 avg humor ${stats.avgHumor}</span>`;
}

window.vote = async (id, vote) => {
  await fetch(`/api/cases/${id}/vote`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ vote, voterId }),
  });
  load();
};

$("#caseForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const body = Object.fromEntries(new FormData(e.target));
  const r = await fetch("/api/cases", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await r.json();
  $("#formMsg").textContent = r.ok ? "🔨 Case filed! The jury may now judge." : data.error;
  if (r.ok) { e.target.reset(); load(); }
});
["search", "sort", "filter"].forEach((id) => $("#" + id).addEventListener("input", load));
$("#year").textContent = new Date().getFullYear();
load();
