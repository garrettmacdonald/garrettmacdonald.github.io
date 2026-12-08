// Party themes. Original art only (no character drawings): "playtime" = Bluey-party colors
// (sky blue, sunny orange, sand) + a Care Bear side theme (rainbow, clouds, hearts) for our Care Bear.
const THEMES = {
  classic: { name: "Classic pink", body: "", copy: {} },
  playtime: {
    name: "Bluey party + Care Bear",
    body: "theme-playtime",
    copy: {
      kicker: "Let's play!", when: "Playtime", where: "Where", hosts: "Your hosts",
      yes: ["🐾", "Yes! Let's play"], maybe: ["🌈", "Maybe"], no: ["☁️", "Can't come"],
      ask: "Are you coming to play?",
      doneYes: ["🐾", "Hooray! See you there!"], doneMaybe: ["🌈", "Fingers crossed!"], doneNo: ["💙", "We'll miss you"],
      foot: "Made with 💙 and a little Care Bear love",
    },
  },
};
function themeOf(ev) { return THEMES[ev.theme] || THEMES.classic; }
function applyTheme(ev) {
  Object.values(THEMES).forEach(t => t.body && document.body.classList.remove(t.body));
  const t = themeOf(ev); if (t.body) document.body.classList.add(t.body);
  return t;
}

