const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".site-nav");
const navigationLinks = [...document.querySelectorAll(".site-nav a")];

function closeMobileNavigation() {
  menuButton?.setAttribute("aria-expanded", "false");
  navigation?.classList.remove("is-open");
}

menuButton?.addEventListener("click", () => {
  const willOpen = menuButton.getAttribute("aria-expanded") !== "true";
  menuButton.setAttribute("aria-expanded", String(willOpen));
  navigation?.classList.toggle("is-open", willOpen);
});

navigationLinks.forEach((link) => link.addEventListener("click", closeMobileNavigation));

function updateNewsAges(now = new Date()) {
  const nowTime = now.getTime();
  const cutoff = nowTime - 30 * 24 * 60 * 60 * 1000;
  document.querySelectorAll(".news-item").forEach((item) => {
    const publishedAt = Date.parse(item.querySelector("time")?.dateTime ?? "");
    const isRecent = publishedAt > cutoff && publishedAt <= nowTime;
    item.classList.toggle("is-recent", isRecent);
    item.classList.toggle("is-old", Number.isFinite(publishedAt) && publishedAt <= cutoff);
    const badge = item.querySelector(".news-new-badge");
    if (badge) badge.hidden = !isRecent;
  });
}

updateNewsAges();
window.addEventListener("pageshow", () => updateNewsAges());

const filterButtons = [...document.querySelectorAll(".filter-button")];
const publications = [...document.querySelectorAll(".publication")];
const publicationSearch = document.querySelector("#publication-search-input");
const publicationEmpty = document.querySelector(".publication-empty");
let activePublicationTopic = "all";

function animateAuthorText(element, text, done) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    element.textContent = text;
    done?.();
    return;
  }

  let cursorPosition = 0;
  const textAdder = window.setInterval(() => {
    element.textContent = text.substring(0, cursorPosition + 1);
    cursorPosition += 1;
    if (cursorPosition === text.length) {
      window.clearInterval(textAdder);
      done?.();
    }
  }, 10);
}

document.querySelectorAll(".more-authors").forEach((element) => {
  let expanded = false;

  const toggleAuthors = () => {
    const targetText = expanded ? element.dataset.collapsed : element.dataset.expanded;
    expanded = !expanded;
    element.removeAttribute("title");
    element.setAttribute("aria-expanded", String(expanded));
    animateAuthorText(element, targetText, () => {
      if (!expanded) element.setAttribute("title", `click to view ${targetText}`);
    });
  };

  element.setAttribute("aria-expanded", "false");
  element.addEventListener("click", toggleAuthors);
  element.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggleAuthors();
    }
  });
});

function updatePublications() {
  const query = publicationSearch?.value.trim().toLocaleLowerCase() ?? "";
  let visibleCount = 0;

  publications.forEach((publication) => {
    const matchesTopic = activePublicationTopic === "all" || publication.dataset.topic === activePublicationTopic;
    const matchesQuery = !query || publication.textContent.toLocaleLowerCase().includes(query);
    publication.hidden = !(matchesTopic && matchesQuery);
    if (publication.hidden) publication.querySelectorAll("video").forEach((video) => video.pause());
    visibleCount += publication.hidden ? 0 : 1;
  });

  if (publicationEmpty) publicationEmpty.hidden = visibleCount !== 0;
}

function resetPublicationFilters() {
  activePublicationTopic = "all";
  filterButtons.forEach((button) => button.classList.toggle("is-active", button.dataset.filter === "all"));
  if (publicationSearch) publicationSearch.value = "";
  updatePublications();
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activePublicationTopic = button.dataset.filter ?? "all";
    filterButtons.forEach((candidate) => candidate.classList.toggle("is-active", candidate === button));
    updatePublications();
  });
});

publicationSearch?.addEventListener("input", updatePublications);
document.querySelectorAll('.experience-papers a[href^="#pub-"]').forEach((link) => {
  link.addEventListener("click", resetPublicationFilters);
});

