(() => {
const S = window.SITE, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches, fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const h = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- headline ----------
$('.head').classList.toggle('glow', !!S.glow);
$('.head').innerHTML = '<span class="sr">Kon Mirza</span><canvas aria-hidden="true"></canvas>'; ChromeType($('.head canvas'), still);
let mode = 0; root.dataset.mode = 0; if (!still) setInterval(() => { if (!document.hidden) root.dataset.mode = mode = (mode + 1) % 3; }, 3600);

// ---------- content ----------
if (S.logo) $('.logo').innerHTML = `<img src="${h(S.logo)}" alt="Konmirza">`;
const word3 = w => `<li class="wd"><span>${h(w)}</span><span>${h(w.replace(/\b\w/g, c => c.toUpperCase()))}</span><span>${h(w)}</span></li><li class="sp"></li>`;
const unit = `<li class="lg"><img src="${h(S.logo)}" alt="Konmirza"></li><li class="sp"></li>${S.ticker.map(word3).join('')}`; $('.ticker ul').innerHTML = unit.repeat(6);
$$('.ticker li').slice(2 + S.ticker.length * 2).forEach(l => l.setAttribute('aria-hidden', 'true'));
const arrow = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M27 27L6 6M6 24V6h18"/></svg>';
$('.rows').innerHTML = S.projects.map((p, i) => `<li><a href="#project/${p.id}" data-i="${i}"><span class="nm"><i></i>${h(p.name)}</span><span class="kd">${h(p.kind)}</span><span class="ar">${arrow}</span></a></li>`).join('');
$('.kit').innerHTML = S.toolkit.map(t => `<li>${h(t)}</li>`).join('');
{ const [a, b] = S.email.split('@'), dot = b.lastIndexOf('.'), m = $('.mail'); m.href = 'mailto:' + S.email; m.setAttribute('aria-label', S.email); m.innerHTML = `<span>${h(a)}<b class="at">@</b></span><span>${h(b.slice(0, dot))}<b class="dt">.</b><b class="tl">${h(b.slice(dot + 1))}</b></span>`; m.style.setProperty('--n', Math.max(a.length + 1.4, b.length)); }
$('.soc').innerHTML = Object.entries(S.links).map(([k, v]) => v ? `<a href="${h(v)}" target="_blank" rel="noopener">${k}</a>` : `<span>${k}</span>`).join('');
$$('[data-split]').forEach(e => { const t = e.textContent; e.setAttribute('aria-label', t); e.innerHTML = [...t].map((c, i) => `<span aria-hidden="true" style="--i:${i}">${c === ' ' ? '&nbsp;' : h(c)}</span>`).join(''); });

// ---------- floating preview on the work list, and the cursor label ----------
const peek = $('.peek'), cur = $('.cur'); let mx = 0, my = 0, px = 0, py = 0, cx = 0, cy = 0, on = -1;
peek.innerHTML = S.projects.map(p => `<video src="${p.loop}" poster="${p.image}" muted loop playsinline preload="metadata"></video>`).join('');
if (fine) { $$('.rows a').forEach(a => { a.onpointerenter = () => { on = +a.dataset.i; peek.classList.add('on'); $$('video', peek).forEach((v, k) => { v.classList.toggle('on', k === on); k === on ? v.play().catch(() => {}) : v.pause(); }); }; a.onpointerleave = () => { on = -1; peek.classList.remove('on'); $$('video', peek).forEach(v => v.pause()); }; });
  const lab = (el, t) => { if (!el) return; el.addEventListener('pointerenter', () => { cur.textContent = t; cur.classList.add('on'); }); el.addEventListener('pointerleave', () => cur.classList.remove('on')); }; lab($('.reel button'), 'play'); lab($('.mail'), 'say hi'); }
addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
const reel = $('.reel'), rv = $('.reel video'); rv.src = innerWidth * (devicePixelRatio || 1) > 1400 ? 'assets/showreel.mp4' : 'assets/best-scenes-preview.mp4'; // full quality on large screens
(function loop(n) { requestAnimationFrame(loop); if (document.hidden) return; px += (mx - px) * .13; py += (my - py) * .13; cx += (mx - cx) * .22; cy += (my - cy) * .22;
  peek.style.transform = `translate(${Math.min(px + 40, innerWidth - 440)}px,${Math.max(80, Math.min(py - 130, innerHeight - 270))}px) rotate(${Math.max(-9, Math.min(9, (mx - px) * .05))}deg)`; cur.style.transform = `translate(${cx + 14}px,${cy + 14}px) rotate(${Math.max(-12, Math.min(12, (mx - cx) * .1))}deg)`;
  if (reel.offsetParent && !still) { const r = reel.getBoundingClientRect(), t = Math.max(0, Math.min(1, 1 - r.top / innerHeight)); reel.style.setProperty('--t', 1 - (1 - t) ** 2); }
})(0);

// ---------- scroll behaviour ----------
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { threshold: .15 }); $$('.rise,[data-split]').forEach(e => seen.observe(e));
const vids = new IntersectionObserver(es => es.forEach(e => { e.isIntersecting && !still ? e.target.play().catch(() => {}) : e.target.pause(); })); vids.observe(rv); vids.observe($('.desk video'));
// Case study clips load as you get close, and only play while on screen
const near = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; if (!still) v.play().catch(() => {}); } else if (v.src) v.pause(); }), { rootMargin: '250px 0px' });
const dlg = $('.player'), pv = $('video', dlg); $('.reel button').addEventListener('pointerenter', () => { pv.preload = 'auto'; }); $('.reel button').onclick = () => { cur.classList.remove('on'); dlg.showModal(); pv.currentTime = 0; MUSIC.hold('reel'); pv.play().catch(() => {}); }; const shut = () => dlg.close(); $('button', dlg).onclick = shut; dlg.onclick = e => { if (e.target === dlg) shut(); }; dlg.onclose = () => { pv.pause(); MUSIC.release('reel'); };

