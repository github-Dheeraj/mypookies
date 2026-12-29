const quoteForm = document.querySelector("#quote-form");
const quoteResult = document.querySelector("#quote-result");
const healthButton = document.querySelector("#refresh-health");
const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");
const trackerDots = document.querySelector("#tracker-dots");
const trackerCarousel = document.querySelector("#tracker-carousel");
const heroVideo = document.querySelector(".hero-video");
const petProfileButtons = [...document.querySelectorAll(".pet-profile")];

const fallbackMetrics = [
  { kind: "WEIGHT TRACKING", title: "Weight over time", value: "11.2", unit: "kg", note: "Recorded today · 8-week trend", range: "8 WEEKS", chart: "M0 70 C34 61 47 66 72 52S112 58 139 42 182 48 208 34 245 45 276 25 320 31 360 14" },
  { kind: "VET VISITS", title: "Next vet visit", value: "In 3", unit: "weeks", note: "Routine checkup · reminder saved", range: "CARE LOG", chart: "M0 76 C38 75 49 75 72 67S112 69 139 56 177 60 208 48 245 54 276 37 320 40 360 25" },
  { kind: "VACCINATIONS", title: "Vaccination reminder", value: "Due soon", unit: "", note: "Rabies booster · reminder saved", range: "UP NEXT", chart: "M0 78 C32 78 52 71 72 71S112 71 139 58 180 58 208 43 250 43 276 30 326 29 360 17" },
  { kind: "SLEEP MONITORING", title: "Rest last night", value: "10h 42m", unit: "", note: "Sleep pattern · past 7 nights", range: "7 NIGHTS", chart: "M0 52 C30 57 48 46 72 49S113 34 139 41 180 25 208 32 250 24 276 28 323 14 360 18" },
  { kind: "TEMPERATURE", title: "Latest temperature", value: "38.5", unit: "°C", note: "Latest logged reading · saved to health log", range: "RECENT LOG", chart: "M0 44 C32 39 50 48 72 42S112 45 139 39 180 43 208 35 250 40 276 31 325 36 360 27" },
  { kind: "EXERCISE & MOVEMENT", title: "Active time today", value: "57", unit: "min", note: "Walks and play · movement log", range: "TODAY", chart: "M0 80 C28 78 50 65 72 68S110 48 139 55 180 33 208 42 250 26 276 31 320 13 360 17" },
];

let metrics = fallbackMetrics;
let activeMetric = 0;
let selectedPet = "poppy";
let carouselTimer;

if (heroVideo && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  heroVideo.pause();
  heroVideo.removeAttribute("autoplay");
}

quoteForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = quoteForm.querySelector(".quote-submit");
  const payload = Object.fromEntries(new FormData(quoteForm).entries());
  payload.age = Number(payload.age);
  payload.reimbursement = Number(payload.reimbursement);
  quoteResult.hidden = false;
  quoteResult.classList.remove("error");
  quoteResult.textContent = "Finding a happy starting point…";
  button.disabled = true;

  try {
    const response = await fetch("/api/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "We couldn’t create that estimate.");
    const petName = payload.petName?.trim() || `your ${payload.petType}`;
    quoteResult.innerHTML = `<strong>₹${result.monthlyEstimate}/mo</strong><br />A starting estimate for ${escapeHtml(petName)} with ${result.reimbursement}% reimbursement. Final plan details may vary.`;
  } catch (error) {
    quoteResult.classList.add("error");
    quoteResult.textContent = error.message.includes("fetch")
      ? "Start the myPookies demo server to request a quote."
      : error.message;
  } finally {
    button.disabled = false;
  }
});

