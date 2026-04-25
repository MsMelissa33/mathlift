/* MathLift: lightweight, no-build static site JS (tabs/sections + small interactives). */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const randInt = (lo, hi) => Math.floor(Math.random() * (hi - lo + 1)) + lo;
const shuffle = (arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// -------------------------
// Branches (math areas)
// -------------------------
const BRANCHES = [
  { key: "algebra", label: "Algebra (General)" },
  { key: "algebraElementary", label: "Algebra (Elementary)" },
  { key: "algebraIntermediate", label: "Algebra (Intermediate)" },
  { key: "algebraAdvanced", label: "Algebra (Advanced)" },
  { key: "linearAlgebra", label: "Linear Algebra" },
  { key: "abstractAlgebra", label: "Abstract Algebra" },
  { key: "booleanAlgebra", label: "Boolean Algebra" },
  { key: "universalAlgebra", label: "Universal Algebra" },
  { key: "computation", label: "Computational Math" },
  { key: "arithmetic", label: "Arithmetic" },
  { key: "numberSystems", label: "Number Systems" },
  { key: "fractionsDecimalsPercents", label: "Fractions • Decimals • Percentages" },
  { key: "ratiosProportions", label: "Ratios & Proportions" },
  { key: "functions", label: "Functions" },
  { key: "geometry", label: "Geometry" },
  { key: "trigonometry", label: "Trigonometry" },
  { key: "analyticGeometry", label: "Analytic Geometry" },
  { key: "precalculus", label: "Precalculus" },
  { key: "calculus", label: "Calculus" },
  { key: "statisticsProbability", label: "Statistics & Probability" },
  { key: "discreteMath", label: "Discrete Mathematics" },
  { key: "differentialEquations", label: "Differential Equations" },
  { key: "numberTheory", label: "Number Theory" },
  { key: "logicProof", label: "Logic & Proof" },
  { key: "setTheory", label: "Set Theory" },
  { key: "combinatorics", label: "Combinatorics" },
  { key: "graphTheory", label: "Graph Theory" },
  { key: "numericalMethods", label: "Numerical Methods" },
  { key: "optimization", label: "Optimization" },
  { key: "appliedMath", label: "Applied Mathematics" },
  { key: "modeling", label: "Mathematical Modeling" },
  { key: "realAnalysis", label: "Real Analysis" },
  { key: "complexAnalysis", label: "Complex Analysis" },
  { key: "topology", label: "Topology" },
];

function levelLabel(level) {
  return level === "g12" ? "Senior High" : level === "he" ? "Higher Ed" : "All";
}

function branchLabel(branchKey) {
  return BRANCHES.find((b) => b.key === branchKey)?.label || branchKey || "General";
}

function populateBranchSelect(selectEl, { includeAll = true } = {}) {
  if (!selectEl) return;
  const allOpt = includeAll ? `<option value="all">All branches</option>` : "";
  selectEl.innerHTML = `${allOpt}${BRANCHES.map((b) => `<option value="${b.key}">${b.label}</option>`).join("")}`;
}

// -------------------------
// Formulas (searchable sheet)
// -------------------------
const FORMULAS = [
  { id: "percent", branchKey: "arithmetic", title: "Percent", formula: "p% of N = (p/100)·N", tags: ["percent", "arithmetic"] },
  { id: "ratio", branchKey: "ratiosProportions", title: "Proportion", formula: "a/b = c/d  ⇒  ad = bc", tags: ["ratio", "proportion"] },
  { id: "slope", branchKey: "analyticGeometry", title: "Slope", formula: "m = (y₂ − y₁) / (x₂ − x₁)", tags: ["line", "slope"] },
  { id: "distance", branchKey: "analyticGeometry", title: "Distance", formula: "d = √((x₂ − x₁)² + (y₂ − y₁)²)", tags: ["distance"] },
  { id: "midpoint", branchKey: "analyticGeometry", title: "Midpoint", formula: "M = ((x₁+x₂)/2, (y₁+y₂)/2)", tags: ["midpoint"] },
  { id: "quadratic", branchKey: "algebra", title: "Quadratic formula", formula: "x = (−b ± √(b² − 4ac)) / (2a)", tags: ["quadratic"] },
  { id: "discriminant", branchKey: "algebra", title: "Discriminant", formula: "Δ = b² − 4ac", tags: ["quadratic"] },
  { id: "binomial", branchKey: "combinatorics", title: "Binomial theorem", formula: "(a+b)ⁿ = Σ_{k=0..n} C(n,k) a^{n−k} b^k", tags: ["binomial"] },
  { id: "nCr", branchKey: "combinatorics", title: "Combinations", formula: "C(n,r) = n! / (r!(n−r)!)", tags: ["combination"] },
  { id: "nPr", branchKey: "combinatorics", title: "Permutations", formula: "P(n,r) = n! / (n−r)!", tags: ["permutation"] },
  { id: "set_ops", branchKey: "setTheory", title: "Set basics", formula: "A\\B = {x∈A : x∉B},  Aᶜ = U\\A", tags: ["sets"] },
  { id: "de_morgan", branchKey: "setTheory", title: "De Morgan (sets)", formula: "(A ∪ B)ᶜ = Aᶜ ∩ Bᶜ,  (A ∩ B)ᶜ = Aᶜ ∪ Bᶜ", tags: ["de morgan"] },
  { id: "pyth", branchKey: "geometry", title: "Pythagorean theorem", formula: "a² + b² = c²", tags: ["triangle"] },
  { id: "circle_area", branchKey: "geometry", title: "Circle area", formula: "A = πr²", tags: ["circle"] },
  { id: "circle_circ", branchKey: "geometry", title: "Circle circumference", formula: "C = 2πr", tags: ["circle"] },
  { id: "sin", branchKey: "trigonometry", title: "SOH", formula: "sin θ = opposite / hypotenuse", tags: ["sin"] },
  { id: "cos", branchKey: "trigonometry", title: "CAH", formula: "cos θ = adjacent / hypotenuse", tags: ["cos"] },
  { id: "tan", branchKey: "trigonometry", title: "TOA", formula: "tan θ = opposite / adjacent", tags: ["tan"] },
  { id: "trig_pyth", branchKey: "trigonometry", title: "Pythagorean identity", formula: "sin²θ + cos²θ = 1", tags: ["identity"] },
  { id: "law_sines", branchKey: "trigonometry", title: "Law of sines", formula: "a/sin A = b/sin B = c/sin C", tags: ["triangle"] },
  { id: "law_cos", branchKey: "trigonometry", title: "Law of cosines", formula: "c² = a² + b² − 2ab cos C", tags: ["triangle"] },
  { id: "limit_def", branchKey: "calculus", title: "Derivative definition", formula: "f'(x)=lim_{h→0} (f(x+h)−f(x))/h", tags: ["derivative"] },
  { id: "power_rule", branchKey: "calculus", title: "Power rule", formula: "d/dx (xⁿ) = n x^{n−1}", tags: ["derivative"] },
  { id: "product_rule", branchKey: "calculus", title: "Product rule", formula: "(fg)' = f'g + fg'", tags: ["derivative"] },
  { id: "chain_rule", branchKey: "calculus", title: "Chain rule", formula: "d/dx f(g(x)) = f'(g(x))·g'(x)", tags: ["derivative"] },
  { id: "integral_power", branchKey: "calculus", title: "Power integral", formula: "∫ xⁿ dx = x^{n+1}/(n+1) + C  (n≠−1)", tags: ["integral"] },
  { id: "ftc", branchKey: "calculus", title: "Fundamental Theorem", formula: "d/dx ∫_{a}^{x} f(t)dt = f(x)", tags: ["integral"] },
  { id: "mean", branchKey: "statisticsProbability", title: "Mean", formula: "x̄ = (Σ xᵢ)/n", tags: ["mean"] },
  { id: "variance", branchKey: "statisticsProbability", title: "Variance (sample)", formula: "s² = (Σ (xᵢ − x̄)²)/(n−1)", tags: ["variance"] },
  { id: "std", branchKey: "statisticsProbability", title: "Standard deviation", formula: "s = √(s²)", tags: ["std"] },
  { id: "conditional", branchKey: "statisticsProbability", title: "Conditional probability", formula: "P(A|B) = P(A∩B)/P(B)", tags: ["probability"] },
  { id: "bayes", branchKey: "statisticsProbability", title: "Bayes' theorem", formula: "P(A|B)=P(B|A)P(A)/P(B)", tags: ["bayes"] },
  { id: "det2", branchKey: "linearAlgebra", title: "2×2 determinant", formula: "det[[a,b],[c,d]] = ad − bc", tags: ["determinant"] },
  { id: "rref", branchKey: "linearAlgebra", title: "System (matrix form)", formula: "Ax = b", tags: ["matrices"] },
  { id: "mod", branchKey: "numberTheory", title: "Mod arithmetic", formula: "a ≡ b (mod n)  ⇔  n | (a−b)", tags: ["mod"] },
  { id: "de_morgan_logic", branchKey: "logicProof", title: "De Morgan (logic)", formula: "¬(P ∧ Q) ≡ (¬P ∨ ¬Q),  ¬(P ∨ Q) ≡ (¬P ∧ ¬Q)", tags: ["logic"] },
  { id: "truth", branchKey: "booleanAlgebra", title: "Boolean basics", formula: "x·1=x, x·0=0, x+0=x, x+1=1, x+x=x", tags: ["boolean"] },
];

// -------------------------
// Modal (videos + notes)
// -------------------------
const modal = $("#modal");
const modalTitle = $("#modal-title");
const modalBody = $("#modal-body");
let modalLastFocus = null;

function openModal({ title, bodyHTML }) {
  modalLastFocus = document.activeElement;
  modalTitle.textContent = title;
  modalBody.innerHTML = bodyHTML;
  modal.dataset.open = "true";
  modal.setAttribute("aria-hidden", "false");
  // Prefer the close button (backdrop is also a close target but isn't focusable).
  const closeBtn =
    $('.icon-btn[data-modal-close]', modal) || $('[data-modal-close][aria-label="Close"]', modal) || $(".icon-btn", modal);
  closeBtn?.focus?.();
}

function closeModal() {
  modal.dataset.open = "false";
  modal.setAttribute("aria-hidden", "true");
  modalBody.innerHTML = "";
  if (modalLastFocus && typeof modalLastFocus.focus === "function") modalLastFocus.focus();
}

function escapeHtml(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

document.addEventListener("click", (e) => {
  const t = e.target;
  if (t && t.closest && t.closest("[data-modal-close]")) closeModal();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modal.dataset.open === "true") closeModal();
});

// -------------------------
// Nav: mobile toggle + dropdown + active section
// -------------------------
const navToggle = $(".nav-toggle");
const navLinks = $("#nav-links");

function setMobileNav(open) {
  navToggle?.setAttribute("aria-expanded", open ? "true" : "false");
  navLinks?.setAttribute("data-open", open ? "true" : "false");
}

navToggle?.addEventListener("click", () => {
  const open = navLinks?.getAttribute("data-open") === "true";
  setMobileNav(!open);
});

const dropdown = $("[data-dropdown]");
const dropdownBtn = $(".nav-link-button", dropdown || undefined);

function setDropdown(open) {
  if (!dropdown) return;
  dropdown.dataset.open = open ? "true" : "false";
  dropdownBtn?.setAttribute("aria-expanded", open ? "true" : "false");
}

dropdownBtn?.addEventListener("click", () => {
  const open = dropdown?.dataset.open === "true";
  setDropdown(!open);
});

document.addEventListener("click", (e) => {
  const t = e.target;
  if (!t || !t.closest) return;
  if (dropdown && dropdown.dataset.open === "true" && !t.closest("[data-dropdown]")) setDropdown(false);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    setDropdown(false);
    setMobileNav(false);
  }
});

