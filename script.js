const songs = [
  {
    title:    "Midnight Drive",
    artist:   "Luna Wave",
    category: "Synthwave",
    src:      "audio/midnight-drive.mp3"
  },
  {
    title:    "Golden Hour",
    artist:   "Amber Sol",
    category: "Lo-Fi",
    src:      "audio/golden-hour.mp3"
  },
  {
    title:    "Electric Pulse",
    artist:   "Neon Circuit",
    category: "Electronic",
    src:      "audio/electric-pulse.mp3"
  },
  {
    title:    "Rainy Café",
    artist:   "Chill Beans",
    category: "Lo-Fi",
    src:      "audio/rainy-cafe.mp3"
  },
  {
    title:    "Starlight Anthem",
    artist:   "Cosmic Drift",
    category: "Synthwave",
    src:      "audio/starlight-anthem.mp3"
  }
];

let currentIndex = 0;
let isPlaying    = false;

const audioElement    = document.getElementById("audio");
const albumArt        = document.getElementById("album-art");
const songTitle       = document.getElementById("song-title");
const songArtist      = document.getElementById("song-artist");

const btnPrev         = document.getElementById("btn-prev");
const btnPlay         = document.getElementById("btn-play");
const btnNext         = document.getElementById("btn-next");

const progressBar     = document.getElementById("progress-bar");
const progressFill    = document.getElementById("progress-fill");
const currentTimeEl   = document.getElementById("current-time");
const durationEl      = document.getElementById("duration");

const volumeSlider    = document.getElementById("volume-slider");

const searchInput     = document.getElementById("search-input");

const playlistEl      = document.getElementById("playlist");

function formatTime(seconds) {
  if (!isFinite(seconds)) return "0:00";

  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

function loadSong(index) {
  const song = songs[index];

  audioElement.src = song.src;
  audioElement.load();

  songTitle.textContent  = song.title;
  songArtist.textContent = song.artist;

  const emojiMap = {
    "Synthwave":   "🌃",
    "Lo-Fi":       "☕",
    "Electronic":  "⚡"
  };
  albumArt.textContent = emojiMap[song.category] || "🎵";

  progressFill.style.width = "0%";
  currentTimeEl.textContent = "0:00";
  durationEl.textContent    = "0:00";

  renderPlaylist(songs);
}

function playSong() {
  audioElement.play();
  isPlaying = true;

  btnPlay.textContent = "⏸";

  albumArt.classList.add("playing");
}

function pauseSong() {
  audioElement.pause();
  isPlaying = false;

  btnPlay.textContent = "▶";

  albumArt.classList.remove("playing");
}

function togglePlay() {
  if (isPlaying) {
    pauseSong();
  } else {
    playSong();
  }
}

function nextSong() {
  currentIndex = (currentIndex + 1) % songs.length;
  loadSong(currentIndex);
  playSong();
}

function prevSong() {
  currentIndex = (currentIndex - 1 + songs.length) % songs.length;
  loadSong(currentIndex);
  playSong();
}

audioElement.addEventListener("timeupdate", () => {
  const { currentTime, duration } = audioElement;

  const percent = (currentTime / duration) * 100;

  progressFill.style.width = `${percent}%`;

  currentTimeEl.textContent = formatTime(currentTime);
  durationEl.textContent    = formatTime(duration);
});

progressBar.addEventListener("click", (event) => {
  const clickX    = event.offsetX;
  const barWidth  = progressBar.clientWidth;

  audioElement.currentTime = (clickX / barWidth) * audioElement.duration;
});

audioElement.addEventListener("ended", () => {
  nextSong();
});

volumeSlider.addEventListener("input", () => {
  audioElement.volume = volumeSlider.value / 100;
});

function renderPlaylist(list) {
  if (list.length === 0) {
    playlistEl.innerHTML = `
      <li class="empty-state">No songs match your search.</li>`;
    return;
  }

  playlistEl.innerHTML = list
    .map((song, i) => {
      const realIndex = songs.indexOf(song);

      const activeClass = realIndex === currentIndex ? "active" : "";

      return `
        <li class="${activeClass}" onclick="playSongAtIndex(${realIndex})">
          <span class="song-number">${realIndex + 1}</span>
          <div class="song-details">
            <div class="name">${song.title}</div>
            <div class="meta">${song.artist}</div>
          </div>
          <span class="category-badge">${song.category}</span>
        </li>`;
    })
    .join("");
}

function playSongAtIndex(index) {
  currentIndex = index;
  loadSong(currentIndex);
  playSong();
}

searchInput.addEventListener("input", () => {
  const query = searchInput.value.toLowerCase().trim();

  if (query === "") {
    renderPlaylist(songs);
    return;
  }

  const filtered = songs.filter((song) => {
    return (
      song.title.toLowerCase().includes(query) ||
      song.category.toLowerCase().includes(query)
    );
  });

  renderPlaylist(filtered);
});

btnPlay.addEventListener("click", togglePlay);
btnPrev.addEventListener("click", prevSong);
btnNext.addEventListener("click", nextSong);

loadSong(currentIndex);
volumeSlider.value = 80;
audioElement.volume = 0.8;

const fileInput  = document.getElementById("file-input");
const btnUpload  = document.getElementById("btn-upload");

btnUpload.addEventListener("click", () => {
  fileInput.click();
});

fileInput.addEventListener("change", (event) => {
  const files = event.target.files;

  for (const file of files) {
    const blobUrl = URL.createObjectURL(file);

    const cleanName = file.name.replace(/\.[^/.]+$/, "");

    const newSong = {
      title:    cleanName,
      artist:   "Local File",
      category: "My Music",
      src:      blobUrl
    };

    songs.push(newSong);
  }

  renderPlaylist(songs);

  fileInput.value = "";
});
