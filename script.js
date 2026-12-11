// Update these details to make every birthday message your own.
const PERSONALIZATION = {
  name: "my love",
  nickname: "love",
  birthday: "Your very special day",
  photo: "assets/images/boyfriend-photo.svg",
  giftMessages: [
    "A thousand tiny reasons I fell for you. Number one: your beautiful heart. ♡",
    "Your very own rain check for one date night, planned by me. ✨",
    "My biggest, warmest, forever kind of hug. Come collect it! ♡"
  ],
  letter: "Another year of you in this world is the loveliest gift. Thank you for every laugh, every little kindness, and all the ways you make ordinary days feel like home. I am so proud of the person you are and so lucky I get to love you. May this year bring you every good thing your heart is wishing for."
};

const screens = Array.from(document.querySelectorAll(".screen"));
const stepDots = Array.from(document.querySelectorAll(".step-dot"));
const stepLabel = document.getElementById("step-label");
const stepCount = document.getElementById("step-count");
const stepNames = ["A little surprise", "A birthday friend", "Make a wish", "Little presents", "A note to keep", "From my heart", "Always yours"];
let currentStep = 0;
let audioContext;
let musicTimer;
let musicPlaying = false;
let letterTimer;
let audioNoteIndex = 0;

function applyPersonalization() {
  document.querySelectorAll("[data-name]").forEach((element) => { element.textContent = PERSONALIZATION.name; });
  document.querySelectorAll("[data-nickname]").forEach((element) => { element.textContent = PERSONALIZATION.nickname; });
  document.querySelectorAll("[data-birthday-label]").forEach((element) => { element.textContent = PERSONALIZATION.birthday; });
  const photo = document.querySelector(".portrait-image img");
  photo.src = PERSONALIZATION.photo;
  photo.alt = `A favorite photo of ${PERSONALIZATION.name}`;
  document.querySelectorAll(".gift-message").forEach((element, index) => {
    element.textContent = PERSONALIZATION.giftMessages[index] || "";
  });
}

function showStep(index) {
  if (!Number.isInteger(index) || index < 0 || index >= screens.length) return;
  currentStep = index;
  screens.forEach((screen, screenIndex) => {
    const active = screenIndex === index;
    screen.classList.toggle("active", active);
    screen.setAttribute("aria-hidden", String(!active));
  });
  stepDots.forEach((dot, dotIndex) => {
    const current = dotIndex === index;
    dot.classList.toggle("current", current);
    dot.classList.toggle("done", dotIndex < index);
    if (current) dot.setAttribute("aria-current", "step");
    else dot.removeAttribute("aria-current");
  });
  stepLabel.textContent = stepNames[index];
  stepCount.textContent = `${String(index + 1).padStart(2, "0")} / 07`;
  if (index === 6) makeConfetti(42);
  if (index === 5 && !document.querySelector(".envelope").classList.contains("opened")) {
    document.querySelector(".typed-letter").textContent = "";
  }
}

document.querySelectorAll("[data-next]").forEach((button) => {
  button.addEventListener("click", () => showStep(currentStep + 1));
});
stepDots.forEach((dot) => dot.addEventListener("click", () => showStep(Number(dot.dataset.go))));
document.querySelector(".brand").addEventListener("click", (event) => {
  event.preventDefault();
  showStep(0);
});

document.querySelector(".blow-button").addEventListener("click", (event) => {
  const cake = document.querySelector(".cake-screen");
  if (cake.classList.contains("blown-out")) return;
  cake.classList.add("blown-out");
  event.currentTarget.classList.add("hidden");
  document.querySelector(".cake-wish").textContent = "Wish granted! I hope this year is as wonderful as you are. ♡";
  makeConfetti(55);
  document.querySelector(".cake-continue").classList.remove("hidden");
});

const gifts = Array.from(document.querySelectorAll(".gift-card"));
gifts.forEach((gift) => {
  gift.addEventListener("click", () => {
    gift.classList.add("opened");
    gift.setAttribute("aria-expanded", "true");
    const openedCount = gifts.filter((item) => item.classList.contains("opened")).length;
    const hint = document.querySelector(".gift-hint");
    hint.textContent = openedCount === gifts.length ? "Every little gift, wrapped up with all my love. ♡" : `${openedCount} of 3 little presents opened · there’s more love inside`;
    if (openedCount === gifts.length) document.querySelector(".gifts-continue").classList.remove("hidden");
  });
});

const greetingCard = document.querySelector(".greeting-card");
greetingCard.addEventListener("click", () => {
  const open = greetingCard.classList.toggle("opened");
  greetingCard.setAttribute("aria-expanded", String(open));
  document.querySelector(".card-hint").textContent = open ? "A little reminder: you are so very loved. ♡" : "Tap the card to open it ♡";
  if (open) document.querySelector(".card-continue").classList.remove("hidden");
});

const envelope = document.querySelector(".envelope");
envelope.addEventListener("click", () => {
  if (envelope.classList.contains("opened")) return;
  envelope.classList.add("opened");
  envelope.setAttribute("aria-expanded", "true");
  document.querySelector(".letter-hint").textContent = "A little love, one word at a time…";
  typeLetter();
});