// Close menus after a nav click (especially on mobile).
document.addEventListener("click", (e) => {
  const a = e.target?.closest?.('a[href^="#"]');
  if (!a) return;
  setDropdown(false);
  setMobileNav(false);
});

function setActiveNav(id) {
  $$("[data-nav]").forEach((a) => a.classList.toggle("is-active", a.dataset.nav === id));
}

const sections = $$("[data-section]");
const navObserver = new IntersectionObserver(
  (entries) => {
    const visible = entries
      .filter((e) => e.isIntersecting)
      .sort((a, b) => (b.intersectionRatio || 0) - (a.intersectionRatio || 0))[0];
    if (visible) setActiveNav(visible.target.dataset.section);
  },
  { root: null, threshold: [0.18, 0.28, 0.42] }
);
sections.forEach((s) => navObserver.observe(s));

// -------------------------
// Reveal animation (stagger-ish)
// -------------------------
const revealItems = $$(".reveal");
const revealObserver = new IntersectionObserver(
  (entries) => {
    const entering = entries.filter((e) => e.isIntersecting).map((e) => e.target);
    // Small stagger for things that enter together.
    shuffle(entering).forEach((el, idx) => {
      setTimeout(() => el.classList.add("is-in"), idx * 70);
      revealObserver.unobserve(el);
    });
  },
  { threshold: 0.12 }
);
revealItems.forEach((el) => revealObserver.observe(el));

// -------------------------
// Video library + modal render
// -------------------------
const VIDEO_LIBRARY = {
  functions: {
    title: "Functions & Graphs",
    level: "g12",
    branchKey: "functions",
    items: [
      { label: "Khan Academy — Functions", href: "https://www.youtube.com/@khanacademy/playlists" },
      { label: "Eddie Woo — Functions lessons", href: "https://www.youtube.com/@misterwootube/playlists" },
      { label: "The Organic Chemistry Tutor — Functions", href: "https://www.youtube.com/@TheOrganicChemistryTutor/search?query=function" },
    ],
  },
  trig: {
    title: "Trigonometry",
    level: "g12",
    branchKey: "trigonometry",
    items: [
      { label: "The Organic Chemistry Tutor — Trigonometry", href: "https://www.youtube.com/@TheOrganicChemistryTutor/search?query=trigonometry" },
      { label: "Eddie Woo — Trigonometry", href: "https://www.youtube.com/@misterwootube/search?query=trigonometry" },
      { label: "Math with Mr. J — Trig basics", href: "https://www.youtube.com/@MathwithMrJ/search?query=trig" },
    ],
  },
  calculus1: {
    title: "Calculus I",
    level: "he",
    branchKey: "calculus",
    items: [
      { label: "Professor Leonard — Calculus I", href: "https://www.youtube.com/@ProfessorLeonard/playlists" },
      { label: "Khan Academy — Calculus", href: "https://www.youtube.com/@khanacademy/search?query=calculus" },
      { label: "The Organic Chemistry Tutor — Calculus", href: "https://www.youtube.com/@TheOrganicChemistryTutor/search?query=calculus" },
    ],
  },
  statistics: {
    title: "Statistics & Probability",
    level: "g12",
    branchKey: "statisticsProbability",
    items: [
      { label: "Khan Academy — Statistics & probability", href: "https://www.youtube.com/@khanacademy/search?query=statistics%20probability" },
      { label: "The Organic Chemistry Tutor — Statistics", href: "https://www.youtube.com/@TheOrganicChemistryTutor/search?query=statistics" },
      { label: "Math Antics — Probability basics", href: "https://www.youtube.com/@mathantics/search?query=probability" },
    ],
  },
  linearAlgebra: {
    title: "Linear Algebra (Intro)",
    level: "he",
    branchKey: "linearAlgebra",
    items: [
      { label: "3Blue1Brown — Essence of Linear Algebra", href: "https://www.youtube.com/playlist?list=PLZHQObOWTQDMsr9K-rj53DwVRMYO3t5Yr" },
      { label: "MIT OpenCourseWare — Linear Algebra (Gilbert Strang)", href: "https://www.youtube.com/@mitocw/search?query=linear%20algebra%20strang" },
      { label: "Khan Academy — Linear algebra", href: "https://www.youtube.com/@khanacademy/search?query=linear%20algebra" },
    ],
  },
  discrete: {
    title: "Discrete Math (Intro)",
    level: "he",
    branchKey: "discreteMath",
    items: [
      { label: "MIT OpenCourseWare — Discrete Mathematics", href: "https://www.youtube.com/@mitocw/search?query=discrete%20mathematics" },
      { label: "Khan Academy — Proofs & discrete topics", href: "https://www.youtube.com/@khanacademy/search?query=proof" },
      { label: "Computerphile — Discrete-ish topics (graphs, etc.)", href: "https://www.youtube.com/@Computerphile/search?query=graph" },
    ],
  },
};

function renderVideoList(topicKey) {
  const entry = VIDEO_LIBRARY[topicKey];
  if (!entry) return;
  const items = entry.items
    .map(
      (it) => `
        <div class="video-item">
          <a href="${it.href}" target="_blank" rel="noreferrer">${it.label}</a>
          <small>Opens in a new tab (YouTube search placeholder)</small>
        </div>`
    )
      .join("");
  openModal({
    title: `${entry.title} • ${levelLabel(entry.level)}`,
    bodyHTML: `
      <div class="callout" style="margin: 0 0 12px;">
        <div class="callout-title">Branch</div>
        <div class="callout-body">${branchLabel(entry.branchKey)}</div>
      </div>
      <div class="video-list">${items}</div>
    `,
  });
}

document.addEventListener("click", (e) => {
  const btn = e.target?.closest?.('[data-open="video"]');
  if (!btn) return;
  renderVideoList(btn.dataset.topic);
});

// -------------------------
// User videos (YouTube link + embed) — stored in localStorage
// -------------------------
const USER_VIDEOS_KEY = "mathlift.userVideos.v1";

function safeJsonParse(s, fallback) {
  try {
    return JSON.parse(s);
  } catch {
    return fallback;
  }
}

function loadUserVideos() {
  try {
    const raw = safeJsonParse(localStorage.getItem(USER_VIDEOS_KEY) || "[]", []);
    if (!Array.isArray(raw)) return [];
    return raw.filter((v) => v && typeof v === "object" && typeof v.id === "string");
  } catch {
    return [];
  }
}

function saveUserVideos(videos) {
  try {
    localStorage.setItem(USER_VIDEOS_KEY, JSON.stringify(videos.slice(0, 500)));
  } catch {
    // ignore (storage may be disabled)
  }
}

function ytParse(url) {
  // Returns { kind: "video"|"playlist", id } or null.
  let u;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^www\./, "");
  const list = u.searchParams.get("list");
  const v = u.searchParams.get("v");

  if (list && (host.includes("youtube.com") || host.includes("youtu.be"))) return { kind: "playlist", id: list };
  if (v && host.includes("youtube.com")) return { kind: "video", id: v };
  if (host === "youtu.be") {
    const id = u.pathname.split("/").filter(Boolean)[0];
    if (id) return { kind: "video", id };
  }
  if (host.includes("youtube.com")) {
    const parts = u.pathname.split("/").filter(Boolean);
    const embedIdx = parts.indexOf("embed");
    if (embedIdx >= 0 && parts[embedIdx + 1]) return { kind: "video", id: parts[embedIdx + 1] };
    const shortsIdx = parts.indexOf("shorts");
    if (shortsIdx >= 0 && parts[shortsIdx + 1]) return { kind: "video", id: parts[shortsIdx + 1] };
  }
  return null;
}

function ytEmbedUrl(parsed) {
  if (!parsed) return null;
  if (parsed.kind === "playlist") return `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(parsed.id)}`;
  return `https://www.youtube.com/embed/${encodeURIComponent(parsed.id)}`;
}

function uid() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

function openUserVideoModal(video) {
  const parsed = ytParse(video.url);
  const embed = ytEmbedUrl(parsed);
  const meta = `${levelLabel(video.level)} • ${branchLabel(video.branchKey)}`;
  const body = embed
    ? `
      <div class="video-item">
        <div><strong>${video.title}</strong></div>
        <div style="color: rgba(17, 21, 23, 0.72); font-size: 14px;">${meta}</div>
      </div>
      <div class="video-item" style="padding: 0; overflow: hidden;">
        <div style="position: relative; padding-top: 56.25%;">
          <iframe
            src="${embed}"
            title="${video.title}"
            style="position:absolute; inset:0; width:100%; height:100%; border:0;"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowfullscreen
          ></iframe>
        </div>
      </div>
      <div class="video-item">
        <a href="${video.url}" target="_blank" rel="noreferrer">Open on YouTube</a>
        <small>Tip: playlists embed best for a full lesson series.</small>
      </div>
    `
    : `
      <div class="video-item">
        <div><strong>${video.title}</strong></div>
        <div style="color: rgba(17, 21, 23, 0.72); font-size: 14px;">${meta}</div>
      </div>
      <div class="video-item">
        <a href="${video.url}" target="_blank" rel="noreferrer">Open link</a>
        <small>Could not detect a YouTube video/playlist id for embedding.</small>
      </div>
    `;
  openModal({ title: "Video", bodyHTML: body });
}

