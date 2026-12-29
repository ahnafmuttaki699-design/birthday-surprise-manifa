(function () {
  var C = window.CONFIG || {};
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- Helpers ---------- */
  function normalizeDigits(v) {
    return String(v || "").replace(/[\u09E6-\u09EF]/g, function (ch) { return ch.charCodeAt(0) - 0x09E6; }).trim();
  }
  function scrollToId(id) {
    var el = $(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  document.querySelectorAll(".next-btn").forEach(function (b) {
    b.addEventListener("click", function () { scrollToId(b.getAttribute("data-target")); });
  });

  /* ---------- Step 1: Secret code ---------- */
  var inputs = Array.prototype.slice.call(document.querySelectorAll(".code-input"));
  var codeMessage = $("codeMessage");
  var wrongTexts = [
    "Oops! Wrong code, sweetheart. Try again ♥",
    "Aww, not quite! One more try?",
    "That code did not open my heart. Try again!"
  ];
  var wrongCount = 0;

  inputs.forEach(function (inp, i) {
    inp.addEventListener("input", function () {
      inp.value = normalizeDigits(inp.value).replace(/\D/g, "").slice(-1);
      if (inp.value && i < inputs.length - 1) inputs[i + 1].focus();
      if (inputs.every(function (x) { return x.value; })) tryUnlock();
    });
    inp.addEventListener("keydown", function (e) {
      if (e.key === "Backspace" && !inp.value && i > 0) inputs[i - 1].focus();
      if (e.key === "Enter") tryUnlock();
    });
    inp.addEventListener("paste", function (e) {
      e.preventDefault();
      var text = normalizeDigits(e.clipboardData.getData("text")).replace(/\D/g, "");
      text.split("").slice(0, inputs.length).forEach(function (d, j) { inputs[j].value = d; });
      if (inputs.every(function (x) { return x.value; })) tryUnlock();
      else inputs[Math.min(text.length, inputs.length - 1)].focus();
    });
  });

  $("unlockBtn").addEventListener("click", tryUnlock);
  inputs[0].focus();

  function tryUnlock() {
    var code = normalizeDigits(inputs.map(function (x) { return x.value; }).join(""));
    if (code === normalizeDigits(C.secretCode || "888")) {
      unlock();
    } else {
      wrongCount++;
      codeMessage.textContent = wrongTexts[Math.min(wrongCount - 1, wrongTexts.length - 1)];
      var box = $("codeBoxes");
      box.classList.remove("shake"); void box.offsetWidth; box.classList.add("shake");
      inputs.forEach(function (x) { x.value = ""; });
      inputs[0].focus();
    }
  }

  /* ---------- Music: built-in Happy Birthday melody or custom file ---------- */
  var audioCtx = null, musicTimer = null, customAudio = null, muted = false;
  var muteBtn = $("muteBtn");

  function noteFreq(n) {
    var map = { G4: 392.00, A4: 440.00, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99 };
    return map[n];
  }
  function playMelodyOnce(startAt) {
    var seq = [
      ["G4", .75], ["G4", .25], ["A4", .5], ["G4", .5], ["C5", .5], ["B4", 1],
      ["G4", .75], ["G4", .25], ["A4", .5], ["G4", .5], ["D5", .5], ["C5", 1],
      ["G4", .75], ["G4", .25], ["G5", .5], ["E5", .5], ["C5", .5], ["B4", .5], ["A4", 1],
      ["F5", .75], ["F5", .25], ["E5", .5], ["C5", .5], ["D5", .5], ["C5", 1.4]
    ];
    var t = startAt, total = 0;
    seq.forEach(function (pair) {
      var dur = pair[1] * 0.55;
      var osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
      osc.type = "triangle"; osc.frequency.value = noteFreq(pair[0]);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.14, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur - 0.03);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(t); osc.stop(t + dur);
      t += dur; total += dur;
    });
    return total;
  }
  function startMusic() {
    muted = false; updateMuteBtn();
    if (C.musicSrc) {
      customAudio = new Audio(C.musicSrc); customAudio.loop = true; customAudio.volume = 0.8;
      customAudio.play().catch(function () {});
      return;
    }
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var loopLen = playMelodyOnce(audioCtx.currentTime + 0.08);
      musicTimer = setInterval(function () {
        if (!muted && audioCtx) playMelodyOnce(audioCtx.currentTime + 0.08);
      }, Math.round((loopLen + 0.6) * 1000));
    } catch (e) { /* music is optional; the surprise still works silently */ }
  }
  function stopMusic() {
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
    if (customAudio) { customAudio.pause(); }
    if (audioCtx && audioCtx.state === "running") audioCtx.suspend().catch(function () {});
  }
  function updateMuteBtn() {
    muteBtn.textContent = muted ? "🔇 Music off" : "🔊 Music on";
    muteBtn.setAttribute("aria-label", muted ? "Play music" : "Mute music");
  }
  muteBtn.addEventListener("click", function () {
    muted = !muted; updateMuteBtn();
    if (muted) stopMusic(); else startMusic();
  });

  /* ---------- Petals ---------- */
  function spawnPetals() {
    var wrap = $("petals");
    for (var i = 0; i < 26; i++) {
      var p = document.createElement("span");
      p.className = "petal";
      var size = 10 + Math.random() * 14;
      p.style.left = (Math.random() * 100) + "vw";
      p.style.width = size + "px"; p.style.height = (size * 1.35) + "px";
      p.style.animationDuration = (6 + Math.random() * 7) + "s";
      p.style.animationDelay = (Math.random() * 6) + "s";
      p.style.opacity = (0.5 + Math.random() * 0.5);
      wrap.appendChild(p);
    }
  }

  /* ---------- Confetti ---------- */
  var confettiRunning = false;
  function launchConfetti() {
    if (confettiRunning) return; confettiRunning = true;
    var canvas = $("confettiCanvas"), ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth; canvas.height = window.innerHeight;
    var colors = ["#ff6fa5", "#c084fc", "#ffd166", "#f9a8d4", "#a855f7", "#ffffff"];
    var pieces = [];
    for (var i = 0; i < 180; i++) {
      pieces.push({
        x: Math.random() * canvas.width, y: -20 - Math.random() * canvas.height * 0.4,
        w: 6 + Math.random() * 8, h: 8 + Math.random() * 10,
        vy: 2 + Math.random() * 3.2, vx: -1.5 + Math.random() * 3,
        rot: Math.random() * Math.PI, vr: -0.08 + Math.random() * 0.16,
        color: colors[i % colors.length]
      });
    }
    var start = Date.now();
    (function frame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach(function (pc) {
        pc.x += pc.vx; pc.y += pc.vy; pc.rot += pc.vr;
        ctx.save(); ctx.translate(pc.x, pc.y); ctx.rotate(pc.rot);
        ctx.fillStyle = pc.color; ctx.fillRect(-pc.w / 2, -pc.h / 2, pc.w, pc.h);
        ctx.restore();
      });
      if (Date.now() - start < 4200) requestAnimationFrame(frame);
      else { ctx.clearRect(0, 0, canvas.width, canvas.height); confettiRunning = false; }
    })();
  }

  /* ---------- Typed birthday message (Step 3) ---------- */
  var typingStarted = false;
  function typeBirthday() {
    if (typingStarted) return; typingStarted = true;
    var full = "Happy Birthday, " + (C.girlfriendName || "Manifa") + "!";
    var el = $("typedText"), i = 0;
    el.setAttribute("aria-label", full);
    (function tick() {
      el.textContent = full.slice(0, ++i);
      if (i < full.length) setTimeout(tick, 95);
    })();
  }

  /* ---------- Build gallery, hearts, letter (Steps 4, 5, 7) ---------- */
  var galleryGrid = $("galleryGrid");
  (C.gallery || []).forEach(function (item, idx) {
    var fig = document.createElement("figure"); fig.className = "gallery-item";
    fig.style.animationDelay = (idx * 0.12) + "s";
    var img = document.createElement("img");
    img.src = item.src; img.alt = item.caption || "A treasured memory";
    img.loading = "lazy";
    var cap = document.createElement("figcaption"); cap.textContent = item.caption || "";
    fig.appendChild(img); fig.appendChild(cap); galleryGrid.appendChild(fig);
  });

  var heartsGrid = $("heartsGrid"), opened = {}, openedCount = 0;
  (C.reasons || []).slice(0, 10).forEach(function (reason, idx) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "heart-btn"; b.textContent = "♥";
    b.setAttribute("aria-label", "Heart " + (idx + 1) + ": reveal a reason");
    b.addEventListener("click", function () {
      if (!opened[idx]) {
        opened[idx] = true; openedCount++;
        b.classList.add("opened");
        $("heartsProgress").textContent = openedCount === 10
          ? "You opened every heart! All 10 reasons are yours ♥"
          : openedCount + " of 10 hearts opened";
      }
      var card = $("reasonCard");
      $("reasonText").textContent = reason;
      card.classList.remove("hidden");
      card.style.animation = "none"; void card.offsetWidth; card.style.animation = "";
    });
    heartsGrid.appendChild(b);
  });

  var letterBody = $("loveLetterBody");
  (C.loveLetter || []).forEach(function (para) {
    var p = document.createElement("p"); p.textContent = para; letterBody.appendChild(p);
  });
  if (C.loveLetterTitle) $("loveLetterTitle").textContent = C.loveLetterTitle;
  if (C.signature) $("loveSignature").textContent = C.signature;

  var heroImg = $("heroPhoto");
  if (C.heroPhoto) heroImg.src = C.heroPhoto;
  if (C.heroCaption) $("heroCaption").textContent = C.heroCaption;

  var video = $("surpriseVideo");
  if (C.videoSrc) {
    video.src = C.videoSrc;
    if (C.videoPoster) video.poster = C.videoPoster;
    $("videoPlaceholder").classList.add("hidden");
  } else {
    video.removeAttribute("src");
    if (C.videoPoster) video.poster = C.videoPoster;
  }

  /* ---------- Step 6: Cake candles ---------- */
  var candlesWrap = $("candles"), totalCandles = 5, outCount = 0;
  for (var c = 0; c < totalCandles; c++) {
    var candle = document.createElement("button");
    candle.type = "button"; candle.className = "candle";
    candle.setAttribute("aria-label", "Candle " + (c + 1) + ": tap to blow it out");
    var flame = document.createElement("span"); flame.className = "flame"; flame.setAttribute("aria-hidden", "true");
    candle.appendChild(flame);
    candle.addEventListener("click", function (btn) {
      return function () {
        if (btn.classList.contains("out")) return;
        btn.classList.add("out"); outCount++;
        var left = totalCandles - outCount;
        if (left > 0) {
          $("cakeStatus").textContent = left === 1 ? "One candle still shining…" : left + " candles still shining";
        } else {
          $("cakeStatus").textContent = "All candles are out! Your wish is waiting…";
          $("wishBox").classList.remove("hidden");
          $("relightBtn").classList.remove("hidden");
        }
      };
    }(candle));
    candlesWrap.appendChild(candle);
  }
  $("wishBtn").addEventListener("click", function () {
    $("wishMessage").textContent = "Your wish is on its way, my love ♥";
    launchConfetti();
  });
  $("relightBtn").addEventListener("click", function () {
    outCount = 0;
    candlesWrap.querySelectorAll(".candle").forEach(function (x) { x.classList.remove("out"); });
    $("cakeStatus").textContent = totalCandles + " candles are still shining";
    $("wishBox").classList.add("hidden");
    $("wishMessage").textContent = "";
    $("relightBtn").classList.add("hidden");
  });

  /* ---------- Unlock: Steps 2 + 3 begin ---------- */
  function unlock() {
    $("lockScreen").classList.add("hidden");
    $("surpriseContent").classList.remove("hidden");
    muteBtn.classList.remove("hidden");
    document.querySelector(".hero-photo-wrap").classList.add("rise");
    spawnPetals();
    startMusic();
    typeBirthday();
    launchConfetti();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
})();
