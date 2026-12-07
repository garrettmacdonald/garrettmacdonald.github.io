// Party RSVP: shared API layer + helpers for index.html (guests) and host.html (hosts).
// Backend = Google Apps Script web app over a Google Sheet (source: agent\kids\party-rsvp\apps-script\Code.gs).
// When API_URL is empty, or the URL has ?demo=1, everything runs in DEMO mode against localStorage.

const API_URL = "https://script.google.com/macros/s/AKfycbzsaYKeBHC2f0jt6Cdj-qYYi6NQfAtFhrMobnIYvwns0B0VOg5U7_yF8ulrcC0PKRJgkw/exec"; // Apps Script web app (live 12/7/2026)
const SITE = location.origin + location.pathname.replace(/[^/]*$/, "");

const qs = new URLSearchParams(location.search);
const DEMO = !API_URL || qs.get("demo") === "1";

/* ---------------- remote ---------------- */
async function remote(action, data) {
  const r = await fetch(API_URL, { method: "POST", body: JSON.stringify({ action, ...data }) });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j;
}

/* ---------------- demo backend (localStorage) ---------------- */
const DKEY = "party-demo-v5";
function tok(n = 10) { const a = "abcdefghjkmnpqrstuvwxyz23456789"; let s = ""; for (let i = 0; i < n; i++) s += a[Math.floor(Math.random() * a.length)]; return s; }
function demoSeed() {
  const d = new Date(); d.setDate(d.getDate() + 40); while (d.getDay() !== 6) d.setDate(d.getDate() + 1);
  const date = d.toISOString().slice(0, 10);
  const dl = new Date(d); dl.setDate(dl.getDate() - 10);
  const now = Date.now();
  const g = (name, status, adults, kids, email, phone, opened, note) => ({ token: tok(), name, status, adults, kids, email, phone, note: note || "", pref: "",
    invitedAt: now - 864e5 * 6, openedAt: opened ? now - 864e5 * 5 : null, respondedAt: status !== "pending" ? now - 864e5 * 4 : null, source: "list" });
  return {
    events: {
      demo: {
        id: "demo", hostKey: "demo",
        event: {
          title: "Big Sis & Care Bear's Birthday", honoree: "Big Sister", tagline: "Big sister turns 3 and our little Care Bear turns 1!", theme: "playtime", cover: "",
          layout: "episode", episode: "The Birthday Party", schedule: "Play 3–4 · Cake 4–5",
          kids: [{ name: "Big Sis", age: 3, color: "blue", art: "party" }, { name: "Care Bear", age: 1, color: "pink", art: "carebear" }],
          date: "2027-01-23", start: "15:00", end: "17:00", tz: "America/New_York", locationName: "Our house", address: "123 Example Lane, Anytown, USA",
          note: "Come play a game of Keepy Uppy with us! Dress as your favorite Bluey character (or bring your favorite Care Bear).\n\nPizza, cake and lots of balloons. Siblings welcome. No gifts needed, your company is the present.",
          deadline: "2027-01-16", hosts: "Mom & Dad", contact: "", showGuestList: true, openLink: true, askKids: true,
          auto: { on: true, texts: true, nudgeDays: 3, r1Days: 7, r2Days: 1 }, sent: {}
        },
        guests: [
          g("The Smith family", "yes", 2, 2, "smith@example.com", "", true, "Can't wait!"),
          g("Grandma & Grandpa", "yes", 2, 0, "", "8605550100", true),
          g("Aunt Jo", "maybe", 1, 0, "jo@example.com", "", true, "Depends on the snow"),
          g("The Lees", "no", 0, 0, "lee@example.com", "", true, "Sorry, out of town. Happy birthday!"),
          g("Sam's family", "pending", 0, 0, "sam@example.com", "8605550101", true),
          g("The Parkers", "pending", 0, 0, "parker@example.com", "", false),
        ],
        log: [{ t: now - 864e5 * 6, kind: "invite", n: 6, subject: "You're invited!" }]
      }
    }
  };
}
function dload() { try { return JSON.parse(localStorage.getItem(DKEY)) || demoSeed(); } catch { return demoSeed(); } }
function dsave(s) { localStorage.setItem(DKEY, JSON.stringify(s)); }
function publicGuest(x) { return { name: x.name, status: x.status, adults: x.adults, kids: x.kids }; }
function counts(gs) {
  const c = { yes: 0, maybe: 0, no: 0, pending: 0, adults: 0, kids: 0, opened: 0, total: gs.length };
  gs.forEach(x => { c[x.status] = (c[x.status] || 0) + 1; if (x.status === "yes") { c.adults += +x.adults || 0; c.kids += +x.kids || 0; } if (x.openedAt) c.opened++; });
  return c;
}
// Same rules as the backend's channels_(): pref '' = text if a phone is on file, else email; fall back to whatever exists.
function normPhone(p) { const n = String(p || "").replace(/\D/g, ""); return n.length === 10 ? "+1" + n : n.length === 11 && n[0] === "1" ? "+" + n : ""; }
function channels(g, via = "pref") {
  const e = !!g.email, t = !!normPhone(g.phone);
  const want = via === "pref" ? (g.pref || (t ? "text" : "email")) : via;
  const out = [];
  if ((want === "email" || want === "both") && e) out.push("email");
  if ((want === "text" || want === "both") && t) out.push("text");
  if (!out.length && via === "pref") { if (e) out.push("email"); else if (t) out.push("text"); } // host's explicit choice is strict
  return out;
}
function audience(gs, to) {
  if (Array.isArray(to)) return gs.filter(x => to.includes(x.token));
  if (to === "all") return gs;
  if (to === "attending") return gs.filter(x => x.status === "yes" || x.status === "maybe");
  return gs.filter(x => x.status === to);
}
async function demo(action, d) {
  await new Promise(r => setTimeout(r, 250));
  const s = dload(); const ev = s.events[d.e || "demo"];
  if (!ev) throw new Error("Event not found");
  const isHost = d.k && d.k === ev.hostKey;
  const out = (o) => { dsave(s); return JSON.parse(JSON.stringify(o)); };
  switch (action) {
    case "getInvite": {
      const guest = d.g ? ev.guests.find(x => x.token === d.g) : null;
      if (d.g && !guest) throw new Error("This invite link isn't recognized. Ask the host for a new one.");
      if (!d.g && !ev.event.openLink) throw new Error("This party needs a personal invite link.");
      if (guest && !guest.openedAt) guest.openedAt = Date.now();
      const { sent, auto, ...pub } = ev.event;
      return out({ event: pub, guest, counts: counts(ev.guests), guestList: ev.event.showGuestList ? ev.guests.filter(x => x.status !== "pending").map(publicGuest) : null });
    }
    case "rsvp": {
      let guest = d.g ? ev.guests.find(x => x.token === d.g) : null;
      if (!guest) {
        if (!ev.event.openLink) throw new Error("Personal invite link required.");
        guest = { token: tok(), name: d.name, email: d.email || "", phone: d.phone || "", invitedAt: null, openedAt: Date.now(), source: "link" };
        ev.guests.push(guest);
      }
      if ((d.pref === "text" || d.pref === "both") && !normPhone(d.phone)) throw new Error("Add a mobile number for text reminders.");
      Object.assign(guest, { pref: d.pref || guest.pref || "", name: d.name || guest.name, email: d.email ?? guest.email, phone: d.phone ?? guest.phone, status: d.status,
        adults: +d.adults || 0, kids: +d.kids || 0, note: d.note || "", respondedAt: Date.now() });
      ev.log.unshift({ t: Date.now(), kind: "rsvp", subject: `${guest.name}: ${d.status.toUpperCase()}${d.status === "yes" ? ` (${guest.adults}+${guest.kids})` : ""}` });
      return out({ guest });
    }
    case "hostGet":
      if (!isHost) throw new Error("Host key not recognized.");
      return out({ id: ev.id, who: "Demo host", event: ev.event, guests: ev.guests, log: ev.log, counts: counts(ev.guests), outbox: ev.outbox || { queued: 0, sent: 0, failed: 0 } });
    case "hostSaveEvent":
      if (!isHost) throw new Error("Host key not recognized.");
      ev.event = { ...ev.event, ...d.event }; return out({ event: ev.event });
    case "hostAddGuests":
      if (!isHost) throw new Error("Host key not recognized.");
      d.guests.forEach(x => ev.guests.push({ token: tok(), name: x.name, email: x.email || "", phone: x.phone || "", pref: x.pref || "", status: "pending", adults: 0, kids: 0, note: "", invitedAt: null, openedAt: null, respondedAt: null, source: "list" }));
      return out({ guests: ev.guests });
    case "hostUpdateGuest":
      if (!isHost) throw new Error("Host key not recognized.");
      Object.assign(ev.guests.find(x => x.token === d.token), d.patch); return out({ guests: ev.guests });
    case "hostDeleteGuest":
      if (!isHost) throw new Error("Host key not recognized.");
      ev.guests = ev.guests.filter(x => x.token !== d.token); return out({ guests: ev.guests });
    case "hostSend": {
      if (!isHost) throw new Error("Host key not recognized.");
      const r = { emails: 0, texts: 0, unreachable: 0 };
      audience(ev.guests, d.to).forEach(x => {
        const ch = channels(x, d.via || "pref");
        if (!ch.length) return r.unreachable++;
        if (ch.includes("email")) r.emails++;
        if (ch.includes("text")) r.texts++;
        if (d.kind === "invite" && !x.invitedAt) x.invitedAt = Date.now();
      });
      ev.outbox = ev.outbox || { queued: 0, sent: 0, failed: 0 }; ev.outbox.sent += r.texts;
      ev.log.unshift({ t: Date.now(), kind: d.kind, n: r.emails + r.texts, subject: `${d.subject || d.kind} (${r.emails} email, ${r.texts} text; demo: nothing actually sent)` });
      return out({ sent: r.emails + r.texts, ...r });
    }
    case "demoReset": localStorage.removeItem(DKEY); return {};
  }
  throw new Error("Unknown action " + action);
}