// -------------------------
// Notes: data + filters + modal render
// -------------------------
const NOTES = [
  {
    id: "quadratics",
    level: "g12",
    branchKey: "algebra",
    title: "Quadratics: roots, vertex, and factorisation",
    tags: ["Senior High", "Algebra"],
    blurb: "Move between forms, read graphs, and solve fast without losing marks.",
    bullets: [
      "Standard, factor, and vertex forms",
      "Completing the square (quick method)",
      "Root/turning-point interpretation",
      "Common exam traps + checks",
    ],
    lecture: {
      sections: [
        {
          h: "1) What a quadratic is",
          p: [
            "A quadratic function is f(x)=ax²+bx+c where a≠0. Its graph is a parabola.",
            "Key features you can read/compute: intercepts (roots), vertex (turning point), axis of symmetry, and opening direction (sign of a).",
          ],
        },
        {
          h: "2) Three useful forms",
          p: [
            "Standard: ax²+bx+c (good for coefficients and algebra).",
            "Factored: a(x−r₁)(x−r₂) (best for roots and solving).",
            "Vertex: a(x−h)²+k (best for vertex and max/min).",
          ],
        },
        {
          h: "3) Completing the square (core skill)",
          p: [
            "Goal: rewrite ax²+bx+c into a(x−h)²+k.",
            "Steps (quick): factor out a from x² and x terms, add/subtract the needed constant inside, then simplify.",
          ],
          ex: [
            "Example: x²+6x+5 = (x+3)² − 9 + 5 = (x+3)² − 4",
            "Example: 2x²−8x+1 = 2(x²−4x)+1 = 2((x−2)²−4)+1 = 2(x−2)²−7",
          ],
        },
        {
          h: "4) Solving quadratic equations",
          p: [
            "Try factoring first (fast when it works).",
            "If it doesn’t factor nicely: use completing the square or the quadratic formula.",
            "Always check solutions if you manipulated both sides (especially with division).",
          ],
        },
        {
          h: "5) Vertex and axis of symmetry",
          p: [
            "Axis: x = −b/(2a).",
            "Vertex: (h,k) where h=−b/(2a) and k=f(h).",
            "If a>0 the vertex is a minimum; if a<0 it’s a maximum.",
          ],
        },
        {
          h: "6) Common mistakes",
          p: [
            "Sign errors when expanding or completing the square.",
            "Forgetting to factor out a before completing the square.",
            "Mixing up r in a(x−r)²: the vertex x-value is r (with opposite sign inside).",
          ],
        },
        {
          h: "Practice prompts",
          p: [
            "Convert to vertex form, then state the vertex and axis of symmetry.",
            "Solve by factoring; then solve a non-factorable one using the quadratic formula.",
            "Sketch using intercepts + vertex (no table needed).",
          ],
        },
      ],
    },
  },
  {
    id: "functions",
    level: "g12",
    branchKey: "functions",
    title: "Function transformations",
    tags: ["Senior High", "Functions"],
    blurb: "Shifts, reflections, and stretches — predict graphs before you draw them.",
    bullets: ["y = f(x) → y = f(x) + k", "y = f(x) → y = f(x − a)", "y = −f(x) and y = f(−x)", "Vertical/horizontal stretch"],
  },
  {
    id: "exponents-logs",
    level: "g12",
    branchKey: "algebra",
    title: "Exponents & logarithms",
    tags: ["Senior High", "Algebra"],
    blurb: "Laws, common transformations, and solving exponential/log equations cleanly.",
    bullets: ["Exponent laws", "Log laws (product/quotient/power)", "Change of base idea", "Solving: isolate → apply inverse"],
  },
  {
    id: "sequences-series",
    level: "g12",
    branchKey: "precalculus",
    title: "Sequences & series (arithmetic + geometric)",
    tags: ["Senior High", "Precalculus"],
    blurb: "Recognise patterns fast and use the right formula without mixing them up.",
    bullets: ["Arithmetic: a_n = a_1 + (n−1)d", "Geometric: a_n = a_1 r^(n−1)", "S_n formulas (when valid)", "Common “find n” mistakes"],
  },
  {
    id: "analytic-geometry",
    level: "g12",
    branchKey: "analyticGeometry",
    title: "Analytic geometry essentials",
    tags: ["Senior High", "Geometry"],
    blurb: "Distance, midpoint, slopes, and equations of lines (the toolkit).",
    bullets: ["Slope and intercept meaning", "Point-slope and two-point forms", "Distance and midpoint formulas", "Parallel/perpendicular lines"],
  },
  {
    id: "trig-basics",
    level: "g12",
    branchKey: "trigonometry",
    title: "Trigonometry foundations",
    tags: ["Senior High", "Trigonometry"],
    blurb: "Special angles, unit-circle thinking, and converting between exact values.",
    bullets: ["Unit circle key angles", "Exact values (0°, 30°, 45°, 60°, 90°)", "Reference angles", "Sign by quadrant"],
  },
  {
    id: "trig-identities",
    level: "g12",
    branchKey: "trigonometry",
    title: "Trig identities (strategy)",
    tags: ["Senior High", "Trigonometry"],
    blurb: "A method for simplifying and proving identities without guessing.",
    bullets: ["Start with the more complex side", "Use Pythagorean identities", "Factor and cancel carefully", "Check domain restrictions"],
  },
  {
    id: "probability",
    level: "g12",
    branchKey: "statisticsProbability",
    title: "Probability essentials",
    tags: ["Senior High", "Stats"],
    blurb: "From counting to conditional probability with tree diagrams.",
    bullets: ["Counting rules", "Mutually exclusive vs independent", "Conditional probability", "Tree + Venn diagram strategy"],
    lecture: {
      sections: [
        {
          h: "1) Outcomes, sample space, and events",
          p: [
            "An experiment has a sample space S (all possible outcomes). An event A is a set of outcomes.",
            "Probabilities satisfy 0≤P(A)≤1 and P(S)=1.",
          ],
        },
        {
          h: "2) Complement, union, and intersection",
          p: [
            "Complement: P(Aᶜ)=1−P(A).",
            "Union: P(A∪B)=P(A)+P(B)−P(A∩B).",
          ],
        },
        {
          h: "3) Independence vs mutual exclusivity",
          p: [
            "Mutually exclusive: A∩B=∅ (cannot happen together).",
            "Independent: P(A∩B)=P(A)P(B) (one does not affect the other).",
            "These are different concepts; don’t mix them up.",
          ],
        },
        {
          h: "4) Conditional probability",
          p: ["P(A|B)=P(A∩B)/P(B) (when P(B)>0). Use trees or tables to stay organized."],
        },
        {
          h: "5) Counting quick rules",
          p: [
            "Multiplication principle: if step 1 has m choices and step 2 has n choices, total m·n.",
            "Permutations and combinations appear when order matters vs doesn’t.",
          ],
        },
        {
          h: "Practice prompts",
          p: ["Solve a 2-step conditional probability using a tree diagram.", "Decide: independent or mutually exclusive? Justify."],
        },
      ],
    },
  },
  {
    id: "descriptive-stats",
    level: "g12",
    branchKey: "statisticsProbability",
    title: "Descriptive statistics",
    tags: ["Senior High", "Stats"],
    blurb: "Summarise data correctly and interpret what measures actually mean.",
    bullets: ["Mean/median/mode (when to use)", "Range/IQR/standard deviation intuition", "Outliers and skew", "Boxplots and histograms"],
  },
  {
    id: "geometry",
    level: "g12",
    branchKey: "geometry",
    title: "Geometry toolkit",
    tags: ["Senior High", "Geometry"],
    blurb: "Angle facts, similarity, and area/volume formulas you can derive quickly.",
    bullets: ["Triangle similarity tests", "Circle theorems (core)", "Area/volume essentials", "Units and diagram discipline"],
  },
  {
    id: "logic-proof",
    level: "g12",
    branchKey: "logicProof",
    title: "Logic & proof basics",
    tags: ["Senior High", "Proof"],
    blurb: "Write solutions that earn marks: clear claims, reasons, and structure.",
    bullets: ["Direct proof template", "Contrapositive vs contradiction", "Quantifiers (for all / there exists)", "Counterexamples"],
  },
  {
    id: "limits",
    level: "he",
    branchKey: "calculus",
    title: "Limits (first principles)",
    tags: ["Higher Ed", "Calculus"],
    blurb: "Understand the idea of approach and the moves that keep algebra valid.",
    bullets: ["Limit laws", "Indeterminate forms", "Squeeze theorem intuition", "Continuity and one-sided limits"],
    lecture: {
      sections: [
        {
          h: "1) What a limit means",
          p: [
            "lim_{x→a} f(x)=L means f(x) gets arbitrarily close to L when x is close to a (not necessarily equal to a).",
            "A limit can exist even if f(a) is undefined or different from L.",
          ],
        },
        {
          h: "2) Limit laws (use these first)",
          p: ["Sum/difference, product, quotient (denominator ≠ 0), and power/roots rules let you simplify quickly."],
        },
        {
          h: "3) Indeterminate forms and fixes",
          p: [
            "Common: 0/0, ∞/∞. Fix by factoring, rationalizing, common denominators, or algebraic simplification.",
            "Don’t cancel terms unless they are factors.",
          ],
          ex: ["lim_{x→a} (x²−a²)/(x−a) = lim_{x→a} (x−a)(x+a)/(x−a) = 2a"],
        },
        {
          h: "4) One-sided limits and discontinuities",
          p: [
            "A two-sided limit exists only if left-hand and right-hand limits match.",
            "Classify discontinuities: removable (hole), jump, infinite (vertical asymptote), oscillatory.",
          ],
        },
        {
          h: "Practice prompts",
          p: [
            "Compute limits by factoring and by rationalizing.",
            "Use a graph to decide whether a limit exists at a point.",
          ],
        },
      ],
    },
  },
  {
    id: "derivatives",
    level: "he",
    branchKey: "calculus",
    title: "Derivatives: rules + meaning",
    tags: ["Higher Ed", "Calculus"],
    blurb: "Differentiate reliably and interpret slope/velocity/optimization.",
    bullets: ["Power/product/quotient/chain rules", "Implicit differentiation", "Tangent line at a point", "Optimization checklist"],
    lecture: {
      sections: [
        {
          h: "1) Meaning of the derivative",
          p: [
            "The derivative f'(x) is the instantaneous rate of change of f with respect to x.",
            "Geometrically, it’s the slope of the tangent line to y=f(x).",
          ],
        },
        {
          h: "2) Definition (first principles)",
          p: ["f'(x)=lim_{h→0} (f(x+h)−f(x))/h (when the limit exists)."],
        },
        {
          h: "3) Core rules (fast and reliable)",
          p: [
            "Power: d/dx(xⁿ)=n x^{n−1}",
            "Product: (fg)'=f'g+fg'",
            "Quotient: (f/g)'=(f'g−fg')/g²",
            "Chain: d/dx f(g(x)) = f'(g(x))·g'(x)",
          ],
        },
        {
          h: "4) Tangent line at x=a",
          p: ["Equation: y − f(a) = f'(a)(x − a). Compute f(a) and f'(a) carefully."],
        },
        {
          h: "5) Optimization checklist",
          p: [
            "Define variables and constraints.",
            "Build an objective function in ONE variable.",
            "Find critical points (f'(x)=0 or undefined) and test them.",
            "Interpret the answer with units and context.",
          ],
        },
        {
          h: "Practice prompts",
          p: ["Differentiate mixed expressions and verify by a quick check (units/sign).", "Find a tangent line and sketch locally."],
        },
      ],
    },
  },
  {
    id: "integrals",
    level: "he",
    branchKey: "calculus",
    title: "Integrals: area and accumulation",
    tags: ["Higher Ed", "Calculus"],
    blurb: "Antiderivatives, definite integrals, and the Fundamental Theorem.",
    bullets: ["Basic antiderivatives", "Substitution idea", "Area under curves", "FTC connection: derivative ↔ integral"],
    lecture: {
      sections: [
        {
          h: "1) Indefinite integrals (antiderivatives)",
          p: [
            "An antiderivative of f is a function F such that F' = f.",
            "∫ f(x) dx = F(x) + C (the +C matters).",
          ],
        },
        {
          h: "2) Basic rules",
          p: [
            "∫ xⁿ dx = x^{n+1}/(n+1) + C (n≠−1)",
            "∫ (af+bg) dx = a∫f dx + b∫g dx",
          ],
        },
        {
          h: "3) Definite integrals and area",
          p: ["∫_a^b f(x) dx represents net area (area above x-axis minus area below)."],
        },
        {
          h: "4) Fundamental Theorem of Calculus",
          p: ["If F' = f, then ∫_a^b f(x) dx = F(b) − F(a)."],
        },
        {
          h: "5) Substitution idea (u-sub)",
          p: ["When you see a composite structure, set u=g(x) so du=g'(x)dx and rewrite."],
        },
        {
          h: "Practice prompts",
          p: ["Compute basic integrals, then verify by differentiating your answer.", "Use a definite integral to compute net area on an interval."],
        },
      ],
    },
  },
  {
    id: "linear-algebra",
    level: "he",
    branchKey: "linearAlgebra",
    title: "Linear algebra starter pack",
    tags: ["Higher Ed", "Vectors"],
    blurb: "Vectors, matrices, and solving systems with clean steps.",
    bullets: ["Vectors and span", "Matrix multiplication meaning", "Row reduction (RREF)", "Systems: unique/infinite/no solutions"],
    lecture: {
      sections: [
        {
          h: "1) Vectors as objects you can add and scale",
          p: [
            "A vector is an element of ℝⁿ. You can add vectors and multiply by scalars.",
            "A linear combination is a₁v₁ + a₂v₂ + … + a_k v_k.",
          ],
        },
        {
          h: "2) Span and linear independence",
          p: [
            "Span is the set of all linear combinations of given vectors.",
            "Vectors are linearly independent if the only solution to a₁v₁+…+a_k v_k=0 is all aᵢ=0.",
          ],
        },
        {
          h: "3) Matrices and systems",
          p: [
            "A system of linear equations can be written as Ax=b.",
            "Row operations correspond to solving while keeping the solution set the same.",
          ],
        },
        {
          h: "4) Row-reduction (RREF) workflow",
          p: [
            "Write the augmented matrix [A|b].",
            "Use row operations to get leading 1s and zeros above/below pivots.",
            "Read solutions: unique / infinite / none depending on pivots and contradictions.",
          ],
        },
        {
          h: "5) Quick interpretation",
          p: [
            "Unique solution: pivot in every variable column.",
            "Infinite solutions: at least one free variable (not every variable has a pivot).",
            "No solution: a row like [0 0 … 0 | 1].",
          ],
        },
        {
          h: "Practice prompts",
          p: ["Solve a 3×3 system by RREF and classify the solution type.", "Decide if two vectors span ℝ² and explain."],
        },
      ],
    },
  },
  {
    id: "matrices-determinants",
    level: "he",
    branchKey: "linearAlgebra",
    title: "Matrices & determinants",
    tags: ["Higher Ed", "Linear Algebra"],
    blurb: "Compute reliably and know what determinants are telling you.",
    bullets: ["2×2 and 3×3 determinants", "Invertibility and det ≠ 0", "Geometric scaling intuition", "Common sign mistakes"],
  },
  {
    id: "vectors-dot-cross",
    level: "he",
    branchKey: "linearAlgebra",
    title: "Vectors: dot and cross products",
    tags: ["Higher Ed", "Vectors"],
    blurb: "Angle, projection, and area/normal vectors with one toolkit.",
    bullets: ["Dot product = alignment", "Projection formula idea", "Cross product magnitude = area", "Right-hand rule basics"],
  },
  {
    id: "discrete-proofs",
    level: "he",
    branchKey: "discreteMath",
    title: "Discrete math: proof patterns",
    tags: ["Higher Ed", "Discrete"],
    blurb: "Build confidence in induction and contradiction by following repeatable steps.",
    bullets: ["Mathematical induction template", "Strong induction (when needed)", "Contradiction structure", "Proof hygiene: define variables"],
  },
  {
    id: "combinatorics-counting",
    level: "he",
    branchKey: "combinatorics",
    title: "Counting: permutations, combinations, and binomial reasoning",
    tags: ["Higher Ed", "Combinatorics"],
    blurb: "Pick the right counting model quickly and avoid double-counting.",
    bullets: ["Permutation vs combination decision", "nPr and nCr meaning", "Complement counting", "Binomial coefficients interpretation"],
  },
  {
    id: "graph-theory",
    level: "he",
    branchKey: "graphTheory",
    title: "Graph theory basics",
    tags: ["Higher Ed", "Graph Theory"],
    blurb: "Vertices/edges, degrees, paths, and what to check first in a problem.",
    bullets: ["Degree and handshake lemma", "Paths, cycles, connectivity", "Trees and spanning trees", "Bipartite graphs idea"],
  },
  {
    id: "differential-equations",
    level: "he",
    branchKey: "differentialEquations",
    title: "Differential equations: first-order starters",
    tags: ["Higher Ed", "Differential Equations"],
    blurb: "Recognise separable and linear first-order forms and solve step-by-step.",
    bullets: ["Separable ODEs", "Linear ODEs with integrating factor", "Initial value problems", "Interpretation (growth/decay)"],
  },
  {
    id: "statistics-inference",
    level: "he",
    branchKey: "statisticsProbability",
    title: "Inference: confidence intervals and hypothesis tests",
    tags: ["Higher Ed", "Statistics"],
    blurb: "A clean workflow: assumptions → statistic → distribution → decision.",
    bullets: ["Confidence interval meaning", "Type I/II errors and power", "p-values as evidence scale", "Assumptions checklist"],
  },
  {
    id: "numerical-methods",
    level: "he",
    branchKey: "numericalMethods",
    title: "Numerical methods: root finding",
    tags: ["Higher Ed", "Numerical"],
    blurb: "Approximate solutions when algebra won’t: reliable iterations and error checks.",
    bullets: ["Bisection method", "Newton’s method idea", "Stopping criteria", "When iterations fail"],
  },
  {
    id: "optimization",
    level: "he",
    branchKey: "optimization",
    title: "Optimization: calculus workflow",
    tags: ["Higher Ed", "Optimization"],
    blurb: "Translate words to variables, optimize, and interpret the answer correctly.",
    bullets: ["Define variables and constraints", "Build objective function", "Differentiate and solve critical points", "Sanity check (units + context)"],
  },
  {
    id: "number-theory",
    level: "he",
    branchKey: "numberTheory",
    title: "Number theory: modular arithmetic",
    tags: ["Higher Ed", "Number Theory"],
    blurb: "Congruences, inverses, and pattern spotting with clean notation.",
    bullets: ["Congruence notation", "Modular inverses (when they exist)", "Fermat/Euler intuition (light)", "Common simplifications"],
  },
  {
    id: "abstract-algebra",
    level: "he",
    branchKey: "abstractAlgebra",
    title: "Abstract algebra: groups (first look)",
    tags: ["Higher Ed", "Abstract Algebra"],
    blurb: "What a group is, why it matters, and how to test examples quickly.",
    bullets: ["Closure/associativity/identity/inverse", "Subgroups: basic tests", "Cyclic groups idea", "Examples and non-examples"],
  },
  {
    id: "real-analysis",
    level: "he",
    branchKey: "realAnalysis",
    title: "Real analysis: sequences and limits (intuition + rigor)",
    tags: ["Higher Ed", "Real Analysis"],
    blurb: "Bridge calculus intuition with definitions you can actually use.",
    bullets: ["ε–N definition idea", "Monotone convergence intuition", "Cauchy sequences", "Bounding strategies"],
  },
  {
    id: "complex-analysis",
    level: "he",
    branchKey: "complexAnalysis",
    title: "Complex numbers: algebra and geometry",
    tags: ["Higher Ed", "Complex Analysis"],
    blurb: "Work in the complex plane: polar form, multiplication, and roots.",
    bullets: ["a + bi basics", "Magnitude/argument", "Polar/exponential form", "De Moivre and roots"],
  },
  {
    id: "topology",
    level: "he",
    branchKey: "topology",
    title: "Topology: open sets (first intuition)",
    tags: ["Higher Ed", "Topology"],
    blurb: "Understand “closeness” abstractly: open/closed and continuity idea.",
    bullets: ["Metric intuition", "Open vs closed sets", "Neighborhoods", "Continuity as preimage of open sets"],
  },
];

