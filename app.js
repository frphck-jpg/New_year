const scenes = [...document.querySelectorAll(".scene")];
let current = "intro";
const state = { forest: new Set(), keepsakes: new Set(), sky: new Set(), door: false };
const $ = (id) => document.getElementById(id);

function show(id) {
  scenes.forEach(s => s.classList.toggle("active", s.id === id));
  current = id;
  window.scrollTo({top: 0, behavior: "smooth"});
  try { localStorage.setItem("luna-story-scene", id); } catch {}
}
function markProgress() {
  try {
    localStorage.setItem("luna-story-progress", JSON.stringify({
      forest: [...state.forest], keepsakes: [...state.keepsakes],
      sky: [...state.sky], door: state.door
    }));
  } catch {}
}
try {
  const saved = JSON.parse(localStorage.getItem("luna-story-progress") || "null");
  if (saved) {
    state.forest = new Set(saved.forest || []);
    state.keepsakes = new Set(saved.keepsakes || []);
    state.sky = new Set(saved.sky || []);
    state.door = !!saved.door;
  }
} catch {}

$("beginBtn").addEventListener("click", () => show("forest"));
$("envelope").addEventListener("click", () => $("beginBtn").click());
$("envelope").addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") $("beginBtn").click(); });

document.querySelectorAll(".firefly").forEach((btn, i) => btn.addEventListener("click", () => {
  if (state.forest.has(i)) return;
  state.forest.add(i);
  btn.textContent = "✧";
  btn.style.color = "#fff4d2";
  $("forestMessage").textContent = btn.dataset.message;
  $("starCount").textContent = `Найдено огоньков: ${state.forest.size} из 3`;
  if (state.forest.size === 3) $("toCottage").disabled = false;
  markProgress();
}));
$("toCottage").addEventListener("click", () => show("cottage"));

function keep(id, message) {
  if (state.keepsakes.has(id)) return;
  state.keepsakes.add(id);
  $("cottageMessage").textContent = message;
  if (state.keepsakes.size >= 3) $("toStars").disabled = false;
  markProgress();
}
$("albumBtn").addEventListener("click", () => {
  const album = $("photoStrip");
  album.classList.toggle("hidden");

  album.querySelectorAll("img").forEach(img => {
    img.onerror = () => {
      img.alt = "Не удалось загрузить фотографию";
      img.style.border = "2px solid #e8c987";
    };

    img.onclick = () => {
      window.open(img.src, "_blank");
    };
  });

  keep("album", "Здесь живут наши фотографии. Каждая из них — маленькая история, которую я храню.");
});
$("musicBtn").addEventListener("click", () => {
  toggleMusic();
  keep("music", "Пусть эта мелодия немного побудет рядом с тобой. Если звук не включился, нажми на значок музыки наверху.");
});
$("boxBtn").addEventListener("click", () => {
  $("puzzle").classList.toggle("hidden");
  $("puzzleAnswer").focus();
});
$("checkPuzzle").addEventListener("click", () => {
  const answer = $("puzzleAnswer").value.trim().toLowerCase();
  if (answer.length < 2) {
    $("cottageMessage").textContent = "Подумай о слове, которое объединяет нас. Можно ответить своими словами.";
    return;
  }
  keep("box", "Вот именно. Для меня главное — то, что есть мы. И я очень берегу это.");
  $("puzzle").classList.add("hidden");
});
$("toStars").addEventListener("click", () => show("stars"));

document.querySelectorAll(".sky-star").forEach((btn, i) => btn.addEventListener("click", () => {
  if (state.sky.has(i)) return;
  state.sky.add(i);
  btn.textContent = "✧";
  $("skyMessage").textContent = btn.dataset.message;
  $("skyCount").textContent = `Зажжено звёзд: ${state.sky.size} из 3`;
  if (state.sky.size === 3) {
    $("constellation").classList.remove("hidden");
    $("toDoor").disabled = false;
  }
  markProgress();
}));
$("toDoor").addEventListener("click", () => show("door"));
$("openDoor").addEventListener("click", () => {
  if ($("doorAnswer").value.trim() === "3") {
    state.door = true;
    $("doorMessage").textContent = "Замки открылись. За дверью — самое тёплое место этой сказки. Оно начинается с моих слов для тебя.";
    $("toLetter").disabled = false;
    markProgress();
  } else {
    $("doorMessage").textContent = "Кажется, один из символов просит тебя вспомнить лес. Сколько там было огоньков?";
  }
});
$("toLetter").addEventListener("click", () => show("letter"));
$("restart").addEventListener("click", () => {
  try { localStorage.removeItem("luna-story-progress"); localStorage.removeItem("luna-story-scene"); } catch {}
  location.reload();
});

const audio = $("soundtrack");
let musicOn = false;
async function toggleMusic() {
  if (musicOn) {
    audio.pause(); musicOn = false;
  } else {
    try { await audio.play(); musicOn = true; }
    catch { $("cottageMessage").textContent = "Добавь свой файл soundtrack.mp3 в папку assets/audio, и музыка заиграет."; }
  }
  $("soundToggle").innerHTML = musicOn ? "♫ <span>Выключить</span>" : "♫ <span>Музыка</span>";
}
$("soundToggle").addEventListener("click", toggleMusic);

// Restore collected objects visually if the page is reloaded.
state.forest.forEach(i => {
  const b = document.querySelectorAll(".firefly")[i];
  if (b) { b.textContent = "✧"; b.style.color = "#fff4d2"; }
});
$("starCount").textContent = `Найдено огоньков: ${state.forest.size} из 3`;
if (state.forest.size === 3) $("toCottage").disabled = false;
state.sky.forEach(i => {
  const b = document.querySelectorAll(".sky-star")[i];
  if (b) b.textContent = "✧";
});
$("skyCount").textContent = `Зажжено звёзд: ${state.sky.size} из 3`;
if (state.sky.size === 3) { $("constellation").classList.remove("hidden"); $("toDoor").disabled = false; }
if (state.keepsakes.size === 3) $("toStars").disabled = false;
if (state.door) $("toLetter").disabled = false;
