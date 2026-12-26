/**
 * Sevgiline Özel Zambak — Etkileşim, Animasyon, Müzik Kutusu & Kişiselleştirme
 */
(function () {
  "use strict";

  const cfg = window.LILY_CONFIG;

  // DOM Elements
  const lilyCanvas = document.getElementById("lilyCanvas");
  const sparkleCanvas = document.getElementById("sparkleOverlay");
  const sCtx = sparkleCanvas.getContext("2d");

  const introCurtain = document.getElementById("introCurtain");
  const introSubtitle = document.getElementById("introSubtitle");
  const introButtonText = document.getElementById("introButtonText");
  const startBtn = document.getElementById("startExperienceBtn");

  const heroHeader = document.getElementById("heroHeader");
  const partnerEyebrow = document.getElementById("partnerEyebrow");
  const headlineText = document.getElementById("headlineText");
  const sublineText = document.getElementById("sublineText");

  const artHud = document.getElementById("artHud");
  const hudSignature = document.getElementById("hudSignature");
  const hudBloom = document.getElementById("hudBloom");
  const hudGlow = document.getElementById("hudGlow");
  const hudLetters = document.getElementById("hudLetters");

  const floatingActions = document.querySelector(".floating-actions");
  const touchHint = document.getElementById("touchHint");
  const openLetterBtn = document.getElementById("openLetterBtn");
  const soundToggleBtn = document.getElementById("soundToggleBtn");
  const rebloomBtn = document.getElementById("rebloomBtn");
  const openCustomizerBtn = document.getElementById("openCustomizerBtn");

  const letterModal = document.getElementById("letterModal");
  const closeLetterBtn = document.getElementById("closeLetterBtn");
  const letterTitle = document.getElementById("letterTitle");
  const letterBody = document.getElementById("letterBody");
  const letterSignoff = document.getElementById("letterSignoff");
  const letterSender = document.getElementById("letterSender");

  const togetherCounter = document.getElementById("togetherCounter");
  const counterLabel = document.getElementById("counterLabel");
  const cntDays = document.getElementById("cntDays");
  const cntHours = document.getElementById("cntHours");
  const cntMins = document.getElementById("cntMins");
  const cntSecs = document.getElementById("cntSecs");

  const customizerModal = document.getElementById("customizerModal");
  const closeCustomizerBtn = document.getElementById("closeCustomizerBtn");
  const customizerForm = document.getElementById("customizerForm");
  const copyShareLinkBtn = document.getElementById("copyShareLinkBtn");
  const shareFeedback = document.getElementById("shareFeedback");

  // Hide customizer button automatically on shared partner links or finalized config unless ?edit=1 is passed
  const params = new URLSearchParams(window.location.search);
  if ((window.LILY_SHARED_VIEW || cfg.hideCustomizer) && params.get("edit") !== "1") {
    openCustomizerBtn.classList.add("hidden");
  }

  function applyConfigToDOM() {
    introSubtitle.textContent = cfg.introSubtitle || "Sana küçük bir sürprizim var...";
    introButtonText.textContent = cfg.introButton || "Çiçeğini Aç";
    partnerEyebrow.textContent = cfg.partnerName || "";
    headlineText.textContent = cfg.headline || "";
    sublineText.textContent = cfg.subline || "";
    hudSignature.textContent = cfg.signature || "senin için ♥";

    letterTitle.textContent = cfg.letterTitle || "Canım Sevgilim,";
    letterBody.innerHTML = "";
    const paragraphs = Array.isArray(cfg.letterBody)
      ? cfg.letterBody
      : String(cfg.letterBody || "").split(/\n+/).filter(Boolean);
    paragraphs.forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      letterBody.appendChild(p);
    });
    letterSignoff.textContent = cfg.letterSignoff || "Seni çok seven,";
    letterSender.textContent = cfg.senderName || "";

    counterLabel.textContent = cfg.specialDateLabel || "Birlikte geçen her an";
    if (cfg.specialDate) {
      togetherCounter.classList.remove("hidden");
      updateCounter();
    } else {
      togetherCounter.classList.add("hidden");
    }

    if (cfg.partnerName) {
      document.title = `${cfg.partnerName} İçin — Parlayan Zambaklar`;
    }
  }

  function updateCounter() {
    if (!cfg.specialDate) return;
    const start = new Date(`${cfg.specialDate}T00:00:00`);
    if (isNaN(start.getTime())) return;
    const diff = Math.max(0, Date.now() - start.getTime());
    const totalSecs = Math.floor(diff / 1000);
    const days = Math.floor(totalSecs / 86400);
    const hours = Math.floor((totalSecs % 86400) / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;

    cntDays.textContent = days.toLocaleString("tr-TR");
    cntHours.textContent = String(hours).padStart(2, "0");
    cntMins.textContent = String(mins).padStart(2, "0");
    cntSecs.textContent = String(secs).padStart(2, "0");
  }

  applyConfigToDOM();
  setInterval(updateCounter, 1000);

  // Initialize full-screen 3D ASCII Lily Engine matching the exact viewport aspect ratio
  function createFullScreenEngine() {
    const vw = Math.max(320, window.innerWidth);
    const vh = Math.max(480, window.innerHeight);
    const aspect = vw / vh;
    const cellW = 4;
    const cellH = 6;
    let targetH, targetW;
    if (aspect >= 1.0) {
      targetH = Math.min(860, Math.max(680, Math.round(vh * 0.95)));
      targetW = Math.min(1380, Math.round(targetH * aspect));
    } else {
      // Crisp, silky-smooth mobile portrait resolution (zero lag on phones)
      targetW = Math.min(460, Math.max(368, Math.round(vw * 1.05)));
      targetH = Math.min(920, Math.round(targetW / aspect));
    }
    return new window.LilyEngine(lilyCanvas, {
      width: targetW,
      height: targetH,
      cellW,
      cellH,
    });
  }

  let engine = createFullScreenEngine();

  let resizeTimer = null;
  window.addEventListener("resize", () => {
    resizeOverlay();
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      engine = createFullScreenEngine();
      engine.render(performance.now() * 0.001, started ? bloomProgress : 0.25, smoothPX, smoothPY);
    }, 260);
  });

  // Match sparkle overlay size
  function resizeOverlay() {
    const rect = lilyCanvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    sparkleCanvas.width = Math.max(1, Math.round(rect.width * dpr));
    sparkleCanvas.height = Math.max(1, Math.round(rect.height * dpr));
    sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", resizeOverlay);
  resizeOverlay();

  // Interactive click/tap ASCII sparkle particles
  const burstParticles = [];
  const BURST_CHARS = ["✦", "+", "*", "♥", ".", ":", "~"];

  function spawnBurst(clientX, clientY) {
    const rect = sparkleCanvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    for (let i = 0; i < 16; i++) {
      const ang = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.4;
      const spd = 22 + Math.random() * 68;
      burstParticles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 24,
        char: BURST_CHARS[Math.floor(Math.random() * BURST_CHARS.length)],
        life: 1.0,
        decay: 0.55 + Math.random() * 0.55,
        size: 11 + Math.random() * 9,
        hue: Math.random() < 0.35 ? "#ffffff" : Math.random() < 0.7 ? "#ff95c8" : "#ffe4f2",
      });
    }
  }

  function updateOverlay(dt) {
    const rect = sparkleCanvas.getBoundingClientRect();
    sCtx.clearRect(0, 0, rect.width, rect.height);
    if (burstParticles.length === 0) return;

    sCtx.textAlign = "center";
    sCtx.textBaseline = "middle";
    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const p = burstParticles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy = p.vy * 0.96 - 8 * dt;
      p.life -= p.decay * dt;
      if (p.life <= 0) {
        burstParticles.splice(i, 1);
        continue;
      }
      sCtx.globalAlpha = Math.min(1, p.life * 1.2);
      sCtx.font = `600 ${p.size}px "JetBrains Mono", monospace`;
      sCtx.fillStyle = p.hue;
      sCtx.shadowColor = "#ff69aa";
      sCtx.shadowBlur = 10;
      sCtx.fillText(p.char, p.x, p.y);
    }
    sCtx.globalAlpha = 1;
    sCtx.shadowBlur = 0;
  }

  // Pointer & touch parallax tracking
  let targetPX = 0;
  let targetPY = 0;
  let smoothPX = 0;
  let smoothPY = 0;

  window.addEventListener("pointermove", (e) => {
    targetPX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetPY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  lilyCanvas.addEventListener("touchmove", (e) => {
    if (e.touches && e.touches.length > 0) {
      const t = e.touches[0];
      targetPX = (t.clientX / window.innerWidth - 0.5) * 2;
      targetPY = (t.clientY / window.innerHeight - 0.5) * 2;
    }
  }, { passive: true });

  lilyCanvas.addEventListener("pointerdown", (e) => {
    spawnBurst(e.clientX, e.clientY);
    touchHint.classList.remove("visible");
  });

  // Gentle Web Audio Music Box Synthesizer
  class MusicBox {
    constructor() {
      this.ctx = null;
      this.timer = null;
      this.playing = false;
      // Warm Fmaj7 -> Dm9 -> Bbmaj7 -> C6 pentatonic-romantic notes (Hz)
      this.notes = [
        349.23, 440.0, 523.25, 659.25, 523.25, 440.0,
        293.66, 440.0, 523.25, 587.33, 523.25, 440.0,
        233.08, 349.23, 440.0, 587.33, 523.25, 440.0,
        261.63, 392.0, 440.0, 523.25, 659.25, 523.25,
      ];
      this.step = 0;
    }

    start() {
      if (this.playing) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!this.ctx) this.ctx = new AudioCtx();
      if (this.ctx.state === "suspended") this.ctx.resume();
      this.playing = true;
      soundToggleBtn.classList.add("sound-active");
      this._playNext();
      this.timer = setInterval(() => this._playNext(), 680);
    }

    stop() {
      this.playing = false;
      soundToggleBtn.classList.remove("sound-active");
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
    }

    toggle() {
      if (this.playing) this.stop();
      else this.start();
    }

    _playNext() {
      if (!this.ctx || !this.playing) return;
      const now = this.ctx.currentTime;
      const freq = this.notes[this.step % this.notes.length];
      this.step++;

      const osc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(freq * 2, now);

      const g2 = this.ctx.createGain();
      g2.gain.setValueAtTime(0.08, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.055, now + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);

      osc.connect(gain);
      osc2.connect(g2);
      g2.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc2.start(now);
      osc.stop(now + 2.15);
      osc2.stop(now + 2.15);
    }
  }

  function extractYouTubeId(input) {
    if (!input) return "";
    const str = String(input).trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(str)) return str;
    const match = str.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([a-zA-Z0-9_-]{11})/);
    return match ? match[1] : "";
  }

  // YouTube Background Audio Controller (uses explicit iframe with strict-origin-when-cross-origin Referer to prevent Error 153)
  class YouTubeAudio {
    constructor(videoId, volume) {
      this.videoId = videoId;
      this.volume = typeof volume === "number" ? volume : 65;
      this.player = null;
      this.iframe = null;
      this.ready = false;
      this.playing = false;
      this.wantsPlay = false;

      if (this.videoId) {
        this._mountIframe();
        this._loadApi();
      }
    }

    _buildEmbedUrl(autoplay) {
      const q = new URLSearchParams({
        enablejsapi: "1",
        autoplay: autoplay ? "1" : "0",
        controls: "0",
        disablekb: "1",
        fs: "0",
        iv_load_policy: "3",
        loop: "1",
        modestbranding: "1",
        playlist: this.videoId,
        playsinline: "1",
        rel: "0",
      });
      if (window.location.protocol === "http:" || window.location.protocol === "https:") {
        q.set("origin", window.location.origin);
      }
      return `https://www.youtube.com/embed/${this.videoId}?${q.toString()}`;
    }

    _mountIframe() {
      const wrap = document.getElementById("ytPlayerWrap");
      if (!wrap) return;
      wrap.innerHTML = "";
      const iframe = document.createElement("iframe");
      iframe.id = "ytPlayerFrame";
      iframe.width = "240";
      iframe.height = "140";
      iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
      iframe.setAttribute("allow", "autoplay; encrypted-media; picture-in-picture");
      iframe.setAttribute("frameborder", "0");
      iframe.src = this._buildEmbedUrl(false);
      wrap.appendChild(iframe);
      this.iframe = iframe;
    }

    _loadApi() {
      const init = () => this._attachPlayer();
      if (window.YT && window.YT.Player) {
        init();
        return;
      }
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof prev === "function") prev();
        init();
      };
      if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
        const tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api";
        tag.async = true;
        document.head.appendChild(tag);
      }
    }

    _attachPlayer() {
      if (this.player || !this.iframe) return;
      this.player = new window.YT.Player("ytPlayerFrame", {
        events: {
          onReady: (e) => {
            this.ready = true;
            e.target.setVolume(this.volume);
            if (this.wantsPlay) {
              e.target.unMute();
              e.target.playVideo();
            }
          },
          onStateChange: (e) => {
            const YTState = window.YT && window.YT.PlayerState;
            if (!YTState) return;
            if (e.data === YTState.PLAYING) {
              this.playing = true;
              soundToggleBtn.classList.add("sound-active");
              document.body.dataset.ytState = "playing";
            } else if (e.data === YTState.PAUSED) {
              this.playing = false;
              soundToggleBtn.classList.remove("sound-active");
              document.body.dataset.ytState = "paused";
            } else if (e.data === YTState.ENDED) {
              e.target.playVideo();
            }
          },
          onError: (e) => {
            document.body.dataset.ytError = String(e.data);
            console.warn("YouTube oynatıcı hatası:", e.data);
          },
        },
      });
    }

    _postCommand(func, args = []) {
      if (!this.iframe || !this.iframe.contentWindow) return;
      this.iframe.contentWindow.postMessage(
        JSON.stringify({ event: "command", func, args }),
        "https://www.youtube.com"
      );
    }

    start() {
      this.wantsPlay = true;
      soundToggleBtn.classList.add("sound-active");
      if (this.ready && this.player) {
        this.player.unMute();
        this.player.setVolume(this.volume);
        this.player.playVideo();
      } else if (this.iframe) {
        // Trigger immediate playback inside the user gesture even if API is still warming up
        this._postCommand("unMute");
        this._postCommand("setVolume", [this.volume]);
        this._postCommand("playVideo");
      }
    }

    stop() {
      this.wantsPlay = false;
      this.playing = false;
      soundToggleBtn.classList.remove("sound-active");
      if (this.ready && this.player && typeof this.player.pauseVideo === "function") {
        this.player.pauseVideo();
      } else {
        this._postCommand("pauseVideo");
      }
    }

    toggle() {
      if (this.playing || this.wantsPlay) {
        this.stop();
      } else {
        this.start();
      }
    }
  }

  // Local MP3 / Audio file controller (works 100% reliably on mobile, desktop & static hosts)
  class LocalAudio {
    constructor(src, volume, nextFallback) {
      this.src = src;
      this.volume = typeof volume === "number" ? Math.min(1, Math.max(0, volume / 100)) : 0.65;
      this.nextFallback = nextFallback;
      this.audio = new Audio();
      this.audio.src = src;
      this.audio.loop = true;
      this.audio.preload = "auto";
      this.audio.volume = this.volume;
      this.playing = false;
      this.failed = false;

      this.audio.addEventListener("error", () => {
        this.failed = true;
        if (this.playing && this.nextFallback) {
          this.playing = false;
          this.nextFallback.start();
        }
      });
    }

    start() {
      if (this.failed) {
        if (this.nextFallback) this.nextFallback.start();
        return;
      }
      const p = this.audio.play();
      this.playing = true;
      soundToggleBtn.classList.add("sound-active");
      if (p && typeof p.catch === "function") {
        p.catch(() => {
          this.failed = true;
          this.playing = false;
          soundToggleBtn.classList.remove("sound-active");
          if (this.nextFallback) this.nextFallback.start();
        });
      }
    }

    stop() {
      this.playing = false;
      soundToggleBtn.classList.remove("sound-active");
      this.audio.pause();
      if (this.nextFallback) this.nextFallback.stop();
    }

    toggle() {
      if (this.failed && this.nextFallback) {
        this.nextFallback.toggle();
        return;
      }
      if (this.playing) this.stop();
      else this.start();
    }
  }

  const musicBox = new MusicBox();
  const ytVideoId = extractYouTubeId(cfg.youtubeUrl);
  const ytAudio = ytVideoId ? new YouTubeAudio(ytVideoId, cfg.youtubeVolume) : musicBox;
  const bgAudio = cfg.audioFile
    ? new LocalAudio(cfg.audioFile, cfg.youtubeVolume, ytAudio)
    : ytAudio;
  soundToggleBtn.addEventListener("click", () => bgAudio.toggle());

  // Animation Loop
  let started = false;
  let bloomProgress = 0.0;
  let bloomStartTime = 0;
  let lastFrameTime = performance.now();
  let lastRenderStamp = 0;
  const TARGET_FRAME_MS = 1000 / 28; // Smooth & battery-friendly on mobile + desktop

  // Draw one initial subtle preview frame behind the curtain
  engine.render(0, 0.25, 0, 0);

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - clamp01(t), 3);
  }
  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function animate(now) {
    requestAnimationFrame(animate);
    if (document.hidden) return;
    const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;

    updateOverlay(dt);

    if (!started) return;
    if (now - lastRenderStamp < TARGET_FRAME_MS) return;
    lastRenderStamp = now;

    smoothPX += (targetPX - smoothPX) * 0.08;
    smoothPY += (targetPY - smoothPY) * 0.08;

    const elapsedBloom = (now - bloomStartTime) / 3400;
    bloomProgress = easeOutCubic(elapsedBloom);

    const timeSec = now * 0.001;
    const letters = engine.render(timeSec, bloomProgress, smoothPX, smoothPY);

    const bloomPct = Math.round(bloomProgress * 100);
    hudBloom.textContent = `${bloomPct}%`;
    hudGlow.textContent = `${Math.round(65 + 35 * bloomProgress)}%`;
    hudLetters.textContent = letters.toLocaleString("en-US");
  }
  requestAnimationFrame(animate);

  function triggerBloom() {
    bloomStartTime = performance.now();
    bloomProgress = 0;
  }

  // Opening the gift
  startBtn.addEventListener("click", () => {
    started = true;
    introCurtain.classList.add("hidden");
    heroHeader.classList.add("visible");
    artHud.classList.add("visible");
    floatingActions.classList.add("visible");
    triggerBloom();

    if (cfg.enableSoundByDefault) {
      bgAudio.start();
    }

    setTimeout(() => {
      touchHint.classList.add("visible");
      setTimeout(() => touchHint.classList.remove("visible"), 4500);
    }, 3200);
  });

  rebloomBtn.addEventListener("click", () => {
    triggerBloom();
  });

  // Love Letter Modal
  function openModal(modal) {
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  }
  function closeModal(modal) {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  }

  openLetterBtn.addEventListener("click", () => {
    updateCounter();
    openModal(letterModal);
  });
  closeLetterBtn.addEventListener("click", () => closeModal(letterModal));
  letterModal.addEventListener("click", (e) => {
    if (e.target === letterModal) closeModal(letterModal);
  });

  // Customizer Modal
  const fPartner = document.getElementById("inputPartnerName");
  const fSender = document.getElementById("inputSenderName");
  const fHeadline = document.getElementById("inputHeadline");
  const fSubline = document.getElementById("inputSubline");
  const fSignature = document.getElementById("inputSignature");
  const fDate = document.getElementById("inputSpecialDate");
  const fLetterTitle = document.getElementById("inputLetterTitle");
  const fLetterBody = document.getElementById("inputLetterBody");

  function fillCustomizerForm() {
    fPartner.value = cfg.partnerName || "";
    fSender.value = cfg.senderName || "";
    fHeadline.value = cfg.headline || "";
    fSubline.value = cfg.subline || "";
    fSignature.value = cfg.signature || "";
    fDate.value = cfg.specialDate || "";
    fLetterTitle.value = cfg.letterTitle || "";
    fLetterBody.value = Array.isArray(cfg.letterBody) ? cfg.letterBody.join("\n\n") : cfg.letterBody || "";
    shareFeedback.textContent = "";
  }

  function readCustomizerForm() {
    cfg.partnerName = fPartner.value.trim() || "Sevgilim";
    cfg.senderName = fSender.value.trim() || "Aşkın";
    cfg.headline = fHeadline.value.trim() || "Her çiçeğin en güzeli sana";
    cfg.subline = fSubline.value.trim();
    cfg.signature = fSignature.value.trim() || "senin için ♥";
    cfg.specialDate = fDate.value.trim();
    cfg.letterTitle = fLetterTitle.value.trim() || `Canım ${cfg.partnerName},`;
    cfg.letterBody = fLetterBody.value
      .split(/\n+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  openCustomizerBtn.addEventListener("click", () => {
    fillCustomizerForm();
    openModal(customizerModal);
  });
  closeCustomizerBtn.addEventListener("click", () => closeModal(customizerModal));
  customizerModal.addEventListener("click", (e) => {
    if (e.target === customizerModal) closeModal(customizerModal);
  });

  customizerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    readCustomizerForm();
    applyConfigToDOM();
    closeModal(customizerModal);
  });

  copyShareLinkBtn.addEventListener("click", async () => {
    readCustomizerForm();
    applyConfigToDOM();
    const payload = {
      partnerName: cfg.partnerName,
      senderName: cfg.senderName,
      headline: cfg.headline,
      subline: cfg.subline,
      signature: cfg.signature,
      specialDate: cfg.specialDate,
      letterTitle: cfg.letterTitle,
      letterBody: cfg.letterBody,
    };
    const bytes = new TextEncoder().encode(JSON.stringify(payload));
    let binary = "";
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    const encoded = encodeURIComponent(btoa(binary));
    const baseUrl = window.location.href.split("#")[0].split("?")[0];
    const shareUrl = `${baseUrl}#data=${encoded}`;

    try {
      await navigator.clipboard.writeText(shareUrl);
      shareFeedback.textContent = "✓ Özel link kopyalandı! Siteyi internete yüklediğinde bu linki sevgiline gönderebilirsin.";
    } catch {
      window.location.hash = `data=${encoded}`;
      shareFeedback.textContent = "✓ Adres çubuğundaki link güncellendi, oradan kopyalayabilirsin.";
    }
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal(letterModal);
      closeModal(customizerModal);
    }
  });
})();