const notesGrid = $("#notes-grid");
const notesSearch = $("#notes-search");
const levelButtons = $$(".seg-btn[data-level]");
let notesLevel = "all";

function matchesNote(note, q) {
  if (!q) return true;
  const hay = `${note.title} ${note.blurb} ${note.tags.join(" ")} ${note.bullets.join(" ")} ${note.id}`.toLowerCase();
  return hay.includes(q.toLowerCase().trim());
}

function renderNotes() {
  if (!notesGrid) return;
  const q = notesSearch?.value || "";
  const filtered = NOTES.filter((n) => (notesLevel === "all" ? true : n.level === notesLevel)).filter((n) =>
    matchesNote(n, q)
  );
  notesGrid.innerHTML = filtered
    .map((n) => {
      const tags = n.tags.map((t) => `<span class="pill">${t}</span>`).join(" ");
      return `
        <article class="card reveal is-in" data-note="${n.id}">
          <div class="card-top">
            <div class="chips" aria-label="Tags">${tags}</div>
            <h3 class="card-title">${n.title}</h3>
            <p class="card-desc">${n.blurb}</p>
          </div>
          <div class="card-actions">
            <button class="btn btn-small" type="button" data-open="note" data-note="${n.id}">Open note</button>
            <button class="btn btn-small btn-ghost" type="button" data-topic-jump="${n.id}">Find practice</button>
            <button class="btn btn-small btn-ghost" type="button" data-jump-formulas="${n.branchKey || "all"}">Formulas</button>
          </div>
        </article>`;
    })
    .join("");

  if (filtered.length === 0) {
    notesGrid.innerHTML = `
      <div class="callout" role="status">
        <div class="callout-title">No results</div>
        <div class="callout-body">Try clearing search, or switch Level back to “All”.</div>
      </div>`;
  }
}

levelButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    notesLevel = btn.dataset.level;
    levelButtons.forEach((b) => {
      const active = b === btn;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", active ? "true" : "false");
    });
    renderNotes();
  });
});

notesSearch?.addEventListener("input", () => renderNotes());
renderNotes();

