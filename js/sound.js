// Background music. It starts on the visitor's first tap (browsers do not allow it sooner),
// melts away when a video plays with sound, and eases back in when the video stops.
(() => {
  const S = window.SITE;
  if (!S.music) { window.MUSIC = { hold() {}, release() {}, now() {}, state: () => ({}) }; return; }
  const btn = document.querySelector('.snd-toggle'), LOW = S.musicVolume ?? 0.25, web = location.protocol.startsWith('http');
  const a = new Audio();
  a.src = S.music; a.loop = true; a.preload = 'auto';
  let want = true, started = false, ctx = null, gain = null, now = 0, goal = null, timer = 0, rest = 0, stop = 0;
  const holds = new Set(), probe = document.createElement('video');
  probe.volume = 0.5;
  const DOWN = probe.volume === 0.5 ? 0.45 : 0.16; // seconds the music takes to disappear. iPhones start videos at full volume, so it leaves faster there
  try { want = localStorage.music !== 'off'; } catch {}

  const show = () => {
    const on = started && want;
    btn.classList.toggle('on', on);
    btn.setAttribute('aria-pressed', on);
    btn.setAttribute('aria-label', on ? 'Turn music off' : 'Turn music on');
  };

  const silence = () => { clearInterval(timer); now = 0; if (gain) gain.gain.setValueAtTime(0, ctx.currentTime); a.muted = true; a.pause(); };

  // Glide to a volume with a soft start and a soft landing
  function glide(to, secs) {
    clearInterval(timer); clearTimeout(rest); clearTimeout(stop);
    if (to > 0) { a.muted = false; if (a.paused) a.play().catch(() => {}); }
    else stop = setTimeout(silence, secs * 1000 + 80); // whatever the phone does with volume, this ends it
    const t0 = performance.now(), v0 = now;
    timer = setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / (secs * 1000));
      now = v0 + (to - v0) * (0.5 - 0.5 * Math.cos(Math.PI * k));
      if (gain) gain.gain.setTargetAtTime(now, ctx.currentTime, 0.025); else a.volume = Math.max(0, Math.min(1, now));
      if (k === 1) clearInterval(timer);
    }, 25);
  }

  const busy = () => holds.size > 0 || [...document.querySelectorAll('video')].some(v => !v.muted && !v.paused && !v.ended);
  function check() {
    if (!started) return;
    const film = busy(), to = !want || document.hidden || film ? 0 : LOW;
    if (to === goal) return;
    goal = to;
    glide(to, to ? 2.6 : document.hidden ? 0.4 : film ? DOWN : 0.6);
  }

  function start() {
    if (started) return;
    started = true;
    if (web && !ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        gain = ctx.createGain(); gain.gain.value = 0;
        ctx.createMediaElementSource(a).connect(gain).connect(ctx.destination);
      } catch { ctx = gain = null; }
    }
    if (!gain) a.volume = 0;
    ctx?.resume();
    if (busy()) a.muted = true;
    a.play().catch(() => { started = false; show(); });
    show();
    setTimeout(check, 60);
  }

  const kinds = ['click', 'touchend', 'keydown'];
  const first = e => {
    const onButton = e.target.closest && e.target.closest('.snd-toggle');
    if (want && !onButton) start();
    if (started) { ctx?.resume(); kinds.forEach(k => removeEventListener(k, first)); }
  };
  kinds.forEach(k => addEventListener(k, first));

  btn.hidden = false;
  btn.onclick = () => {
    if (!started) { want = true; start(); } else want = !want;
    ctx?.resume();
    try { localStorage.music = want ? 'on' : 'off'; } catch {}
    show(); check();
  };
  ['play', 'pause', 'ended', 'volumechange', 'emptied'].forEach(k => document.addEventListener(k, check, true));
  // Restarted from the player's own controls: hold the video's sound back until the music has gone
  document.addEventListener('play', e => {
    const v = e.target;
    if (v.tagName !== 'VIDEO' || v.muted || v.volume === 0 || now < 0.02 || a.paused) return;
    const back = v.volume;
    v.volume = 0; clearTimeout(v.rise);
    v.rise = setTimeout(() => fadeVideo(v, back, 0.5), 400);
  }, true);
  document.addEventListener('visibilitychange', () => { ctx?.resume(); check(); });
  setInterval(() => { check(); if (goal === 0 && !a.paused && now < 0.001) silence(); }, 250);
  show();
  window.MUSIC = { hold: k => { holds.add(k); check(); }, release: k => { holds.delete(k); check(); }, now: check, state: () => ({ started, want, level: now, playing: !a.paused && !a.muted }) };
})();

// Videos rise and fall gently too
window.fadeVideo = (v, to, secs, done) => {
  clearInterval(v.fading);
  const from = v.volume, t0 = performance.now();
  v.fading = setInterval(() => {
    const k = Math.min(1, (performance.now() - t0) / (secs * 1000));
    v.volume = from + (to - from) * (0.5 - 0.5 * Math.cos(Math.PI * k));
    if (k === 1) { clearInterval(v.fading); if (done) done(); }
  }, 25);
};

// Start a video with sound: the music leaves first, then the video's own sound comes up
window.playWithSound = v => {
  v.muted = false; v.volume = 0;
  const go = v.play();
  MUSIC.now();
  clearTimeout(v.rise);
  if (go) go.then(() => { v.rise = setTimeout(() => fadeVideo(v, 1, 0.5), 400); }).catch(() => {});
};
