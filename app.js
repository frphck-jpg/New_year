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
const albumPhotos = [
  ["photo1.JPG", "photo2.JPG"],
  ["photo3.JPG", "photo4.JPG"],
  ["photo5.JPG", null]
];

let albumCurrentPage = 0;

function showAlbumPage() {
  const left = $("albumPhotoLeft");
  const right = $("albumPhotoRight");

  left.src = "assets/photos/" + albumPhotos[albumCurrentPage][0];

  if (albumPhotos[albumCurrentPage][1]) {
    right.style.display = "block";
    right.src = "assets/photos/" + albumPhotos[albumCurrentPage][1];
    $("albumCaptionRight").textContent = "Мгновения, которые хочется хранить ❤️";
  } else {
    right.style.display = "none";
    $("albumCaptionRight").textContent = "И это только начало нашей истории...";
  }

  $("albumCaptionLeft").textContent =
    albumCurrentPage === 2 ? "И ещё столько всего впереди..." : "Маленькая часть нашей большой истории ❤️";

  $("albumPageNumber").textContent = `${albumCurrentPage + 1} / 3`;

  $("prevPage").disabled = albumCurrentPage === 0;
  $("nextPage").disabled = albumCurrentPage === 2;
}

$("albumBtn").addEventListener("click", () => {
  $("photoStrip").classList.remove("hidden");
  $("albumCover").classList.remove("hidden");
  $("albumPages").classList.add("hidden");
  $("albumControls").classList.add("hidden");
  keep("album", "Здесь живут наши фотографии. Каждая из них — маленькая история, которую я храню.");
});

$("openAlbum").addEventListener("click", () => {
  $("albumCover").classList.add("hidden");
  $("albumPages").classList.remove("hidden");
  $("albumControls").classList.remove("hidden");
  albumCurrentPage = 0;
  showAlbumPage();
});

$("nextPage").addEventListener("click", () => {
  if (albumCurrentPage < 2) {
    albumCurrentPage++;
    showAlbumPage();
  }
});

$("prevPage").addEventListener("click", () => {
  if (albumCurrentPage > 0) {
    albumCurrentPage--;
    showAlbumPage();
  }
});

$("albumClose").addEventListener("click", () => {
  $("photoStrip").classList.add("hidden");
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

  if (answer !== "любовь") {
    $("cottageMessage").textContent =
      "Не совсем ❤️ Подумай ещё. Какое слово лучше всего описывает нас?";
    return;
  }

  keep("box", "Да. Любовь. Именно это слово объединяет всё, что у нас есть. И я очень берегу её.");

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