function renderNoteModal(noteId) {
  const note = NOTES.find((n) => n.id === noteId);
  if (!note) return;
  const bullets = note.bullets.map((b) => `<li>${b}</li>`).join("");
  const lectureSections = (note.lecture?.sections || [])
    .map((s) => {
      const paras = (s.p || []).map((p) => `<p style="margin: 8px 0 0;">${escapeHtml(p)}</p>`).join("");
      const examples = (s.ex || [])
        .map((x) => `<div class="video-item"><div><strong>Example</strong></div><div class="mono">${escapeHtml(x)}</div></div>`)
        .join("");
      return `
        <div class="video-item">
          <div><strong>${escapeHtml(s.h || "")}</strong></div>
          <div>${paras}</div>
        </div>
        ${examples}
      `;
    })
    .join("");
  const lectureBlock =
    lectureSections.length > 0
      ? `
        <details class="video-item" style="padding: 0;">
          <summary style="padding: 12px; cursor: pointer;"><strong>Full lecture notes</strong> <span style="color: rgba(23, 19, 31, 0.62); font-size: 13px;">(tap to expand)</span></summary>
          <div style="padding: 0 12px 12px;">${lectureSections}</div>
        </details>
      `
      : "";
  openModal({
    title: note.title,
    bodyHTML: `
      <div class="video-item">
        <div><strong>Summary</strong></div>
        <div>${escapeHtml(note.blurb)}</div>
      </div>
      <div class="video-item">
        <div><strong>Key points</strong></div>
        <ul style="margin:8px 0 0; padding-left: 20px;">${bullets}</ul>
      </div>
      <div class="card-actions" style="margin-top: 10px;">
        <button class="btn btn-small" type="button" data-jump-formulas="${note.branchKey || "all"}">Open formulas</button>
        <button class="btn btn-small btn-ghost" type="button" data-topic-jump="${note.id}">Find practice</button>
      </div>
      ${lectureBlock}
      <div class="callout" style="margin-top: 12px;">
        <div class="callout-title">Next</div>
        <div class="callout-body">Go to <span class="mono">Worksheets</span> and generate a set for this topic.</div>
      </div>`,
  });
}

document.addEventListener("click", (e) => {
  const btn = e.target?.closest?.('[data-open="note"]');
  if (!btn) return;
  renderNoteModal(btn.dataset.note);
});

// Topic jump chips: open best matching resource (note/video/worksheet), else fall back to searching Notes.
function jumpToTopic(topicId) {
  if (NOTES.some((n) => n.id === topicId)) {
    renderNoteModal(topicId);
    return;
  }
  if (VIDEO_LIBRARY[topicId]) {
    renderVideoList(topicId);
    return;
  }

  const g12 = WS_TOPICS?.g12?.find?.((t) => t.key === topicId);
  if (g12) {
    goToWorksheet("g12", topicId);
    return;
  }
  const he = WS_TOPICS?.he?.find?.((t) => t.key === topicId);
  if (he) {
    goToWorksheet("he", topicId);
    return;
  }

  const note = NOTES.find((n) => n.id === topicId);
  const q = note ? note.title.split(":")[0] : topicId;
  const target = $("#notes");
  if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  if (notesSearch) {
    notesSearch.value = q;
    renderNotes();
    notesSearch.focus();
  }
}

document.addEventListener("click", (e) => {
  const chip = e.target?.closest?.("[data-topic-jump]");
  if (!chip) return;
  jumpToTopic(chip.dataset.topicJump);
});

// -------------------------
// Quick practice (hero)
// -------------------------
const quickProblem = $("#quick-problem");
const quickAnswer = $("#quick-answer");
const quickCheck = $("#quick-check");
const quickNew = $("#quick-new");
const quickFeedback = $("#quick-feedback");
let quick = { prompt: "", answer: "" };

function newQuickProblem() {
  const type = randInt(1, 3);
  if (type === 1) {
    // Solve ax + b = c
    const a = randInt(2, 9) * (Math.random() < 0.5 ? -1 : 1);
    const x = randInt(-9, 9);
    const b = randInt(-12, 12);
    const c = a * x + b;
    quick = { prompt: `Solve for x: ${a}x ${b < 0 ? "−" : "+"} ${Math.abs(b)} = ${c}`, answer: String(x) };
  } else if (type === 2) {
    // Evaluate a quadratic
    const a = randInt(-3, 3) || 2;
    const b = randInt(-5, 5);
    const c = randInt(-9, 9);
    const x = randInt(-3, 3);
    const y = a * x * x + b * x + c;
    quick = { prompt: `Compute: f(x) = ${a}x² ${b < 0 ? "−" : "+"} ${Math.abs(b)}x ${c < 0 ? "−" : "+"} ${Math.abs(c)}. Find f(${x}).`, answer: String(y) };
  } else {
    // Trig special angles (degrees)
    const angles = [0, 30, 45, 60, 90];
    const ang = angles[randInt(0, angles.length - 1)];
    const func = ["sin", "cos"][randInt(0, 1)];
    const val = (() => {
      const table = {
        sin: { 0: "0", 30: "1/2", 45: "√2/2", 60: "√3/2", 90: "1" },
        cos: { 0: "1", 30: "√3/2", 45: "√2/2", 60: "1/2", 90: "0" },
      };
      return table[func][ang];
    })();
    quick = { prompt: `Exact value: ${func}(${ang}°) = ? (use 0, 1/2, √2/2, √3/2, 1)`, answer: val };
  }

  if (quickProblem) quickProblem.textContent = quick.prompt;
  if (quickAnswer) quickAnswer.value = "";
  if (quickFeedback) quickFeedback.textContent = "";
}

function normalizeMathAnswer(s) {
  return String(s || "")
    .trim()
    .replace(/\s+/g, "")
    .replace(/-/g, "−"); // allow a consistent minus in UI, accept regular '-' too via fallback below
}

function checkQuick() {
  const raw = quickAnswer?.value || "";
  const a = normalizeMathAnswer(raw).replace(/−/g, "-");
  const expected = normalizeMathAnswer(quick.answer).replace(/−/g, "-");
  const ok = a.toLowerCase() === expected.toLowerCase();
  if (quickFeedback) quickFeedback.textContent = ok ? "Correct ✓" : `Not quite — answer: ${quick.answer}`;
}

quickNew?.addEventListener("click", newQuickProblem);
quickCheck?.addEventListener("click", checkQuick);
quickAnswer?.addEventListener("keydown", (e) => {
  if (e.key === "Enter") checkQuick();
});
newQuickProblem();

// -------------------------
// Game: Equation Sprint (60s)
// -------------------------
const gameMode = $("#game-mode");
const gameTime = $("#game-time");
const gameScore = $("#game-score");
const gameProblem = $("#game-problem");
const gameAnswer = $("#game-answer");
const gameStart = $("#game-start");
const gameSubmit = $("#game-submit");
const gameFeedback = $("#game-feedback");

let game = {
  running: false,
  t: 60,
  score: 0,
  timer: null,
  current: { prompt: "", answer: "" },
};

function makeGameProblem(level) {
  if (level === "he") {
    // Derivative at a point: f(x) = ax^3 + bx^2 + cx + d. Find f'(k).
    const a = randInt(-3, 3) || 2;
    const b = randInt(-6, 6);
    const c = randInt(-8, 8);
    const d = randInt(-6, 6);
    const k = randInt(-2, 3);
    const derivAt = (3 * a * k * k) + (2 * b * k) + c;
    return {
      prompt: `If f(x) = ${a}x^3 ${b < 0 ? "−" : "+"} ${Math.abs(b)}x^2 ${c < 0 ? "−" : "+"} ${Math.abs(c)}x ${d < 0 ? "−" : "+"} ${Math.abs(d)}, find f'(${k}).`,
      answer: String(derivAt),
    };
  }

  // Senior High: solve ax + b = cx + d
  let a = randInt(-9, 9);
  let c = randInt(-9, 9);
  while (a === c) c = randInt(-9, 9);
  if (a === 0) a = 4;
  if (c === 0) c = -2;
  const x = randInt(-6, 6);
  const b = randInt(-10, 10);
  const d = a * x + b - c * x;

  const left = `${a}x ${b < 0 ? "−" : "+"} ${Math.abs(b)}`;
  const right = `${c}x ${d < 0 ? "−" : "+"} ${Math.abs(d)}`;
  return { prompt: `Solve: ${left} = ${right}`, answer: String(x) };
}

function gameSetProblem() {
  const level = gameMode?.value || "g12";
  game.current = makeGameProblem(level);
  if (gameProblem) gameProblem.textContent = game.current.prompt;
  if (gameAnswer) gameAnswer.value = "";
  if (gameFeedback) gameFeedback.textContent = "";
  gameAnswer?.focus();
}

function gameSetUI() {
  if (gameTime) gameTime.textContent = String(game.t);
  if (gameScore) gameScore.textContent = String(game.score);
}

function gameStop(msg) {
  game.running = false;
  if (game.timer) window.clearInterval(game.timer);
  game.timer = null;
  gameStart && (gameStart.textContent = "Start");
  gameSubmit && (gameSubmit.disabled = true);
  gameAnswer && (gameAnswer.disabled = true);
  if (gameFeedback) gameFeedback.textContent = msg || "Time!";
}

function gameStartRun() {
  if (game.running) {
    gameStop("Stopped.");
    return;
  }
  game.running = true;
  game.t = 60;
  game.score = 0;
  gameSetUI();
  gameAnswer && (gameAnswer.disabled = false);
  gameSubmit && (gameSubmit.disabled = false);
  gameStart && (gameStart.textContent = "Stop");
  gameSetProblem();

  game.timer = window.setInterval(() => {
    game.t -= 1;
    gameSetUI();
    if (game.t <= 0) gameStop("Time! Final score: " + game.score);
  }, 1000);
}

function gameCheck() {
  if (!game.running) return;
  const raw = normalizeMathAnswer(gameAnswer?.value || "").replace(/−/g, "-");
  const expected = normalizeMathAnswer(game.current.answer).replace(/−/g, "-");
  const ok = raw.toLowerCase() === expected.toLowerCase();
  if (ok) {
    game.score += 10;
    if (gameFeedback) gameFeedback.textContent = "Correct +10";
  } else {
    game.score = clamp(game.score - 3, 0, 9999);
    if (gameFeedback) gameFeedback.textContent = `Nope (−3). Answer: ${game.current.answer}`;
  }
  gameSetUI();
  gameSetProblem();
}

gameStart?.addEventListener("click", gameStartRun);
gameSubmit?.addEventListener("click", gameCheck);
gameAnswer?.addEventListener("keydown", (e) => {
  if (e.key === "Enter") gameCheck();
});
if (gameAnswer) gameAnswer.disabled = true;

// -------------------------
// Identity builder steps
// -------------------------
const identityNext = $("#identity-next");
const identityReset = $("#identity-reset");
const identitySteps = $$("#identity-steps .step");
let identityIdx = 0;

function identityRevealNext() {
  if (identityIdx >= identitySteps.length) return;
  identitySteps[identityIdx].classList.remove("is-hidden");
  identitySteps[identityIdx].style.filter = "none";
  identitySteps[identityIdx].style.opacity = "1";
  identityIdx += 1;
}

function identityResetAll() {
  identityIdx = 0;
  identitySteps.forEach((el) => el.classList.add("is-hidden"));
}

identityNext?.addEventListener("click", identityRevealNext);
identityReset?.addEventListener("click", identityResetAll);
identityResetAll();