const api = (action, data = {}) => (DEMO ? demo : remote)(action, data);

/* ---------------- helpers ---------------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function fmtDate(iso) { if (!iso) return ""; const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" }); }
function fmtShort(iso) { if (!iso) return ""; const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }); }
function fmtTime(hm) { if (!hm) return ""; const [h, m] = hm.split(":").map(Number); return new Date(2000, 0, 1, h, m).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }); }
function ago(t) { if (!t) return "—"; const s = (Date.now() - t) / 1000; if (s < 60) return "just now"; if (s < 3600) return Math.round(s / 60) + "m ago"; if (s < 86400) return Math.round(s / 3600) + "h ago"; return Math.round(s / 86400) + "d ago"; }
function toast(msg) { let t = $(".toast"); if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.append(t); } t.textContent = msg; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2200); }
async function copy(text) { try { await navigator.clipboard.writeText(text); toast("Copied"); } catch { prompt("Copy this:", text); } }
function guestLink(eid, token) { return `${SITE}?e=${encodeURIComponent(eid)}${token ? "&g=" + token : ""}${DEMO && API_URL ? "&demo=1" : ""}`; }
function mapsLink(addr) { return "https://maps.google.com/?q=" + encodeURIComponent(addr); }
function gcalLink(ev) {
  const z = (d, t) => d.replace(/-/g, "") + "T" + (t || "00:00").replace(":", "") + "00";
  const p = new URLSearchParams({ action: "TEMPLATE", text: ev.title, dates: z(ev.date, ev.start) + "/" + z(ev.date, ev.end || ev.start), ctz: ev.tz || "America/New_York",
    location: [ev.locationName, ev.address].filter(Boolean).join(", "), details: ev.note || "" });
  return "https://calendar.google.com/calendar/render?" + p;
}
function icsDownload(ev) {
  const z = (d, t) => d.replace(/-/g, "") + "T" + (t || "00:00").replace(":", "") + "00";
  const e = (s) => String(s || "").replace(/[,;\\]/g, m => "\\" + m).replace(/\n/g, "\\n");
  const tz = ev.tz || "America/New_York";
  const body = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//party-rsvp//EN", "BEGIN:VEVENT", "UID:" + Date.now() + "@party",
    "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z",
    `DTSTART;TZID=${tz}:` + z(ev.date, ev.start), `DTEND;TZID=${tz}:` + z(ev.date, ev.end || ev.start),
    "SUMMARY:" + e(ev.title), "LOCATION:" + e([ev.locationName, ev.address].filter(Boolean).join(", ")), "DESCRIPTION:" + e(ev.note),
    "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", "DESCRIPTION:Reminder", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([body], { type: "text/calendar" })); a.download = "party.ics"; a.click();
}
function confetti(el, n = 26) {
  const box = document.createElement("div"); box.className = "confetti";
  const colors = ["#ffd36e", "#ffffff", "#6cc7a8", "#ffb38a", "#7aa7f0"];
  for (let i = 0; i < n; i++) { const c = document.createElement("i"); c.style.left = Math.random() * 100 + "%"; c.style.background = colors[i % colors.length];
    c.style.animationDuration = 4 + Math.random() * 5 + "s"; c.style.animationDelay = -Math.random() * 8 + "s"; box.append(c); }
  el.prepend(box);
}
function demoBanner() {
  if (!DEMO) return;
  const b = document.createElement("div"); b.className = "banner";
  b.innerHTML = `Demo mode: answers save in this browser only and no emails or texts go out. <a href="#" id="demo-reset">Reset demo</a>`;
  document.body.prepend(b);
  $("#demo-reset").onclick = async (e) => { e.preventDefault(); await api("demoReset"); location.reload(); };
}