/* ---------- original SVG pieces ---------- */
const PAW = (x, y, s = 1, r = 0, fill = "#1f3c6e", o = 0.18) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" fill="${fill}" opacity="${o}">
  <ellipse cx="0" cy="6" rx="9" ry="7.5"/><circle cx="-9" cy="-5" r="3.6"/><circle cx="-3.2" cy="-10" r="3.8"/><circle cx="3.2" cy="-10" r="3.8"/><circle cx="9" cy="-5" r="3.6"/></g>`;
const HEART = (x, y, s = 1, fill = "#ff8fb8") => `<path transform="translate(${x} ${y}) scale(${s})" fill="${fill}" d="M0 6 C-8 -2 -14 4 -9 10 L0 18 L9 10 C14 4 8 -2 0 6Z"/>`;
const CLOUD = (x, y, s = 1, fill = "#fff") => `<g transform="translate(${x} ${y}) scale(${s})" fill="${fill}">
  <circle cx="0" cy="0" r="22"/><circle cx="26" cy="-10" r="28"/><circle cx="56" cy="0" r="22"/><rect x="0" y="0" width="56" height="22"/></g>`;

/* ---------- "episode" invitation layout (joint-birthday card, modeled on the layout of a printable template;
   all art below is original: balloon numerals, confetti, bunting, balloons, paw prints, rainbow cloud) ---------- */
const KID_COLORS = { blue: ["#7db8ea", "#4f8fd1"], orange: ["#ffb057", "#f08a3c"], pink: ["#ff8fa3", "#ef6a86"], purple: ["#b9a6ff", "#8f78f0"] };
const ordinal = n => n + (["th", "st", "nd", "rd"][(n % 100 - 20) % 10] || ["th", "st", "nd", "rd"][n % 100] || "th");
function balloonNumber(n, color, id) {
  const [light, dark] = KID_COLORS[color] || KID_COLORS.blue;
  return `<svg viewBox="0 0 160 230" class="bnum" aria-hidden="true">
    <defs><linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs>
    <path d="M80 165 C 70 185, 95 195, 82 228" stroke="#2b2b2b" stroke-width="2" fill="none"/>
    <text x="80" y="160" text-anchor="middle" font-family="Fredoka, system-ui, sans-serif" font-weight="700" font-size="190" fill="url(#g${id})" stroke="${dark}" stroke-width="3" paint-order="stroke">${n}</text>
    <text x="80" y="160" text-anchor="middle" font-family="Fredoka, system-ui, sans-serif" font-weight="700" font-size="190" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="14 260" stroke-dashoffset="-40" stroke-linecap="round" opacity=".85">${n}</text>
  </svg>`;
}
function kidArt(kind) {
  if (kind === "carebear") return `<svg viewBox="0 0 160 110" class="kidart" aria-hidden="true">
      ${["#ff9aa2", "#ffc28a", "#ffe58f", "#a8e6b0", "#9fd3ff", "#c3b5ff"].map((c, i) => `<path d="M ${22 + i * 7} 92 A ${58 - i * 7} ${58 - i * 7} 0 0 1 ${138 - i * 7} 92" fill="none" stroke="${c}" stroke-width="7"/>`).join("")}
      ${CLOUD(10, 92, 0.55)}${CLOUD(104, 92, 0.55)}${HEART(80, 52, 1.6, "#ff7fa8")}
    </svg>`;
  // "party": a party hat with pom-pom, streamers and paw prints
  return `<svg viewBox="0 0 160 110" class="kidart" aria-hidden="true">
      <path d="M80 10 L108 96 L52 96 Z" fill="#7db8ea"/><path d="M66 54 L94 54 M60 74 L100 74" stroke="#ffd25e" stroke-width="7"/>
      <circle cx="80" cy="10" r="9" fill="#f08a3c"/><rect x="46" y="92" width="68" height="9" rx="4.5" fill="#4f8fd1"/>
      <path d="M30 40 q 10 -14 20 0 t 20 0" stroke="#ff8fa3" stroke-width="4" fill="none"/><path d="M112 34 q 8 -12 16 0 t 16 0" stroke="#a8e6b0" stroke-width="4" fill="none"/>
      ${PAW(24, 84, 0.8, -15, "#1f3c6e", 0.25)}${PAW(138, 80, 0.8, 15, "#1f3c6e", 0.25)}
    </svg>`;
}
function partyStrip() {
  const cols = ["#9fd3ff", "#ffb057", "#ff8fa3", "#c3b5ff", "#a8e6b0", "#ffe58f", "#7db8ea", "#ff9aa2"];
  const balloons = cols.map((c, i) => { const x = 30 + i * 72, y = 30 + (i % 3) * 14;
    return `<path d="M${x} ${y + 34} q -6 20 4 44" stroke="#666" stroke-width="1.2" fill="none"/><ellipse cx="${x}" cy="${y}" rx="20" ry="25" fill="${c}"/><ellipse cx="${x - 7}" cy="${y - 9}" rx="5" ry="8" fill="#fff" opacity=".55"/><path d="M${x - 4} ${y + 25} h8 l-4 6z" fill="${c}"/>`; }).join("");
  const flags = Array.from({ length: 15 }, (_, i) => `<path d="M${i * 40} 0 l40 0 l-20 26z" fill="${cols[i % cols.length]}"/>`).join("");
  const paws = Array.from({ length: 7 }, (_, i) => PAW(40 + i * 85, 150, 0.75, i % 2 ? 12 : -12, "#b98a4a", 0.35)).join("");
  return `<svg viewBox="0 0 600 170" class="strip" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <g transform="translate(0 0)">${balloons}</g>
    <rect y="128" width="600" height="42" fill="#f3d9a4"/><rect y="128" width="600" height="6" fill="#e9c785"/>${paws}
  </svg><svg viewBox="0 0 600 26" class="bunting" preserveAspectRatio="none" aria-hidden="true"><path d="M0 1 H600" stroke="#bbb"/>${flags}</svg>`;
}
function confettiDots(n = 34) {
  const cols = ["#9fd3ff", "#ffb057", "#ff8fa3", "#a8e6b0", "#ffe58f", "#c3b5ff"];
  // keep confetti in the side margins and the top band so it never sits on the words
  let s = ""; for (let i = 0; i < n; i++) { const side = i % 2, x = side ? 90 + (i * 37) % 9 : 1 + (i * 37) % 9, y = (i * 53) % 74 + 2, r = (i * 47) % 180;
    s += `<i style="left:${x}%;top:${y}%;background:${cols[i % cols.length]};transform:rotate(${r}deg)"></i>`; }
  return `<div class="cdots">${s}</div>`;
}
function episodeCard(ev, guestName) {
  const kids = ev.kids && ev.kids.length ? ev.kids : [{ name: "Birthday Girl", age: 3, color: "orange", art: "party" }];
  const t = (hm) => fmtTime(hm).replace(":00", "").replace(" ", "");
  const [y, m, d] = (ev.date || "2027-01-01").split("-").map(Number), dt = new Date(y, m - 1, d);
  const md = dt.toLocaleDateString("en-US", { month: "long", day: "numeric" });
  const full = dt.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  return `<div class="episode">
    ${confettiDots()}
    ${guestName ? `<div class="ep-dear">${esc(guestName)}, you're invited!</div>` : ""}
    <div class="ep-top">This episode is called</div>
    <div class="ep-title">${esc(ev.episode || "The Birthday Party")}</div>
    <div class="ep-kids">${kids.map((k, i) => `<div class="ep-kid">
        ${balloonNumber(k.age, k.color, i)}${k.img ? `<img class="kidimg" src="${esc(k.img)}" alt="">` : kidArt(k.art)}
        <div class="ep-name" style="color:${(KID_COLORS[k.color] || KID_COLORS.blue)[1]}">${esc(k.name)}’s</div>
        <div class="ep-nth">${ordinal(+k.age)} birthday</div></div>`).join("")}</div>
    <div class="ep-join">Join us for a birthday celebration</div>
    <div class="ep-lines"><div><span>${md}</span></div><div><span>${t(ev.start)}${ev.end ? " – " + t(ev.end) : ""}</span></div></div>
    <div class="ep-details">
      <div>${full}</div>
      ${ev.schedule ? `<div>${esc(ev.schedule)}</div>` : ""}
      ${ev.locationName ? `<div>${esc(ev.locationName)}</div>` : ""}
      ${ev.address ? `<div><a href="${mapsLink(ev.address)}" target="_blank" rel="noopener">${esc(ev.address)}</a></div>` : ""}
      ${ev.deadline ? `<div>RSVP by ${fmtShort(ev.deadline)} · below ↓</div>` : ""}
    </div>
    <div class="ep-bottom">${ev.stripImg ? `<img class="stripimg" src="${esc(ev.stripImg)}" alt="">` : partyStrip()}</div>
  </div>`;
}

/* ---------- music: a tap-to-play, looping embed of a YouTube video the hosts pick ----------
   We never host audio ourselves: the player is YouTube's own embed of the official upload.
   Browsers block autoplay with sound, so guests tap the button once; it then loops. */
function ytId(url) {
  const m = String(url || "").match(/(?:youtu\.be\/|v=|\/embed\/|\/shorts\/)([\w-]{11})/);
  return m ? m[1] : null;
}
// Cover screen ("Tap to open your invite") + YouTube IFrame API player loaded in advance, so the guest's one tap
// both opens the invite and starts the song (a tap is the only thing phones accept as permission for sound).
function musicButton(ev, withCover = true) {
  const id = ytId(ev.music); if (!id) return;
  let player = null, ready = false, wantPlay = false, playing = false;
  const wrap = document.createElement("div"); wrap.className = "music-wrap waiting";
  wrap.innerHTML = `<button class="music-x" aria-label="Close music">✕</button><div class="music-box"><div id="ytp"></div></div>`;
  const box = wrap.querySelector(".music-box");
  // ✕ = stop the song and put the player away; the 🎵 button brings it back
  wrap.querySelector(".music-x").onclick = (e) => { e.stopPropagation(); if (player) player.pauseVideo(); wrap.classList.remove("floating"); wrap.classList.add("waiting"); };
  const btn = document.createElement("button"); btn.className = "music-btn"; btn.textContent = "🎵 Play music";
  document.body.append(wrap, btn);
  const setBtn = () => { btn.textContent = playing ? "⏸ Pause music" : "🎵 Play music"; };
  let tuck = null;
  const play = () => { wantPlay = true; if (ready) { player.unMute(); player.setVolume(80); player.playVideo(); }
    if (wrap.classList.contains("waiting")) { wrap.classList.remove("waiting"); wrap.classList.add("floating"); } };
  window.onYouTubeIframeAPIReady = () => {
    player = new YT.Player("ytp", { videoId: id, width: "100%", height: "100%",
      playerVars: { autoplay: 0, loop: 1, playlist: id, playsinline: 1, rel: 0, modestbranding: 1 },
      events: {
        onReady: () => { ready = true; window._partyPlayer = player; if (wantPlay) play(); },
        onStateChange: (e) => {
          playing = e.data === 1; if (e.data === 0) player.playVideo(); setBtn();
          // (tested 12/7 in Garrett's Chrome: once the player is scrolled out of view the song stalls, so it stays in the corner)
        },
      } });
  };
  const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; document.head.append(s);
  btn.onclick = () => { if (playing) player.pauseVideo(); else play(); };
  void tuck;
  if (!withCover) return;
  const cover = document.createElement("div"); cover.className = "cover-screen";
  cover.innerHTML = `<div class="cover-card">${confettiDots(22)}
      <div class="cover-env"><div class="cover-flap"></div><div class="cover-seal">🎈</div></div>
      <div class="cover-title">${esc(ev.title || "You're invited!")}</div>
      <div class="cover-tap">Tap to open your invite</div>
      <div class="cover-sub">🎵 with music</div></div>`;
  document.body.append(cover);
  cover.onclick = () => {
    play();
    cover.classList.add("open"); setTimeout(() => cover.remove(), 650);
    // if the phone still blocked sound, the 🎵 button (or a tap on the player at the bottom) starts it
  };
}

// gentle floating hearts / stars / paws over the header (replaces confetti for this theme)
function floaties(el, n = 14) {
  const box = document.createElement("div"); box.className = "floaties";
  const items = ["💙", "🧡", "💗", "⭐", "🐾", "🌈", "☁️"];
  for (let i = 0; i < n; i++) {
    const s = document.createElement("span"); s.textContent = items[i % items.length];
    s.style.left = 4 + Math.random() * 92 + "%"; s.style.fontSize = 12 + Math.random() * 12 + "px";
    s.style.animationDuration = 7 + Math.random() * 6 + "s"; s.style.animationDelay = -Math.random() * 12 + "s";
    box.append(s);
  }
  el.append(box);
}

function playtimeScene() {
  const bands = ["#ff9aa2", "#ffc28a", "#ffe58f", "#a8e6b0", "#9fd3ff", "#c3b5ff"];
  const rainbow = bands.map((c, i) => `<path d="M ${70 + i * 14} 260 A ${230 - i * 14} ${230 - i * 14} 0 0 1 ${530 - i * 14} 260" fill="none" stroke="${c}" stroke-width="14" opacity=".75"/>`).join("");
  const rays = Array.from({ length: 12 }, (_, i) => `<rect x="-3" y="-62" width="6" height="16" rx="3" fill="#ffb347" transform="rotate(${i * 30})"/>`).join("");
  const paws = [[40, 210, -20], [78, 188, -10], [112, 205, -25], [150, 182, -12], [490, 200, 15], [528, 180, 22], [560, 205, 10]]
    .map(([x, y, r]) => PAW(x, y, 0.9, r)).join("");
  return `<svg class="scene" viewBox="0 0 600 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc6f2"/><stop offset="1" stop-color="#d9f1ff"/></linearGradient></defs>
    <rect width="600" height="260" fill="url(#sky)"/>
    ${rainbow}
    <g transform="translate(520 58)"><circle r="40" fill="#ffd25e"/>${rays}<circle r="32" fill="#ffe08a"/></g>
    ${CLOUD(40, 70, 0.9)}${CLOUD(250, 40, 0.6, "#f4fbff")}
    ${CLOUD(-20, 245, 1.6)}${CLOUD(140, 255, 1.3)}${CLOUD(330, 250, 1.5)}${CLOUD(470, 248, 1.4)}
    ${HEART(88, 52, 0.9)}${HEART(300, 22, 0.7, "#ffb3cf")}${HEART(450, 120, 0.8, "#ff8fb8")}${HEART(205, 120, 0.6, "#ffc2d8")}
    ${paws}
  </svg>`;
}