// -------------------------
// Worksheets generator
// -------------------------
const wsLevel = $("#ws-level");
const wsTopic = $("#ws-topic");
const wsCount = $("#ws-count");
const wsAnswers = $("#ws-answers");
const wsGenerate = $("#ws-generate");
const wsPrint = $("#ws-print");
const wsPaper = $("#ws-paper");

const WS_TOPICS = {
  g12: [
    { key: "linear", label: "Linear equations", branchKey: "algebra" },
    { key: "quadratic", label: "Quadratics (factor/roots)", branchKey: "algebra" },
    { key: "functionsEval", label: "Functions (evaluate)", branchKey: "functions" },
    { key: "exponentsLogs", label: "Exponents & logs (solve)", branchKey: "algebra" },
    { key: "trig", label: "Trig values (special angles)", branchKey: "trigonometry" },
    { key: "analyticGeo", label: "Analytic geometry (lines)", branchKey: "analyticGeometry" },
    { key: "sequences", label: "Sequences & series (basic)", branchKey: "precalculus" },
    { key: "stats", label: "Statistics (mean/median)", branchKey: "statisticsProbability" },
    { key: "prob", label: "Probability (simple)", branchKey: "statisticsProbability" },
    { key: "geometry", label: "Geometry (area/volume)", branchKey: "geometry" },
  ],
  he: [
    { key: "limits", label: "Limits (simplify)", branchKey: "calculus" },
    { key: "deriv", label: "Derivatives (polynomials)", branchKey: "calculus" },
    { key: "integral", label: "Integrals (basic)", branchKey: "calculus" },
    { key: "matrices", label: "Matrices (2×2 determinants)", branchKey: "linearAlgebra" },
    { key: "vectors", label: "Vectors (dot product)", branchKey: "linearAlgebra" },
    { key: "diffEq", label: "Differential equations (separable)", branchKey: "differentialEquations" },
    { key: "discreteMod", label: "Discrete math (mod arithmetic)", branchKey: "discreteMath" },
    { key: "optimizationWs", label: "Optimization (critical points)", branchKey: "optimization" },
    { key: "statsCI", label: "Statistics (quick CI)", branchKey: "statisticsProbability" },
    { key: "logs", label: "Exponentials & logs (solve)", branchKey: "algebra" },
  ],
};

function wsPopulateTopics() {
  if (!wsTopic || !wsLevel) return;
  const level = wsLevel.value || "g12";
  wsTopic.innerHTML = WS_TOPICS[level].map((t) => `<option value="${t.key}">${t.label}</option>`).join("");
}

function wsProblem(level, topicKey) {
  // Returns {q, a} strings.
  if (level === "g12") {
    if (topicKey === "linear") {
      const a = randInt(2, 9) * (Math.random() < 0.5 ? -1 : 1);
      const x = randInt(-9, 9);
      const b = randInt(-12, 12);
      const c = a * x + b;
      return { q: `${a}x ${b < 0 ? "−" : "+"} ${Math.abs(b)} = ${c}`, a: `x = ${x}` };
    }
    if (topicKey === "quadratic") {
      const r1 = randInt(-6, 6);
      const r2 = randInt(-6, 6);
      const b = -(r1 + r2);
      const c = r1 * r2;
      return { q: `Solve: x² ${b < 0 ? "−" : "+"} ${Math.abs(b)}x ${c < 0 ? "−" : "+"} ${Math.abs(c)} = 0`, a: `x = ${r1}, ${r2}` };
    }
    if (topicKey === "functionsEval") {
      const a = randInt(-4, 4) || 2;
      const b = randInt(-8, 8);
      const c = randInt(-10, 10);
      const x = randInt(-3, 4);
      const y = a * x * x + b * x + c;
      return { q: `If f(x) = ${a}x² ${b < 0 ? "−" : "+"} ${Math.abs(b)}x ${c < 0 ? "−" : "+"} ${Math.abs(c)}, find f(${x}).`, a: `${y}` };
    }
    if (topicKey === "exponentsLogs") {
      const isLog = Math.random() < 0.5;
      if (!isLog) {
        const base = [2, 3, 5][randInt(0, 2)];
        const x = randInt(1, 6);
        const rhs = Math.pow(base, x);
        return { q: `Solve for x: ${base}^x = ${rhs}`, a: `x = ${x}` };
      }
      const base = [2, 10][randInt(0, 1)];
      const x = randInt(1, 5);
      const rhs = Math.pow(base, x);
      return { q: `Solve for x: log_${base}(x) = ${x}`, a: `x = ${rhs}` };
    }
    if (topicKey === "trig") {
      const angles = [0, 30, 45, 60, 90];
      const ang = angles[randInt(0, angles.length - 1)];
      const func = ["sin", "cos"][randInt(0, 1)];
      const table = {
        sin: { 0: "0", 30: "1/2", 45: "√2/2", 60: "√3/2", 90: "1" },
        cos: { 0: "1", 30: "√3/2", 45: "√2/2", 60: "1/2", 90: "0" },
      };
      return { q: `Exact value: ${func}(${ang}°)`, a: `${func}(${ang}°) = ${table[func][ang]}` };
    }
    if (topicKey === "analyticGeo") {
      const x1 = randInt(-6, 6);
      const y1 = randInt(-6, 6);
      let x2 = randInt(-6, 6);
      while (x2 === x1) x2 = randInt(-6, 6);
      const y2 = randInt(-6, 6);
      const dy = y2 - y1;
      const dx = x2 - x1;
      const g = gcd(dy, dx);
      const mNum = dy / g;
      const mDen = dx / g;
      const m = mDen === 1 ? `${mNum}` : `${mNum}/${mDen}`;
      return { q: `Find the slope of the line through (${x1}, ${y1}) and (${x2}, ${y2}).`, a: `m = ${m}` };
    }
    if (topicKey === "sequences") {
      // Arithmetic sequence: find nth term.
      const a1 = randInt(-6, 9);
      const d = randInt(-5, 8) || 3;
      const n = randInt(6, 18);
      const an = a1 + (n - 1) * d;
      return { q: `Arithmetic sequence with a₁ = ${a1}, d = ${d}. Find a_${n}.`, a: `a_${n} = ${an}` };
    }
    if (topicKey === "stats") {
      const nums = Array.from({ length: 5 }, () => randInt(2, 18));
      const sum = nums.reduce((acc, v) => acc + v, 0);
      const mean = sum / nums.length;
      const sorted = nums.slice().sort((a, b) => a - b);
      const median = sorted[2];
      return { q: `Data: ${nums.join(", ")}. Find the mean and median.`, a: `mean = ${mean.toFixed(2)}, median = ${median}` };
    }
    if (topicKey === "geometry") {
      const r = randInt(2, 12);
      return { q: `A circle has radius r = ${r}. Find its area (in terms of π).`, a: `${r * r}π` };
    }
    // probability
    const total = randInt(8, 16);
    const favorable = randInt(1, total - 1);
    const g = gcd(favorable, total);
    return { q: `A bag has ${total} marbles. ${favorable} are red. P(red) = ? (simplify)`, a: `P = ${favorable / g}/${total / g}` };
  }

  // Higher Ed
  if (topicKey === "deriv") {
    const a = randInt(-4, 4) || 2;
    const b = randInt(-6, 6);
    const c = randInt(-8, 8);
    const k = randInt(-2, 3);
    const ans = 2 * a * k + b; // derivative of ax^2 + bx + c
    return { q: `If f(x) = ${a}x² ${b < 0 ? "−" : "+"} ${Math.abs(b)}x ${c < 0 ? "−" : "+"} ${Math.abs(c)}, find f'(${k}).`, a: `f'(${k}) = ${ans}` };
  }
  if (topicKey === "limits") {
    // Simplify (x^2 - a^2)/(x-a) at x->a
    const a = randInt(-6, 6);
    const ans = 2 * a;
    return { q: `Compute: lim_{x→${a}} (x² − ${a * a}) / (x − ${a})`, a: `${ans}` };
  }
  if (topicKey === "integral") {
    const a = randInt(2, 6);
    const p = randInt(1, 5);
    // ∫ a x^p dx = a/(p+1) x^(p+1) + C
    return { q: `Find: ∫ ${a}x^${p} dx`, a: `${a}/${p + 1} x^${p + 1} + C` };
  }
  if (topicKey === "matrices") {
    const a = randInt(-6, 6);
    const b = randInt(-6, 6);
    const c = randInt(-6, 6);
    const d = randInt(-6, 6);
    return { q: `Find det([[${a}, ${b}], [${c}, ${d}]])`, a: `${a * d - b * c}` };
  }
  if (topicKey === "vectors") {
    const a1 = randInt(-5, 5);
    const a2 = randInt(-5, 5);
    const a3 = randInt(-5, 5);
    const b1 = randInt(-5, 5);
    const b2 = randInt(-5, 5);
    const b3 = randInt(-5, 5);
    const dot = a1 * b1 + a2 * b2 + a3 * b3;
    return { q: `Compute the dot product: ⟨${a1}, ${a2}, ${a3}⟩ · ⟨${b1}, ${b2}, ${b3}⟩`, a: `${dot}` };
  }
  if (topicKey === "diffEq") {
    // dy/dx = k y, y(0)=y0
    const k = randInt(-4, 4) || 2;
    const y0 = randInt(1, 6);
    return { q: `Solve the IVP: dy/dx = ${k}y, y(0) = ${y0}.`, a: `y = ${y0}e^{${k}x}` };
  }
  if (topicKey === "discreteMod") {
    const n = [7, 9, 11, 13][randInt(0, 3)];
    const a = randInt(10, 60);
    const b = randInt(10, 60);
    return { q: `Compute: (${a} · ${b}) mod ${n}`, a: `${(a * b) % n}` };
  }
  if (topicKey === "optimizationWs") {
    // Max/min of a quadratic: f(x)=ax^2+bx+c where a<0 for max.
    const a = -1 * (randInt(1, 4));
    const b = randInt(-8, 8);
    const c = randInt(-6, 12);
    const xv = -b / (2 * a);
    const yv = a * xv * xv + b * xv + c;
    return { q: `Find the x-value where f(x) = ${a}x² ${b < 0 ? "−" : "+"} ${Math.abs(b)}x ${c < 0 ? "−" : "+"} ${Math.abs(c)} is maximized.`, a: `x = ${xv}` };
  }
  if (topicKey === "statsCI") {
    const n = 100;
    const pHat = randInt(30, 70) / 100;
    const se = Math.sqrt((pHat * (1 - pHat)) / n);
    const moe = 1.96 * se;
    const lo = Math.max(0, pHat - moe);
    const hi = Math.min(1, pHat + moe);
    return { q: `For n = ${n} and p̂ = ${pHat.toFixed(2)}, approximate a 95% CI for p using p̂ ± 1.96·SE.`, a: `[${lo.toFixed(2)}, ${hi.toFixed(2)}]` };
  }
  // logs: solve ln(x)=k or log10(x)=k
  const base10 = Math.random() < 0.5;
  const k = randInt(-2, 3);
  return {
    q: base10 ? `Solve: log₁₀(x) = ${k}` : `Solve: ln(x) = ${k}`,
    a: base10 ? `x = 10^${k}` : `x = e^${k}`,
  };
}