function typeLetter() {
  const output = document.querySelector(".typed-letter");
  const message = PERSONALIZATION.letter;
  let position = 0;
  window.clearInterval(letterTimer);
  letterTimer = window.setInterval(() => {
    output.textContent = message.slice(0, position + 1);
    position += 1;
    if (position >= message.length) {
      window.clearInterval(letterTimer);
      document.querySelector(".letter-hint").textContent = "Every word is true. I love you. ♡";
      document.querySelector(".letter-continue").classList.remove("hidden");
    }
  }, 24);
}

document.querySelector(".replay-button").addEventListener("click", () => {
  document.querySelector(".cake-screen").classList.remove("blown-out");
  document.querySelector(".blow-button").classList.remove("hidden");
  document.querySelector(".cake-continue").classList.add("hidden");
  gifts.forEach((gift) => {
    gift.classList.remove("opened");
    gift.setAttribute("aria-expanded", "false");
  });
  document.querySelector(".gifts-continue").classList.add("hidden");
  document.querySelector(".gift-hint").textContent = "Tap each present to unwrap it ♡";
  greetingCard.classList.remove("opened");
  greetingCard.setAttribute("aria-expanded", "false");
  document.querySelector(".card-hint").textContent = "Tap the card to open it ♡";
  document.querySelector(".card-continue").classList.add("hidden");
  envelope.classList.remove("opened");
  envelope.setAttribute("aria-expanded", "false");
  document.querySelector(".typed-letter").textContent = "";
  document.querySelector(".letter-hint").textContent = "Tap the envelope to open your letter ♡";
  document.querySelector(".letter-continue").classList.add("hidden");
  document.querySelector(".cake-wish").textContent = "Five candles, a million wishes, and all my love. ♡";
  document.querySelector(".confetti-zone").replaceChildren();
  showStep(0);
});

function makeConfetti(count) {
  const zone = document.querySelector(".confetti-zone");
  const colors = ["#f3b5ca", "#a9d8ee", "#f0d093", "#f7e5d7", "#d9b8e4"];
  for (let index = 0; index < count; index += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.backgroundColor = colors[index % colors.length];
    piece.style.animationDelay = `${Math.random() * 2.4}s`;
    piece.style.animationDuration = `${2.4 + Math.random() * 2}s`;
    piece.style.transform = `rotate(${Math.random() * 180}deg)`;
    zone.appendChild(piece);
    window.setTimeout(() => piece.remove(), 5100);
  }
}

function createFloaties() {
  const container = document.querySelector(".floaties");
  for (let index = 0; index < 12; index += 1) {
    const heart = document.createElement("span");
    heart.className = "floaty";
    heart.textContent = index % 3 === 0 ? "✦" : "♡";
    heart.style.left = `${Math.random() * 100}%`;
    heart.style.fontSize = `${10 + Math.random() * 14}px`;
    heart.style.animationDuration = `${16 + Math.random() * 18}s`;
    heart.style.animationDelay = `${Math.random() * 20}s`;
    container.appendChild(heart);
  }
}

// A quiet, original music-box loop avoids external audio dependencies.
function playNextNote() {
  if (!audioContext || !musicPlaying) return;
  const melody = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46, 523.25, 659.25, 783.99, 1046.5];
  const note = audioContext.createOscillator();
  const volume = audioContext.createGain();
  const start = audioContext.currentTime;
  note.type = "sine";
  note.frequency.value = melody[audioNoteIndex % melody.length];
  volume.gain.setValueAtTime(0.0001, start);
  volume.gain.exponentialRampToValueAtTime(0.028, start + 0.035);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.48);
  note.connect(volume);
  volume.connect(audioContext.destination);
  note.start(start);
  note.stop(start + 0.5);
  audioNoteIndex += 1;
}

async function toggleMusic() {
  const button = document.querySelector(".music-toggle");
  if (!audioContext) {
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) {
      button.setAttribute("aria-label", "Background music is not supported in this browser");
      document.querySelector(".music-label").textContent = "Unavailable";
      return;
    }
    audioContext = new AudioContextConstructor();
  }
  if (musicPlaying) {
    musicPlaying = false;
    window.clearInterval(musicTimer);
    await audioContext.suspend();
    button.setAttribute("aria-pressed", "false");
    button.setAttribute("aria-label", "Play background music");
    document.querySelector(".music-label").textContent = "Music";
    return;
  }
  await audioContext.resume();
  musicPlaying = true;
  playNextNote();
  musicTimer = window.setInterval(playNextNote, 520);
  button.setAttribute("aria-pressed", "true");
  button.setAttribute("aria-label", "Pause background music");
  document.querySelector(".music-label").textContent = "Playing";
}

document.querySelector(".music-toggle").addEventListener("click", () => {
  toggleMusic().catch((error) => {
    console.error("Could not start birthday music:", error);
    document.querySelector(".music-label").textContent = "Try again";
  });
});
applyPersonalization();
createFloaties();
