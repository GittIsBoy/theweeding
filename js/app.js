(function () {
  "use strict";

  const EVENT_ISO = "2026-12-27T08:00:00+07:00";
  const WISHES_STORAGE_KEY = "wedding_wishes_umu_romdon_v2";

  const DEFAULT_WISHES = [
    {
      name: "Keluarga Besar Pahauran",
      attendance: "Hadir",
      message: "Semoga menjadi keluarga yang sakinah, mawaddah, warahmah. Barakallahu lakuma wa baraka 'alaikuma."
    },
    {
      name: "Sahabat Cimentek",
      attendance: "Hadir",
      message: "Selamat menempuh hidup baru untuk Umu & Romdon. Semoga selalu diberikan keberkahan dan kebahagiaan."
    }
  ];

  /**
   * Ambil nama penerima undangan dari query (?to=Nama) atau path (/Nama).
   */
  function resolveGuestName() {
    const params = new URLSearchParams(window.location.search);
    const queryName = params.get("to") || params.get("kepada") || params.get("guest");

    let rawName = queryName;

    if (!rawName) {
      const ignored = new Set(["", "index.html", "generator.html", "404.html", "mempelcewe.jpeg", "mempelcowo.jpeg", "beautiful-in-white.mp3"]);
      let segments = window.location.pathname.replace(/^\/+|\/+$/g, "").split("/").filter(Boolean);

      // Abaikan prefix nama repo GitHub Pages (/theweeding/...)
      if (segments.length && segments[0].toLowerCase() === "theweeding") {
        segments = segments.slice(1);
      }

      const filtered = segments.filter((seg) => !ignored.has(seg.toLowerCase()));
      if (filtered.length) {
        rawName = filtered.join(" ");
      }
    }

    if (!rawName) return "Tamu Undangan";

    let decoded = rawName;
    try {
      decoded = decodeURIComponent(rawName);
    } catch (_err) {
      decoded = rawName;
    }

    const cleaned = decoded
      .replace(/[+_-]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    if (!cleaned) return "Tamu Undangan";

    // Jika semua huruf kecil (mis. /sigit-santoso), rapikan jadi Title Case
    if (cleaned === cleaned.toLowerCase()) {
      return cleaned.replace(/\b\w/g, (ch) => ch.toUpperCase());
    }

    return cleaned;
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-shown");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toast.classList.remove("is-shown");
    }, 2800);
  }

  /**
   * Partikel debu emas & kelopak berkilau di latar belakang.
   */
  function initParticles() {
    const container = document.getElementById("particles");
    if (!container) return;

    const dustCount = 22;
    for (let i = 0; i < dustCount; i += 1) {
      const dot = document.createElement("span");
      dot.className = "particle";
      const size = 3 + Math.random() * 5;
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;
      dot.style.left = `${Math.random() * 100}%`;
      dot.style.animationDuration = `${9 + Math.random() * 11}s`;
      dot.style.animationDelay = `${-Math.random() * 14}s`;
      container.appendChild(dot);
    }

    const petalCount = 10;
    for (let i = 0; i < petalCount; i += 1) {
      const petal = document.createElement("span");
      petal.className = "particle particle-petal";
      const size = 7 + Math.random() * 6;
      petal.style.width = `${size}px`;
      petal.style.height = `${size * 1.35}px`;
      petal.style.left = `${Math.random() * 100}%`;
      petal.style.animationDuration = `${11 + Math.random() * 9}s`;
      petal.style.animationDelay = `${-Math.random() * 15}s`;
      container.appendChild(petal);
    }
  }

  /**
   * Pemutar musik: memutar MP3 lokal (Westlife - Beautiful in White) bila tersedia,
   * dengan fallback nada ambient Web Audio API agar tidak pernah sunyi/error.
   */
  function createAmbientPlayer() {
    const audioEl = document.getElementById("bg-music");
    let audioCtx = null;
    let timerId = null;
    let isPlaying = false;
    let usingMp3 = false;
    let step = 0;

    // Nada arpeggio lembut (fallback bila file MP3 belum ditambahkan)
    const notes = [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 392.0];

    function playNote(freq) {
      if (!audioCtx || !isPlaying || usingMp3) return;
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.045, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 2.5);
    }

    function updateUI() {
      const btn = document.getElementById("music-toggle");
      if (!btn) return;
      btn.classList.toggle("is-playing", isPlaying);
    }

    function startFallbackAmbient() {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;

      if (!audioCtx) {
        audioCtx = new AudioContextClass();
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }

      usingMp3 = false;
      isPlaying = true;
      updateUI();
      playNote(notes[step % notes.length]);
      step += 1;

      clearInterval(timerId);
      timerId = setInterval(() => {
        playNote(notes[step % notes.length]);
        step += 1;
      }, 1500);
    }

    function start() {
      if (isPlaying) return;

      if (audioEl) {
        audioEl.volume = 0.65;
        const playPromise = audioEl.play();
        if (playPromise && typeof playPromise.then === "function") {
          isPlaying = true;
          usingMp3 = true;
          updateUI();
          playPromise.catch(() => {
            // File MP3 belum tersedia / gagal dimuat -> gunakan ambient fallback
            startFallbackAmbient();
          });
          return;
        }
      }

      startFallbackAmbient();
    }

    function stop() {
      isPlaying = false;
      if (audioEl && !audioEl.paused) {
        audioEl.pause();
      }
      clearInterval(timerId);
      timerId = null;
      updateUI();
    }

    function toggle() {
      if (isPlaying) {
        stop();
      } else {
        start();
      }
    }

    return { start, stop, toggle };
  }

  /**
   * Countdown menuju 27 Desember 2026 08:00 WIB.
   */
  function initCountdown() {
    const daysEl = document.getElementById("cd-days");
    const hoursEl = document.getElementById("cd-hours");
    const minsEl = document.getElementById("cd-mins");
    const secsEl = document.getElementById("cd-secs");
    if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

    const target = new Date(EVENT_ISO).getTime();

    function tick() {
      const diff = Math.max(0, target - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);

      daysEl.textContent = String(days).padStart(2, "0");
      hoursEl.textContent = String(hours).padStart(2, "0");
      minsEl.textContent = String(mins).padStart(2, "0");
      secsEl.textContent = String(secs).padStart(2, "0");
    }

    tick();
    setInterval(tick, 1000);
  }

  /**
   * Google Calendar quick save URL.
   */
  function initCalendarLink() {
    const btn = document.getElementById("calendar-btn");
    if (!btn) return;

    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: "Pernikahan Umu Huzaemah & M. Romdon Ismail",
      dates: "20261227T010000Z/20261227T080000Z",
      details: "Akad Nikah (08.00 WIB - Selesai) & Resepsi (10.00 WIB - Selesai) di kediaman Bapak Jumali.",
      location: "Pahauran RT 04 RW 07, Sindangsari, Banjarsari"
    });

    btn.href = `https://calendar.google.com/calendar/render?${params.toString()}`;
  }

  /**
   * Reveal animation saat scroll.
   */
  function initRevealObserver() {
    const elements = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );

    elements.forEach((el) => observer.observe(el));
  }

  /**
   * Ucapan & RSVP tamu berbasis localStorage.
   */
  function initWishes(guestName) {
    const form = document.getElementById("wish-form");
    const listEl = document.getElementById("wish-list");
    const nameInput = document.getElementById("wish-name");
    if (!form || !listEl || !nameInput) return;

    if (guestName !== "Tamu Undangan") {
      nameInput.value = guestName;
    }

    function loadWishes() {
      try {
        localStorage.removeItem("wedding_wishes_umu_romdon_v1");
        const params = new URLSearchParams(window.location.search);
        if (params.get("reset-wishes") === "1") {
          localStorage.removeItem(WISHES_STORAGE_KEY);
          return [...DEFAULT_WISHES];
        }
        const raw = localStorage.getItem(WISHES_STORAGE_KEY);
        if (!raw) return [...DEFAULT_WISHES];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) && parsed.length ? parsed : [...DEFAULT_WISHES];
      } catch (_err) {
        return [...DEFAULT_WISHES];
      }
    }

    function saveWishes(items) {
      try {
        localStorage.setItem(WISHES_STORAGE_KEY, JSON.stringify(items));
      } catch (_err) {
        // Abaikan bila storage penuh / diblokir
      }
    }

    function renderWishes(items) {
      listEl.textContent = "";
      items.forEach((item) => {
        const card = document.createElement("article");
        card.className = "wish-item";

        const head = document.createElement("div");
        head.className = "wish-head";

        const author = document.createElement("span");
        author.className = "wish-author";
        author.textContent = item.name;

        const badge = document.createElement("span");
        badge.className = "wish-status";
        badge.textContent = item.attendance;

        const body = document.createElement("p");
        body.className = "wish-body";
        body.textContent = item.message;

        head.appendChild(author);
        head.appendChild(badge);
        card.appendChild(head);
        card.appendChild(body);
        listEl.appendChild(card);
      });
    }

    let wishes = loadWishes();
    renderWishes(wishes);

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = form.name.value.trim();
      const attendance = form.attendance.value;
      const message = form.message.value.trim();

      if (!name || !message) return;

      wishes = [{ name, attendance, message }, ...wishes];
      saveWishes(wishes);
      renderWishes(wishes);

      form.message.value = "";
      showToast("Terima kasih, ucapan Anda telah tersimpan!");
    });
  }

  /**
   * Tombol salin nomor rekening / e-wallet Wedding Gift.
   */
  function initGiftCopy() {
    const buttons = document.querySelectorAll(".copy-gift-btn");
    if (!buttons.length) return;

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const value = btn.getAttribute("data-copy");
        if (!value) return;

        const onCopied = () => showToast(`Nomor DANA ${value} berhasil disalin!`);

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(value).then(onCopied).catch(() => {
            fallbackCopy(value);
            onCopied();
          });
        } else {
          fallbackCopy(value);
          onCopied();
        }
      });
    });
  }

  function fallbackCopy(text) {
    const tmp = document.createElement("textarea");
    tmp.value = text;
    tmp.setAttribute("readonly", "");
    tmp.style.position = "fixed";
    tmp.style.opacity = "0";
    document.body.appendChild(tmp);
    tmp.select();
    try {
      document.execCommand("copy");
    } catch (_err) {
      // Abaikan bila tidak didukung
    }
    document.body.removeChild(tmp);
  }

  /**
   * Inisialisasi utama saat DOM siap.
   */
  document.addEventListener("DOMContentLoaded", () => {
    const guestName = resolveGuestName();
    const guestNameEl = document.getElementById("guest-name");
    if (guestNameEl) {
      guestNameEl.textContent = guestName;
    }

    initParticles();
    initCountdown();
    initCalendarLink();
    initRevealObserver();
    initWishes(guestName);
    initGiftCopy();

    const player = createAmbientPlayer();
    const openBtn = document.getElementById("open-invitation-btn");
    const coverEl = document.getElementById("cover");
    const mainEl = document.getElementById("main-content");
    const dockEl = document.getElementById("floating-dock");
    const musicBtn = document.getElementById("music-toggle");

    if (openBtn && coverEl && mainEl) {
      openBtn.addEventListener("click", () => {
        coverEl.classList.add("is-opened");
        document.body.classList.remove("cover-locked");
        mainEl.setAttribute("aria-hidden", "false");
        if (dockEl) dockEl.hidden = false;

        // Pastikan hero elements langsung tampil halus
        document.querySelectorAll("#hero .reveal").forEach((el) => {
          el.classList.add("is-visible");
        });

        player.start();
      });
    }

    if (musicBtn) {
      musicBtn.addEventListener("click", () => {
        player.toggle();
      });
    }
  });
})();