function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

function wsGeneratePaper() {
  if (!wsPaper || !wsLevel || !wsTopic) return;
  const level = wsLevel.value || "g12";
  const topicKey = wsTopic.value;
  const topicLabel = WS_TOPICS[level].find((t) => t.key === topicKey)?.label || topicKey;
  const count = clamp(parseInt(wsCount?.value || "12", 10) || 12, 5, 30);
  const show = (wsAnswers?.value || "hide") === "show";

  const qs = Array.from({ length: count }, () => wsProblem(level, topicKey));
  const list = qs
    .map((p, i) => {
      const ans = show ? `<div class="ws-answer">Answer: ${p.a}</div>` : "";
      return `<li><div>${p.q}</div>${ans}</li>`;
    })
    .join("");

  const when = new Date();
  const meta = `${level === "g12" ? "Senior High" : "Higher Ed"} • ${topicLabel} • ${when.toLocaleDateString()}`;

  wsPaper.innerHTML = `
    <h3 class="ws-title">Worksheet</h3>
    <div class="ws-meta">${meta}</div>
    <ol class="ws-list">${list}</ol>
  `;
}

wsLevel?.addEventListener("change", () => {
  wsPopulateTopics();
  wsGeneratePaper();
});
wsTopic?.addEventListener("change", wsGeneratePaper);
wsAnswers?.addEventListener("change", wsGeneratePaper);
wsGenerate?.addEventListener("click", wsGeneratePaper);
wsPrint?.addEventListener("click", () => window.print());

wsPopulateTopics();
wsGeneratePaper();

function goToSection(id) {
  const el = typeof id === "string" ? $(id.startsWith("#") ? id : `#${id}`) : null;
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
  el.focus?.({ preventScroll: true });
}

function goToWorksheet(level, topicKey) {
  if (!wsLevel || !wsTopic) return;
  goToSection("worksheets");
  wsLevel.value = level;
  wsPopulateTopics();
  wsTopic.value = topicKey;
  wsGeneratePaper();
}

function buildContentIndex() {
  const notes = NOTES.map((n) => ({
    type: "note",
    key: n.id,
    title: n.title,
    blurb: n.blurb,
    level: n.level,
    branchKey: n.branchKey,
  }));

  const videoTopics = Object.entries(VIDEO_LIBRARY).map(([key, v]) => ({
    type: "videoTopic",
    key,
    title: v.title,
    blurb: "Playlist links for this topic (add your own YouTube links too).",
    level: v.level,
    branchKey: v.branchKey,
  }));

  const worksheets = [
    ...WS_TOPICS.g12.map((t) => ({
      type: "worksheetTopic",
      key: `g12:${t.key}`,
      title: `Worksheet: ${t.label}`,
      blurb: "Printable practice set with optional answers.",
      level: "g12",
      branchKey: t.branchKey || "algebra",
      ws: { level: "g12", topicKey: t.key },
    })),
    ...WS_TOPICS.he.map((t) => ({
      type: "worksheetTopic",
      key: `he:${t.key}`,
      title: `Worksheet: ${t.label}`,
      blurb: "Printable practice set with optional answers.",
      level: "he",
      branchKey: t.branchKey || "calculus",
      ws: { level: "he", topicKey: t.key },
    })),
  ];

  const games = [
    {
      type: "game",
      key: "equation-sprint",
      title: "Game: Equation Sprint",
      blurb: "Solve fast for points (Senior High or Higher Ed mode).",
      level: "all",
      branchKey: "algebra",
    },
    {
      type: "game",
      key: "identity-builder",
      title: "Game: Identity Builder",
      blurb: "Reveal steps to train trig identity methods.",
      level: "g12",
      branchKey: "trigonometry",
    },
  ];

  const userVideos = loadUserVideos().map((v) => ({
    type: "userVideo",
    key: v.id,
    title: v.title,
    blurb: "Your linked YouTube lesson (embedded).",
    level: v.level,
    branchKey: v.branchKey,
  }));

  const formulas = FORMULAS.slice(0, 120).map((f) => ({
    type: "formula",
    key: f.id,
    title: `Formula: ${f.title}`,
    blurb: f.formula,
    level: "all",
    branchKey: f.branchKey,
  }));

  return [...notes, ...videoTopics, ...userVideos, ...worksheets, ...games, ...formulas];
}

function matchesItem(item, q) {
  if (!q) return true;
  const hay = `${item.title} ${item.blurb || ""} ${branchLabel(item.branchKey)} ${levelLabel(item.level)} ${item.type}`.toLowerCase();
  return hay.includes(q.toLowerCase().trim());
}

function itemMeta(item) {
  const fmt =
    item.type === "note"
      ? "Notes"
      : item.type === "videoTopic" || item.type === "userVideo"
      ? "Videos"
      : item.type === "worksheetTopic"
      ? "Worksheets"
      : item.type === "formula"
      ? "Formulas"
      : "Games";
  const lvl = item.level === "all" ? "All levels" : levelLabel(item.level);
  return `${fmt} • ${branchLabel(item.branchKey)} • ${lvl}`;
}

function openContentByRef({ type, key }) {
  if (type === "note") return renderNoteModal(key);
  if (type === "videoTopic") return renderVideoList(key);
  if (type === "worksheetTopic") {
    const [level, topicKey] = key.split(":");
    return goToWorksheet(level, topicKey);
  }
  if (type === "game") return goToSection("games");
  if (type === "userVideo") {
    const v = loadUserVideos().find((x) => x.id === key);
    if (v) return openUserVideoModal(v);
  }
  if (type === "formula") return openFormulaModal(key);
}

document.addEventListener("click", (e) => {
  const btn = e.target?.closest?.("[data-open-content]");
  if (!btn) return;
  e.preventDefault?.();
  openContentByRef({ type: btn.dataset.openContent, key: btn.dataset.key });
});

// -------------------------
// Home: lesson finder (quick search)
// -------------------------
const lessonSearch = $("#lesson-search");
const lessonResults = $("#lesson-results");

function renderLessonFinder() {
  if (!lessonSearch || !lessonResults) return;
  const q = lessonSearch.value || "";
  const idx = buildContentIndex()
    .filter((it) => matchesItem(it, q))
    .slice(0, 8);

  if (!q.trim()) {
    lessonResults.innerHTML = "";
    lessonResults.dataset.open = "false";
    return;
  }

  if (idx.length === 0) {
    lessonResults.innerHTML = `<div class="finder-item"><div><strong>No results</strong></div><div class="finder-meta">Try a different keyword (e.g. “matrices”, “probability”, “limits”).</div></div>`;
    lessonResults.dataset.open = "true";
    return;
  }

  const rows = idx
    .map(
      (it) => `
      <a class="finder-item" href="#topics" data-open-content="${it.type}" data-key="${it.key}">
        <div><strong>${it.title}</strong></div>
        <div class="finder-meta">${itemMeta(it)}</div>
      </a>
    `
    )
    .join("");
  lessonResults.innerHTML = rows;
  lessonResults.dataset.open = "true";
}

lessonSearch?.addEventListener("input", renderLessonFinder);
document.addEventListener("click", (e) => {
  const t = e.target;
  if (!lessonResults || !lessonSearch) return;
  if (lessonResults.contains(t) || lessonSearch.contains(t)) return;
  lessonResults.dataset.open = "false";
});

// -------------------------
// Videos: add/manage your YouTube links
// -------------------------
const videoForm = $("#video-add-form");
const videoTitle = $("#video-title");
const videoUrl = $("#video-url");
const videoLevel = $("#video-level");
const videoBranch = $("#video-branch");
const videoClear = $("#video-clear");
const videoAddFeedback = $("#video-add-feedback");
const videoUserList = $("#video-user-list");
const videoSearch = $("#video-search");

populateBranchSelect(videoBranch, { includeAll: false });

function renderUserVideos() {
  if (!videoUserList) return;
  const q = (videoSearch?.value || "").trim().toLowerCase();
  const list = loadUserVideos().filter((v) => {
    if (!q) return true;
    const hay = `${v.title} ${v.url} ${branchLabel(v.branchKey)} ${levelLabel(v.level)}`.toLowerCase();
    return hay.includes(q);
  });

  if (list.length === 0) {
    videoUserList.innerHTML = `<div class="callout" role="status" style="margin-top: 0;"><div class="callout-title">No videos</div><div class="callout-body">Add your first YouTube link on the left.</div></div>`;
    return;
  }

  videoUserList.innerHTML = list
    .slice()
    .reverse()
    .map((v) => {
      const meta = `${levelLabel(v.level)} • ${branchLabel(v.branchKey)}`;
      return `
        <div class="video-user-item">
          <div class="video-user-top">
            <div>
              <div class="video-user-title">${v.title}</div>
              <div class="video-user-meta">${meta}</div>
            </div>
            <button class="icon-btn" type="button" aria-label="Delete" data-user-video-delete="${v.id}">✕</button>
          </div>
          <div class="card-actions">
            <button class="btn btn-small" type="button" data-open-content="userVideo" data-key="${v.id}">Open</button>
            <a class="btn btn-small btn-ghost" href="${v.url}" target="_blank" rel="noreferrer">YouTube</a>
          </div>
        </div>
      `;
    })
    .join("");
}

videoSearch?.addEventListener("input", () => {
  renderUserVideos();
  renderTopics();
  renderLessonFinder();
});

videoClear?.addEventListener("click", () => {
  if (videoTitle) videoTitle.value = "";
  if (videoUrl) videoUrl.value = "";
  if (videoAddFeedback) videoAddFeedback.textContent = "";
});

videoForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = (videoTitle?.value || "").trim();
  const url = (videoUrl?.value || "").trim();
  const level = videoLevel?.value || "g12";
  const branchKey = videoBranch?.value || "algebra";

  if (!title || !url) {
    if (videoAddFeedback) videoAddFeedback.textContent = "Please provide a title and a URL.";
    return;
  }

  const parsed = ytParse(url);
  if (!parsed) {
    if (videoAddFeedback) videoAddFeedback.textContent = "Saved (note: not detected as a YouTube video/playlist link for embedding).";
  } else {
    if (videoAddFeedback) videoAddFeedback.textContent = `Saved (${parsed.kind === "playlist" ? "playlist" : "video"}).`;
  }

  const videos = loadUserVideos();
  videos.push({ id: uid(), title, url, level, branchKey, createdAt: new Date().toISOString() });
  saveUserVideos(videos);

  if (videoTitle) videoTitle.value = "";
  if (videoUrl) videoUrl.value = "";

  renderUserVideos();
  renderTopics();
  renderLessonFinder();
});

document.addEventListener("click", (e) => {
  const del = e.target?.closest?.("[data-user-video-delete]");
  if (!del) return;
  const id = del.dataset.userVideoDelete;
  const next = loadUserVideos().filter((v) => v.id !== id);
  saveUserVideos(next);
  renderUserVideos();
  renderTopics();
  renderLessonFinder();
});

