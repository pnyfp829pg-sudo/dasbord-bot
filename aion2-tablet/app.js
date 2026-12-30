const profileDialog = document.querySelector("#profileDialog");
const questDialog = document.querySelector("#questDialog");
const questList = document.querySelector("#questList");

const defaults = {
  name:"Raven", characterClass:"Gladiator", level:42, xp:18420,
  xpTotal:27000, power:"2.814", hp:"38.940", guild:"Sternenwacht",
  event:"Aionis Segnung", eventMinutes:402
};

let profile = loadProfile();
importSharedData();

function loadProfile() {
  try { return { ...defaults, ...JSON.parse(localStorage.getItem("aion2-profile") || "{}") }; }
  catch (_) { return { ...defaults }; }
}

function saveProfile() {
  localStorage.setItem("aion2-profile", JSON.stringify(profile));
  renderProfile();
}

function base64UrlEncode(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlDecode(value) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function importSharedData() {
  const match = window.location.hash.match(/^#data=(.+)$/);
  if (!match) return;
  try {
    const shared = JSON.parse(base64UrlDecode(match[1]));
    if (shared.profile) {
      profile = { ...defaults, ...shared.profile };
      localStorage.setItem("aion2-profile", JSON.stringify(profile));
    }
    if (Array.isArray(shared.quests)) {
      localStorage.setItem("aion2-quests", JSON.stringify(shared.quests));
    }
  } catch (_) {}
}

function getShareUrl() {
  const quests = [...document.querySelectorAll("#questList .quest-row")].map((row) => ({
    title: row.querySelector(".quest-copy strong").textContent,
    label: row.querySelector(".quest-copy span").textContent,
    progress: row.querySelector(".quest-progress b").textContent,
    done: row.querySelector(".quest-check").classList.contains("done"),
    search: row.dataset.search
  }));
  const payload = base64UrlEncode(JSON.stringify({ profile, quests }));
  return `${window.location.origin}${window.location.pathname}#data=${payload}`;
}

function renderProfile() {
  document.querySelector("#characterName").textContent = profile.name;
  document.querySelector("#characterMeta").textContent = `${profile.characterClass} · LEVEL ${profile.level}`;
  document.querySelector(".profile strong").textContent = profile.name;
  document.querySelector(".profile small").textContent = `Lv. ${profile.level} · ${profile.characterClass}`;
  document.querySelector("#powerValue").textContent = profile.power;
  document.querySelector("#hpValue").textContent = profile.hp;
  document.querySelector(".guild-panel h2").textContent = profile.guild;
  document.querySelector(".timer-label span").textContent = profile.event;

  const percent = profile.xpTotal > 0 ? Math.min(100, Math.round(profile.xp / profile.xpTotal * 100)) : 0;
  document.querySelector(".level-progress span").style.width = `${percent}%`;
  document.querySelector(".quest-progress div span").style.width = "";
  document.querySelector("#xpText").textContent = `${Number(profile.xp).toLocaleString("de-DE")} / ${Number(profile.xpTotal).toLocaleString("de-DE")} XP`;
  document.querySelector("#xpPercent").textContent = `${percent}%`;
  document.querySelector("#connectionDetail").textContent = "Daten lokal gespeichert";
}

renderProfile();

document.querySelector("#editProfileButton").addEventListener("click", () => {
  document.querySelector("#profileName").value = profile.name;
  document.querySelector("#profileClass").value = profile.characterClass;
  document.querySelector("#profileLevel").value = profile.level;
  document.querySelector("#profileXp").value = profile.xp;
  document.querySelector("#profileXpTotal").value = profile.xpTotal;
  document.querySelector("#profilePower").value = profile.power;
  document.querySelector("#profileHp").value = profile.hp;
  document.querySelector("#profileGuild").value = profile.guild;
  document.querySelector("#profileEvent").value = profile.event;
  document.querySelector("#profileEventMinutes").value = profile.eventMinutes;
  profileDialog.showModal();
});

document.querySelectorAll(".close-button").forEach((button) => {
  button.addEventListener("click", () => profileDialog.close());
});

document.querySelector("#profileForm").addEventListener("submit", (event) => {
  event.preventDefault();
  profile = {
    name: document.querySelector("#profileName").value.trim(),
    characterClass: document.querySelector("#profileClass").value.trim(),
    level: Number(document.querySelector("#profileLevel").value),
    xp: Number(document.querySelector("#profileXp").value),
    xpTotal: Number(document.querySelector("#profileXpTotal").value),
    power: document.querySelector("#profilePower").value.trim(),
    hp: document.querySelector("#profileHp").value.trim(),
    guild: document.querySelector("#profileGuild").value.trim(),
    event: document.querySelector("#profileEvent").value.trim(),
    eventMinutes: Number(document.querySelector("#profileEventMinutes").value)
  };
  seconds = profile.eventMinutes * 60;
  saveProfile();
  profileDialog.close();
});

document.querySelector("#themeButton").addEventListener("click", () => {
  document.body.classList.toggle("dark");
});

document.querySelectorAll(".nav-item[data-view]").forEach((item) => {
  item.addEventListener("click", () => {
    document.querySelectorAll(".nav-item[data-view]").forEach((nav) => nav.classList.remove("active"));
    item.classList.add("active");
    document.querySelector("#viewTitle").textContent =
      item.dataset.view === "Übersicht" ? `Guten Abend, ${profile.name}` : item.dataset.view;
  });
});

document.querySelector("#searchInput").addEventListener("input", (event) => {
  const term = event.target.value.toLowerCase();
  document.querySelectorAll("[data-search]").forEach((row) => {
    row.style.display = row.dataset.search.includes(term) ? "grid" : "none";
  });
});

questList.addEventListener("click", (event) => {
  const check = event.target.closest(".quest-check");
  if (!check) return;
  check.classList.toggle("done");
  const row = check.closest(".quest-row");
  row.querySelector(".quest-copy strong").style.textDecoration = check.classList.contains("done") ? "line-through" : "";
  updateQuestCount();
  saveQuests();
});

function updateQuestCount() {
  document.querySelector("#questBadge").textContent = document.querySelectorAll(".quest-check:not(.done)").length;
}

document.querySelector("#addQuestButton").addEventListener("click", () => {
  questDialog.showModal();
  document.querySelector("#questName").focus();
});
document.querySelectorAll(".close-quest").forEach((button) => {
  button.addEventListener("click", () => questDialog.close());
});

document.querySelector("#questForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.querySelector("#questName");
  if (!name.value.trim()) return;
  const category = document.querySelector("#questCategory").value;
  const row = document.createElement("article");
  row.className = "quest-row";
  row.dataset.search = `${name.value.trim()} ${category}`;
  row.innerHTML = `
    <button class="quest-check" aria-label="Quest abhaken"></button>
    <div class="quest-copy"><span></span><strong></strong></div>
    <div class="quest-progress"><b>0%</b><div><span style="width:0%"></span></div></div>`;
  row.querySelector(".quest-copy span").textContent = `${category.toUpperCase()} · NEU`;
  row.querySelector(".quest-copy strong").textContent = name.value.trim();
  questList.prepend(row);
  name.value = "";
  questDialog.close();
  updateQuestCount();
  saveQuests();
});

function saveQuests() {
  const quests = [...questList.querySelectorAll(".quest-row")].map((row) => ({
    title: row.querySelector(".quest-copy strong").textContent,
    label: row.querySelector(".quest-copy span").textContent,
    progress: row.querySelector(".quest-progress b").textContent,
    done: row.querySelector(".quest-check").classList.contains("done"),
    search: row.dataset.search
  }));
  localStorage.setItem("aion2-quests", JSON.stringify(quests));
}

function loadQuests() {
  let quests;
  try { quests = JSON.parse(localStorage.getItem("aion2-quests") || "null"); } catch (_) { quests = null; }
  if (!quests || !quests.length) return;
  questList.innerHTML = "";
  quests.forEach((quest) => {
    const row = document.createElement("article");
    const progress = parseInt(quest.progress, 10) || 0;
    row.className = "quest-row";
    row.dataset.search = quest.search || `${quest.title} ${quest.label}`;
    row.innerHTML = `
      <button class="quest-check${quest.done ? " done" : ""}" aria-label="Quest abhaken"></button>
      <div class="quest-copy"><span></span><strong></strong></div>
      <div class="quest-progress"><b></b><div><span></span></div></div>`;
    row.querySelector(".quest-copy span").textContent = quest.label;
    const title = row.querySelector(".quest-copy strong");
    title.textContent = quest.title;
    title.style.textDecoration = quest.done ? "line-through" : "";
    row.querySelector(".quest-progress b").textContent = `${progress}%`;
    row.querySelector(".quest-progress div span").style.width = `${progress}%`;
    questList.append(row);
  });
  updateQuestCount();
}

loadQuests();

document.querySelector("#shareButton").addEventListener("click", async () => {
  const url = getShareUrl();
  try {
    if (navigator.share) {
      await navigator.share({
        title: "AION 2 Companion",
        text: `${profile.name} · Level ${profile.level} · AION 2 Tablet`,
        url
      });
      return;
    }
  } catch (_) {}

  try {
    await navigator.clipboard.writeText(url);
    const button = document.querySelector("#shareButton");
    const original = button.innerHTML;
    button.innerHTML = "<span>✓</span> Kopiert";
    setTimeout(() => { button.innerHTML = original; }, 1800);
  } catch (_) {
    window.prompt("Link zum Teilen:", url);
  }
});

let seconds = profile.eventMinutes * 60;
setInterval(() => {
  seconds = seconds > 0 ? seconds - 1 : 24 * 60 * 60;
  const hours = String(Math.floor(seconds / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");
  document.querySelector("#timer").textContent = `${hours}:${minutes}:${secs}`;
}, 1000);