function renderTracker(index) {
  activeMetric = (index + metrics.length) % metrics.length;
  const metric = metrics[activeMetric];
  document.querySelector("#tracker-kind").textContent = metric.kind;
  document.querySelector("#tracker-count").textContent = `${String(activeMetric + 1).padStart(2, "0")} / ${String(metrics.length).padStart(2, "0")}`;
  document.querySelector("#tracker-title").textContent = metric.title;
  document.querySelector("#tracker-value").textContent = metric.value;
  document.querySelector("#tracker-unit").textContent = metric.unit;
  document.querySelector("#tracker-note").textContent = metric.note;
  document.querySelector("#tracker-range").textContent = metric.range;
  const tickSets = {
    "8 WEEKS": ["8 weeks ago", "4 weeks", "Today"],
    "CARE LOG": ["Past", "Reminder", "Next"],
    "UP NEXT": ["Given", "Due soon", "Next"],
    "7 NIGHTS": ["7 nights ago", "3 nights", "Last night"],
    "RECENT LOG": ["Earlier", "Recent", "Latest"],
    TODAY: ["Morning", "Afternoon", "Today"],
  };
  const tickLabels = tickSets[metric.range] || ["Earlier", "Recent", "Today"];
  document.querySelector("#tracker-tick-start").textContent = tickLabels[0];
  document.querySelector("#tracker-tick-middle").textContent = tickLabels[1];
  document.querySelector("#tracker-tick-end").textContent = tickLabels[2];
  document.querySelector("#tracker-line").setAttribute("d", metric.chart);
  document.querySelector("#tracker-area").setAttribute("d", `${metric.chart}V96H0Z`);
  document.querySelector(".tracker-chart").setAttribute("aria-label", `${metric.title}: ${metric.value} ${metric.unit}. ${metric.note}`);
  trackerDots.replaceChildren(...metrics.map((item, dotIndex) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = dotIndex === activeMetric ? "tracker-dot active" : "tracker-dot";
    dot.setAttribute("aria-label", `Show ${item.kind.toLowerCase()}`);
    dot.setAttribute("aria-current", String(dotIndex === activeMetric));
    dot.addEventListener("click", () => renderTracker(dotIndex));
    return dot;
  }));
}

document.querySelector("#tracker-prev")?.addEventListener("click", () => renderTracker(activeMetric - 1));
document.querySelector("#tracker-next")?.addEventListener("click", () => renderTracker(activeMetric + 1));
renderTracker(0);

function pauseCarousel() {
  window.clearInterval(carouselTimer);
}

function resumeCarousel() {
  pauseCarousel();
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    carouselTimer = window.setInterval(() => renderTracker(activeMetric + 1), 5200);
  }
}

trackerCarousel?.addEventListener("mouseenter", pauseCarousel);
trackerCarousel?.addEventListener("mouseleave", resumeCarousel);
trackerCarousel?.addEventListener("focusin", pauseCarousel);
trackerCarousel?.addEventListener("focusout", (event) => {
  if (!trackerCarousel.contains(event.relatedTarget)) resumeCarousel();
});
resumeCarousel();

async function refreshHealthSnapshot(showFeedback = false) {
  const original = healthButton?.innerHTML;
  if (showFeedback && healthButton) {
    healthButton.disabled = true;
    healthButton.textContent = "Refreshing…";
  }
  try {
    const response = await fetch(`/api/pets/${selectedPet}/health`);
    if (!response.ok) throw new Error("Could not refresh the wellness snapshot.");
    const data = await response.json();
    if (Array.isArray(data.metrics) && data.metrics.length) metrics = data.metrics;
    document.querySelector(".dash-greeting h3").textContent = data.headline;
    document.querySelector("#dash-pet-name").textContent = `${data.petName} · ${data.species}`;
    document.querySelector("#dash-pet-avatar").textContent = data.emoji;
    renderTracker(0);
    if (showFeedback && healthButton) {
      healthButton.innerHTML = "Updated <span>✓</span>";
      window.setTimeout(() => { healthButton.innerHTML = original; }, 1800);
    }
  } catch {
    if (showFeedback && healthButton) healthButton.innerHTML = "Try again <span>↻</span>";
  } finally {
    if (showFeedback && healthButton) healthButton.disabled = false;
  }
}

healthButton?.addEventListener("click", () => refreshHealthSnapshot(true));
async function selectPet(petId) {
  selectedPet = petId;
  petProfileButtons.forEach((button) => {
    const selected = button.dataset.pet === petId;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-selected", String(selected));
  });
  await refreshHealthSnapshot();
}

petProfileButtons.forEach((button) => button.addEventListener("click", () => selectPet(button.dataset.pet)));
document.querySelectorAll("[data-profile-select]").forEach((button) => button.addEventListener("click", () => {
  selectPet(button.dataset.profileSelect);
  document.querySelector("#wellness").scrollIntoView({ behavior: "smooth", block: "center" });
}));
refreshHealthSnapshot();

menuButton?.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
});

nav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuButton?.setAttribute("aria-expanded", "false");
  menuButton?.setAttribute("aria-label", "Open menu");
}));

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}