// -------------------------
// Topics: filterable explorer across branches
// -------------------------
const topicsGrid = $("#topics-grid");
const topicsSearch = $("#topics-search");
const topicsLevel = $("#topics-level");
const topicsBranch = $("#topics-branch");
const topicsFormat = $("#topics-format");
const branchChips = $("#branch-chips");

populateBranchSelect(topicsBranch, { includeAll: true });

function renderBranchChips() {
  if (!branchChips) return;
  const current = topicsBranch?.value || "all";
  const items = [{ key: "all", label: "All branches" }, ...BRANCHES];
  branchChips.innerHTML = items
    .map((b) => {
      const active = b.key === current;
      return `<button class="chip" type="button" data-branch-chip="${b.key}" aria-pressed="${active ? "true" : "false"}">${b.label}</button>`;
    })
    .join("");
}

document.addEventListener("click", (e) => {
  const btn = e.target?.closest?.("[data-branch-chip]");
  if (!btn || !topicsBranch) return;
  topicsBranch.value = btn.dataset.branchChip;
  renderBranchChips();
  renderTopics();
});

function renderTopics() {
  if (!topicsGrid) return;
  const q = (topicsSearch?.value || "").trim();
  const level = topicsLevel?.value || "all";
  const branch = topicsBranch?.value || "all";
  const fmt = topicsFormat?.value || "all";

  const idx = buildContentIndex()
    .filter((it) => (level === "all" ? true : it.level === level || it.level === "all"))
    .filter((it) => (branch === "all" ? true : it.branchKey === branch))
    .filter((it) => {
      if (fmt === "all") return true;
      if (fmt === "notes") return it.type === "note";
      if (fmt === "videos") return it.type === "videoTopic" || it.type === "userVideo";
      if (fmt === "worksheets") return it.type === "worksheetTopic";
      return it.type === "game";
    })
    .filter((it) => matchesItem(it, q));

  if (idx.length === 0) {
    topicsGrid.innerHTML = `
      <div class="callout" role="status" style="grid-column: 1 / -1;">
        <div class="callout-title">No results</div>
        <div class="callout-body">Try clearing filters or searching a different keyword.</div>
      </div>
    `;
    return;
  }

  topicsGrid.innerHTML = idx
    .slice(0, 60)
    .map((it) => {
      const pills = `
        <span class="pill">${itemMeta(it).split(" • ")[0]}</span>
        <span class="pill">${branchLabel(it.branchKey)}</span>
        <span class="pill">${it.level === "all" ? "All" : levelLabel(it.level)}</span>
      `;
      const actionLabel =
        it.type === "note"
          ? "Open note"
          : it.type === "worksheetTopic"
          ? "Generate"
          : it.type === "game"
          ? "Play"
          : "Open";
      const jumpHref =
        it.type === "note"
          ? "#notes"
          : it.type === "worksheetTopic"
          ? "#worksheets"
          : it.type === "game"
          ? "#games"
          : "#videos";
      return `
        <article class="card reveal is-in">
          <div class="card-top">
            <div class="chips" aria-label="Meta">${pills}</div>
            <h3 class="card-title">${it.title}</h3>
            <p class="card-desc">${it.blurb || ""}</p>
          </div>
          <div class="card-actions">
            <button class="btn btn-small" type="button" data-open-content="${it.type}" data-key="${it.key}">${actionLabel}</button>
            <a class="btn btn-small btn-ghost" href="${jumpHref}">Go to tab</a>
          </div>
        </article>
      `;
    })
    .join("");
}

topicsSearch?.addEventListener("input", () => {
  renderTopics();
  renderLessonFinder();
});
topicsLevel?.addEventListener("change", renderTopics);
topicsBranch?.addEventListener("change", () => {
  renderBranchChips();
  renderTopics();
});
topicsFormat?.addEventListener("change", renderTopics);

renderUserVideos();
renderBranchChips();
renderTopics();
renderLessonFinder();

// -------------------------
// Formulas: render + modal + deep links
// -------------------------
const formulaSearch = $("#formula-search");
const formulaBranch = $("#formula-branch");
const formulaGrid = $("#formula-grid");

populateBranchSelect(formulaBranch, { includeAll: true });

function openFormulaModal(formulaId) {
  const f = FORMULAS.find((x) => x.id === formulaId);
  if (!f) return;
  openModal({
    title: `Formula • ${f.title}`,
    bodyHTML: `
      <div class="video-item">
        <div><strong>Branch</strong></div>
        <div>${escapeHtml(branchLabel(f.branchKey))}</div>
      </div>
      <div class="video-item">
        <div><strong>Formula</strong></div>
        <div class="mono" style="font-size: 16px;">${escapeHtml(f.formula)}</div>
      </div>
      <div class="card-actions" style="margin-top: 10px;">
        <button class="btn btn-small" type="button" data-jump-formulas="${f.branchKey}">Open formula list</button>
      </div>
    `,
  });
}

function renderFormulas() {
  if (!formulaGrid) return;
  const q = (formulaSearch?.value || "").trim().toLowerCase();
  const branch = formulaBranch?.value || "all";

  const filtered = FORMULAS.filter((f) => (branch === "all" ? true : f.branchKey === branch)).filter((f) => {
    if (!q) return true;
    const hay = `${f.title} ${f.formula} ${(f.tags || []).join(" ")} ${branchLabel(f.branchKey)}`.toLowerCase();
    return hay.includes(q);
  });

  if (filtered.length === 0) {
    formulaGrid.innerHTML = `
      <div class="callout" role="status" style="grid-column: 1 / -1;">
        <div class="callout-title">No formulas</div>
        <div class="callout-body">Try clearing search or switching Branch.</div>
      </div>
    `;
    return;
  }

  formulaGrid.innerHTML = filtered
    .slice(0, 90)
    .map((f) => {
      const pills = `
        <span class="pill">Formula</span>
        <span class="pill">${escapeHtml(branchLabel(f.branchKey))}</span>
      `;
      return `
        <article class="card reveal is-in">
          <div class="card-top">
            <div class="chips" aria-label="Meta">${pills}</div>
            <h3 class="card-title">${escapeHtml(f.title)}</h3>
            <p class="card-desc mono" style="font-size: 14px;">${escapeHtml(f.formula)}</p>
          </div>
          <div class="card-actions">
            <button class="btn btn-small" type="button" data-open-content="formula" data-key="${f.id}">Open</button>
            <button class="btn btn-small btn-ghost" type="button" data-jump-formulas="${f.branchKey}">More in branch</button>
          </div>
        </article>
      `;
    })
    .join("");
}

function goToFormulas({ branchKey = "all", query = "" } = {}) {
  goToSection("formulas");
  if (formulaBranch) {
    formulaBranch.value = branchKey || "all";
  }
  if (formulaSearch) {
    formulaSearch.value = query || "";
  }
  renderFormulas();
  formulaSearch?.focus?.();
}

formulaSearch?.addEventListener("input", renderFormulas);
formulaBranch?.addEventListener("change", renderFormulas);
renderFormulas();

document.addEventListener("click", (e) => {
  const btn = e.target?.closest?.("[data-jump-formulas]");
  if (!btn) return;
  goToFormulas({ branchKey: btn.dataset.jumpFormulas || "all" });
});

// -------------------------
// Quick tools (floating) interactions
// -------------------------
const quicktoolsToggle = $("#quicktools-toggle");
const quicktoolsPanel = $("#quicktools-panel");
function setQuicktoolsOpen(open) {
  if (!quicktoolsToggle || !quicktoolsPanel) return;
  quicktoolsToggle.setAttribute("aria-expanded", open ? "true" : "false");
  quicktoolsPanel.hidden = !open;
  if (open) {
    floatBranch?.focus?.();
  }
}

quicktoolsToggle?.addEventListener("click", () => {
  const open = quicktoolsToggle.getAttribute("aria-expanded") === "true";
  setQuicktoolsOpen(!open);
});

document.addEventListener("click", (e) => {
  if (!quicktoolsToggle || !quicktoolsPanel) return;
  const t = e.target;
  const open = quicktoolsToggle.getAttribute("aria-expanded") === "true";
  if (!open) return;
  if (quicktoolsToggle.contains(t) || quicktoolsPanel.contains(t)) return;
  setQuicktoolsOpen(false);
});

document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  setQuicktoolsOpen(false);
});

const floatBranch = $("#float-branch");
populateBranchSelect(floatBranch, { includeAll: true });
if (floatBranch) floatBranch.value = "all";

document.addEventListener("click", (e) => {
  const btn = e.target?.closest?.("[data-float-jump]");
  if (!btn) return;
  const id = btn.dataset.floatJump;
  if (id === "news") {
    const el = $("#news");
    el?.scrollIntoView?.({ behavior: "smooth", block: "start" });
    return;
  }
  goToSection(id);
});

floatBranch?.addEventListener("change", () => {
  const branch = floatBranch.value || "all";
  if (topicsBranch) topicsBranch.value = branch;
  renderBranchChips();
  renderTopics();
  goToSection("topics");
});

// -------------------------
// Trivia ticker (“Did you know…”)
// -------------------------
const tickerText = $("#ticker-text");
const triviaBar = $("#trivia-bar");
const TRIVIA = [
  "the word “algorithm” comes from the mathematician al‑Khwarizmi?",
  "0 is the only number that is neither positive nor negative?",
  "e is the unique number where the function e^x equals its own derivative?",
  "there are infinitely many prime numbers (Euclid proved it over 2,000 years ago)?",
  "a proof is not just an answer — it explains why the answer must be true?",
];

let lastTriviaIdx = -1;
function nextTrivia() {
  if (!tickerText) return;
  if (TRIVIA.length === 0) return;
  let idx = randInt(0, TRIVIA.length - 1);
  if (TRIVIA.length > 1) {
    while (idx === lastTriviaIdx) idx = randInt(0, TRIVIA.length - 1);
  }
  lastTriviaIdx = idx;
  tickerText.textContent = TRIVIA[idx];
}

triviaBar?.addEventListener("click", nextTrivia);
nextTrivia();

// -------------------------
// Recent math news (local JSON, optional GitHub Actions update)
// -------------------------
const newsList = $("#news-list");
async function loadNews() {
  if (!newsList) return;
  try {
    const res = await fetch(`data/news.json?ts=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) throw new Error("bad status");
    const data = await res.json();
    const items = Array.isArray(data.items) ? data.items : [];
    if (items.length === 0) throw new Error("empty");
    newsList.innerHTML = items
      .slice(0, 6)
      .map((it) => {
        const title = escapeHtml(it.title || "News item");
        const href = escapeHtml(it.href || "#");
        const source = escapeHtml(it.source || "");
        const date = escapeHtml(it.date || "");
        return `<div class="video-item"><a href="${href}" target="_blank" rel="noreferrer">${title}</a><small>${source}${source && date ? " • " : ""}${date}</small></div>`;
      })
      .join("");
  } catch {
    newsList.innerHTML = `
      <div class="video-item">
        <div><strong>No live feed yet</strong></div>
        <div>This site can auto-update news on GitHub Pages by generating <span class="mono">data/news.json</span> via GitHub Actions.</div>
      </div>
    `;
  }
}
loadNews();