const searchToggle = document.querySelector(".search-toggle");
const searchOverlay = document.querySelector(".search-overlay");
const searchClose = document.querySelector(".search-close");
const siteSearchInput = document.querySelector("#site-search-input");
const searchResults = document.querySelector(".search-results");
const sectionSearchEntries = [
  {
    id: "about",
    title: "Home",
    detail: "Profile and research keywords",
    text: document.querySelector("#research-keywords")?.textContent ?? "",
  },
  {
    id: "news",
    title: "News",
    detail: "Recent publications, awards, and scholarships",
    text: document.querySelector("#news")?.textContent ?? "",
  },
  {
    id: "publications",
    title: "Publications",
    detail: "Papers, venues, and links",
  },
  {
    id: "experience",
    title: "Experience",
    detail: "Research story and education",
  },
  {
    id: "service",
    title: "Academic Service",
    detail: "Journal reviewing for IEEE TIM and ACM TOMM",
    text: document.querySelector("#service")?.textContent ?? "",
  },
  { id: "contact", title: "Contact", detail: "Email and profile links" },
];
const publicationSearchEntries = publications.map((publication) => ({
  id: publication.id,
  title: publication.querySelector("h3")?.textContent.trim() ?? "Publication",
  detail: publication.querySelector(".venue")?.textContent.trim() ?? "Publication",
  text: publication.textContent,
  publication: true,
}));
const isCvPage = Boolean(document.querySelector(".cv-page"));
const cvSearchEntries = [...document.querySelectorAll(".cv-section")].map((section) => ({
  id: section.id,
  title: section.querySelector("h2")?.textContent.trim() ?? "CV section",
  detail: "Curriculum vitae",
  text: section.textContent,
}));
const homeSearchEntries = sectionSearchEntries.map((entry) => ({
  ...entry,
  href: isCvPage ? `${document.body.dataset.homeUrl ?? "/"}#${entry.id}` : `#${entry.id}`,
}));
const siteSearchEntries = [...cvSearchEntries, ...homeSearchEntries, ...publicationSearchEntries];

function renderSiteSearch() {
  if (!searchResults) return;
  const query = siteSearchInput?.value.trim().toLocaleLowerCase() ?? "";
  const matches = siteSearchEntries
    .filter((entry) => !query || `${entry.title} ${entry.detail} ${entry.text ?? ""}`.toLocaleLowerCase().includes(query))
    .slice(0, query ? 10 : 5);

  searchResults.replaceChildren();

  if (matches.length === 0) {
    const message = document.createElement("p");
    message.textContent = "No matching sections or publications.";
    searchResults.append(message);
    return;
  }

  matches.forEach((entry) => {
    const link = document.createElement("a");
    const detail = document.createElement("small");
    link.className = "search-result";
    link.href = entry.href ?? `#${entry.id}`;
    link.append(document.createTextNode(entry.title));
    detail.textContent = entry.detail;
    link.append(detail);
    link.addEventListener("click", () => {
      if (entry.publication) resetPublicationFilters();
      closeSiteSearch();
    });
    searchResults.append(link);
  });
}

function openSiteSearch() {
  if (!searchOverlay) return;
  searchOverlay.hidden = false;
  document.body.classList.add("search-open");
  if (siteSearchInput) siteSearchInput.value = "";
  renderSiteSearch();
  window.requestAnimationFrame(() => siteSearchInput?.focus());
}

function closeSiteSearch() {
  if (!searchOverlay || searchOverlay.hidden) return;
  searchOverlay.hidden = true;
  document.body.classList.remove("search-open");
  searchToggle?.focus();
}

searchToggle?.addEventListener("click", openSiteSearch);
searchClose?.addEventListener("click", closeSiteSearch);
siteSearchInput?.addEventListener("input", renderSiteSearch);
searchOverlay?.addEventListener("click", (event) => {
  if (event.target === searchOverlay) closeSiteSearch();
});

const messageToggle = document.querySelector(".message-toggle");
const messageDialog = document.querySelector(".message-dialog");
const messageForm = document.querySelector(".message-form");
const messageText = document.querySelector("#message-text");
const messageStatus = document.querySelector(".message-status");
const messageSend = document.querySelector(".message-send");

if (messageDialog && typeof messageDialog.showModal === "function") {
  messageToggle.hidden = false;
  messageToggle.addEventListener("click", () => {
    closeSiteSearch();
    closeMobileNavigation();
    closeThemeMenu();
    messageDialog.showModal();
  });
  messageDialog.querySelector(".message-close").addEventListener("click", () => messageDialog.close());
  messageDialog.addEventListener("close", () => messageToggle.focus());
}

messageForm?.addEventListener("input", () => {
  messageText.setCustomValidity("");
  messageStatus.textContent = "";
});

messageForm?.addEventListener("invalid", (event) => event.target.closest("details")?.setAttribute("open", ""), true);

messageForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (messageSend.disabled) return;
  if (!messageText.value.trim()) {
    messageText.setCustomValidity("Please write a message.");
    messageText.reportValidity();
    return;
  }

  const fields = new FormData(messageForm);
  if (fields.get("_honey")) return;
  fields.set("message", messageText.value.trim());
  if (!String(fields.get("email") ?? "").trim()) fields.delete("email");
  const inputs = [...messageForm.querySelectorAll("input, textarea")];
  inputs.forEach((input) => (input.disabled = true));
  messageSend.disabled = true;
  messageSend.textContent = "Sending…";
  messageForm.setAttribute("aria-busy", "true");
  messageStatus.textContent = "";
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 20000);

  try {
    const response = await fetch(messageForm.action, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: fields,
      signal: controller.signal,
    });
    const result = await response.json();
    if (!response.ok || !(result.success === true || result.success === "true")) throw new Error("Submission was not accepted");
    messageForm.reset();
    messageStatus.textContent = "Thank you! Your note has been sent.";
  } catch {
    messageStatus.textContent = "I couldn't confirm delivery. Your note is still here; please try again or use email below.";
  } finally {
    window.clearTimeout(timeout);
    inputs.forEach((input) => (input.disabled = false));
    messageSend.disabled = false;
    messageSend.textContent = "Send note";
    messageForm.removeAttribute("aria-busy");
  }
});

const themeToggle = document.querySelector(".theme-toggle");
const themeMenu = document.querySelector(".theme-menu");
const themeButtons = [...document.querySelectorAll("[data-theme-value]")];
const themeIconUse = themeToggle?.querySelector("use");
const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
const themeStorageKey = "deokhyun-home-theme";
const validThemes = new Set(["light", "dark", "auto"]);
let themeChoice = "auto";

try {
  const storedTheme = window.localStorage.getItem(themeStorageKey);
  if (storedTheme && validThemes.has(storedTheme)) themeChoice = storedTheme;
} catch {
  themeChoice = "auto";
}

function applyTheme(choice, persist = false) {
  themeChoice = validThemes.has(choice) ? choice : "auto";
  const effectiveTheme = themeChoice === "auto" ? (colorScheme.matches ? "dark" : "light") : themeChoice;
  document.documentElement.dataset.theme = effectiveTheme;
  document.documentElement.dataset.themeChoice = themeChoice;
  themeButtons.forEach((button) => button.classList.toggle("is-selected", button.dataset.themeValue === themeChoice));

  if (themeIconUse) {
    const icon = themeChoice === "light" ? "#icon-sun" : themeChoice === "dark" ? "#icon-moon" : "#icon-monitor";
    themeIconUse.setAttribute("href", icon);
  }

  if (persist) {
    try {
      window.localStorage.setItem(themeStorageKey, themeChoice);
    } catch {
      // The theme still works when storage is unavailable.
    }
  }
}

function closeThemeMenu() {
  if (!themeMenu) return;
  themeMenu.hidden = true;
  themeToggle?.setAttribute("aria-expanded", "false");
}

applyTheme(themeChoice);

themeToggle?.addEventListener("click", () => {
  if (!themeMenu) return;
  const willOpen = themeMenu.hidden;
  themeMenu.hidden = !willOpen;
  themeToggle.setAttribute("aria-expanded", String(willOpen));
});

themeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    applyTheme(button.dataset.themeValue ?? "auto", true);
    closeThemeMenu();
    themeToggle?.focus();
  });
});

colorScheme.addEventListener("change", () => {
  if (themeChoice === "auto") applyTheme("auto");
});

document.addEventListener("click", (event) => {
  if (!event.target.closest(".theme-picker")) closeThemeMenu();
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  closeSiteSearch();
  closeThemeMenu();
  closeMobileNavigation();
});

const observedSections = sectionSearchEntries.map((entry) => document.getElementById(entry.id)).filter(Boolean);

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      const visibleEntry = entries.filter((entry) => entry.isIntersecting).sort((left, right) => right.intersectionRatio - left.intersectionRatio)[0];
      if (!visibleEntry) return;

      navigationLinks.forEach((link) => link.classList.toggle("is-active", link.getAttribute("href") === `#${visibleEntry.target.id}`));
    },
    { rootMargin: "-18% 0px -62%", threshold: [0, 0.1, 0.25, 0.5] }
  );

  observedSections.forEach((section) => sectionObserver.observe(section));
}
