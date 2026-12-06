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