// Tap a photograph to see it full size
const zoom = $('.zoom'); $('.project').addEventListener('click', e => { const a = e.target.closest('[data-zoom]'); if (!a) return; e.preventDefault(); $('img', zoom).src = a.href; $('img', zoom).alt = $('img', a).alt; zoom.showModal(); }); zoom.onclick = () => zoom.close();

// ---------- project pages ----------
const home = $('.home'), page = $('.project'); let back = 0;
function route() { const id = (location.hash.match(/^#project\/(.+)/) || [])[1], p = S.projects.find(q => q.id === id); peek.classList.remove('on'); cur.classList.remove('on');
  if (!p) { const was = !page.hidden; page.hidden = true; page.innerHTML = ''; home.hidden = false; document.title = 'Kon Mirza | Cinematography, editing and motion design'; if (was) { const t = location.hash.length > 1 && $(location.hash); t && t.id !== 'work' ? t.scrollIntoView({ behavior: 'instant' }) : scrollTo({ top: back, behavior: 'instant' }); } return; }
  if (page.hidden) back = scrollY; const n = S.projects[(S.projects.indexOf(p) + 1) % S.projects.length]; home.hidden = true; page.hidden = false; document.title = p.name + ' | Kon Mirza';
  page.innerHTML = `<div class="wrap"><a class="bk" href="#work">${arrow}back to work</a><h1>${h(p.name)}</h1><p class="ln">${h(p.line)}</p></div><div class="film">${p.video ? `<video class="hv" src="${p.video}" poster="${p.image}" autoplay muted loop playsinline></video><button type="button" class="snd">play with sound</button>` : `<img class="hv cover" src="${p.image}" alt="${h(p.name)}, ${h(p.kind.toLowerCase())}">`}</div><div class="wrap cols"><dl>${[['type', p.kind], ['role', p.role], ['made', p.made], ['year', p.year]].map(([a, b]) => `<div><dt>${a}</dt><dd>${h(b)}</dd></div>`).join('')}</dl><div><p>${h(p.idea)}</p><p>${h(p.how)}</p>${p.note ? `<p class="nt">${h(p.note)}</p>` : ''}</div></div>${p.look ? `<section class="look"><div class="wrap"><h2>the look</h2><div class="sw" aria-hidden="true">${p.look.colours.map(c => `<i style="background:${c}"></i>`).join('')}</div><dl>${p.look.notes.map(([a, b]) => `<div><dt>${h(a)}</dt><dd>${h(b)}</dd></div>`).join('')}</dl></div></section>` : ''}${p.photos ? `<section class="gal"><div class="wrap"><h2>photographs</h2></div><div class="ph">${p.photos.map(([n, w]) => `<a class="${w || ''}" href="assets/photos/${p.id}-${n}.webp" data-zoom><img src="assets/photos/${p.id}-${n}.webp" width="2000" height="1333" alt="${h(p.name)}, photograph by Nadeem Mirza" loading="lazy" decoding="async"></a>`).join('')}</div></section>` : ''}${p.study.length ? `<section class="study"><div class="wrap"><h2>case study</h2></div><div class="panels">${p.study.map((q, i) => { const u = `assets/case/${p.id}/${q.f}`, r = `style="aspect-ratio:${q.w}/${q.h}"`, alt = `${h(p.name)} case study, ${h(q.f.replace(/^\d+-|\.\w+$/g, '').replace(/-/g, ' '))}`; return q.f.endsWith('.mp4') ? `<div class="panel-vid" ${r}><video data-src="${u}" poster="${u.replace('.mp4', '.jpg')}" muted loop playsinline preload="none" aria-label="${alt}"></video>${q.f.includes('vertical-film') ? '<button type="button" class="snd mini">play with sound</button>' : ''}</div>` : `<img ${r} src="${u}" width="${q.w}" height="${q.h}" alt="${alt}" loading="${i ? 'lazy' : 'eager'}" decoding="async">`; }).join('')}</div></section>` : ''}<a class="nx" href="#project/${n.id}"><small>next project</small><span>${h(n.name)}</span><i class="ar">${arrow}</i></a>`;
  const hv = $('.hv'), snd = $('.film .snd'), mini = $('.snd.mini'); if (still && hv.pause) hv.pause(); $$('.panel-vid video').forEach(v => near.observe(v)); if (mini) mini.onclick = () => { const v = $('video', mini.parentElement); hv.pause(); v.muted = false; v.controls = true; v.currentTime = 0; playWithSound(v); mini.remove(); };
  if (snd) snd.onclick = () => { hv.muted = false; hv.controls = true; hv.loop = false; hv.currentTime = 0; playWithSound(hv); snd.remove(); }; scrollTo({ top: 0, behavior: 'instant' }); }
addEventListener('hashchange', route); if ($('.project')) { if (/^#project\//.test(location.hash)) route(); }
$$('header nav a').forEach(a => a.addEventListener('click', e => { const t = a.getAttribute('href'); if (!page.hidden) return; e.preventDefault(); $(t).scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); history.replaceState(null, '', t); }));
})();
