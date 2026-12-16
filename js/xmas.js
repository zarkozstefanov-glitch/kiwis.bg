/* Christmas decorations for kiwis.bg — loaded by main.js.
   Active from 1 December to 10 January only; nothing changes the layout:
   - a string of twinkling lights hangs from the bottom edge of the (identical) header
   - a few baubles hang from it while the page is at the very top
   - gentle snowfall on a canvas that ignores clicks (off with prefers-reduced-motion)
   - a decorated tree with presents in the corner of the home hero
   - a Santa hat on the kiwi in the header logo */
(function () {
  'use strict';
  var now = new Date();
  var m = now.getMonth(), d = now.getDate();
  if (!((m === 11) || (m === 0 && d <= 10)) && !/[?&]xmas\b/.test(location.search)) return;

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var COLORS = ['#e8453c', '#FFC244', '#8fd3ff', '#A8D462'];

  var css = [
    '.xm-lights{position:absolute;left:0;right:0;top:100%;height:34px;pointer-events:none;overflow:visible;z-index:1}',
    '.xm-lights svg{display:block;width:100%;height:34px;overflow:visible}',
    '.xm-bulb{animation:xm-tw 2.4s ease-in-out infinite}',
    '.xm-glow{animation:xm-glow 2.4s ease-in-out infinite;filter:blur(3px)}',
    '@keyframes xm-tw{0%,100%{opacity:1}50%{opacity:.45}}',
    '@keyframes xm-glow{0%,100%{opacity:.55}50%{opacity:.1}}',
    '.xm-baubles{position:absolute;left:0;right:0;top:100%;height:0;pointer-events:none;transition:opacity .4s,transform .4s;z-index:0}',
    '.xm-baubles.off{opacity:0;transform:translateY(-30px)}',
    '.xm-b{position:absolute;top:10px;transform-origin:50% 0;animation:xm-sway 4.5s ease-in-out infinite}',
    '.xm-b i{display:block;margin:0 auto;width:2px;background:#C4A060}',
    '.xm-b b{display:block;border-radius:50%;margin:-2px auto 0;box-shadow:inset -6px -8px 14px rgba(0,0,0,.28),inset 6px 6px 10px rgba(255,255,255,.35),0 6px 14px rgba(0,0,0,.25)}',
    '.xm-b b:before{content:"";display:block;width:12px;height:8px;margin:-6px auto 0;border-radius:2px;background:#C4A060}',
    '@keyframes xm-sway{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}',
    '.xm-snow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:89}',
    '.xm-tree{position:absolute;right:max(2%,10px);bottom:0;z-index:1;width:clamp(120px,17vw,260px);pointer-events:none;filter:drop-shadow(0 10px 24px rgba(0,0,0,.45))}',
    '.xm-tree .xm-l{animation:xm-tw 1.8s ease-in-out infinite}',
    '.xm-tree .xm-star{transform-origin:100px 18px;animation:xm-star 3s ease-in-out infinite}',
    '@keyframes xm-star{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}',
    '@media (max-width:700px){.xm-tree{width:78px;right:10px;bottom:6px}.xm-baubles{display:none}}',
    '@media (prefers-reduced-motion:reduce){.xm-bulb,.xm-glow,.xm-b,.xm-tree *{animation:none!important}}'
  ].join('');
  document.documentElement.classList.add('xm');
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  var NS = 'http://www.w3.org/2000/svg';
  var nav = document.querySelector('.nav');

  /* ---------- string of lights under the header ---------- */
  function buildLights() {
    if (!nav) return;
    var old = nav.querySelector('.xm-lights');
    if (old) old.remove();
    var w = nav.clientWidth, step = w < 600 ? 38 : 46, n = Math.ceil(w / step) + 1;
    var wire = 'M0,4', bulbs = '';
    for (var i = 0; i < n; i++) {
      var x0 = i * step, x1 = x0 + step;
      wire += ' Q' + (x0 + step / 2) + ',16 ' + x1 + ',4';
      var bx = x0 + step / 2, by = 10, c = COLORS[i % 4], dl = ((i * 0.37) % 2.4).toFixed(2);
      bulbs += '<ellipse class="xm-glow" cx="' + bx + '" cy="' + (by + 9) + '" rx="9" ry="10" fill="' + c + '" style="animation-delay:-' + dl + 's"/>' +
        '<rect x="' + (bx - 2.5) + '" y="' + (by - 1) + '" width="5" height="4" rx="1" fill="#2b3a2e"/>' +
        '<ellipse class="xm-bulb" cx="' + bx + '" cy="' + (by + 8) + '" rx="4.2" ry="6" fill="' + c + '" style="animation-delay:-' + dl + 's"/>';
    }
    var box = document.createElement('div');
    box.className = 'xm-lights';
    box.setAttribute('aria-hidden', 'true');
    box.innerHTML = '<svg xmlns="' + NS + '" height="34"><path d="' + wire + '" fill="none" stroke="#1f3a26" stroke-width="2"/>' + bulbs + '</svg>';
    nav.appendChild(box);
  }

  /* ---------- baubles (only at the top of the page) ---------- */
  function buildBaubles() {
    if (!nav || nav.querySelector('.xm-baubles')) return;
    var box = document.createElement('div');
    box.className = 'xm-baubles';
    box.setAttribute('aria-hidden', 'true');
    var spec = [[6, 46, 30, '#c4302b'], [14, 22, 22, '#C4A060'], [86, 30, 24, '#2c6b3c'], [94, 54, 32, '#c4302b']];
    spec.forEach(function (s, i) {
      var el = document.createElement('div');
      el.className = 'xm-b';
      el.style.left = s[0] + '%';
      el.style.animationDelay = (-i * 1.1) + 's';
      el.innerHTML = '<i style="height:' + s[1] + 'px"></i><b style="width:' + s[2] + 'px;height:' + s[2] + 'px;background:radial-gradient(circle at 35% 30%,#fff8 0,' + s[3] + ' 40%,' + s[3] + ' 100%)"></b>';
      box.appendChild(el);
    });
    nav.appendChild(box);
    var on = function () { box.classList.toggle('off', window.scrollY > 40); };
    addEventListener('scroll', on, { passive: true });
    on();
  }

  /* ---------- Santa hat on the logo kiwi ---------- */
  function hat() {
    // the logo image itself has a small Santa hat drawn on the bird (images/kiwi-icon-xmas.jpg)
    document.querySelectorAll('img[src*="kiwi-icon.jpg"]').forEach(function (img) {
      var src = img.getAttribute('src');
      var pre = new Image();
      pre.onload = function () { img.setAttribute('src', src.replace('kiwi-icon.jpg', 'kiwi-icon-xmas.jpg')); };
      pre.src = src.replace('kiwi-icon.jpg', 'kiwi-icon-xmas.jpg');
    });
  }

  /* ---------- decorated tree in the home hero ---------- */
  function tree() {
    var hero = document.querySelector('#hero');
    if (!hero) return;
    var lights = '';
    var pts = [[100, 70], [86, 96], [116, 104], [72, 130], [100, 138], [130, 132], [62, 168], [92, 176], [122, 172], [146, 164], [54, 206], [84, 214], [114, 212], [144, 204], [70, 246], [100, 252], [132, 246], [160, 238], [40, 240]];
    pts.forEach(function (p, i) {
      lights += '<circle class="xm-l" cx="' + p[0] + '" cy="' + p[1] + '" r="' + (i % 3 ? 5 : 7) + '" fill="' + ['#c4302b', '#FFC244', '#8fd3ff', '#FAF6F0'][i % 4] + '" style="animation-delay:-' + ((i * 0.43) % 1.8).toFixed(2) + 's"/>';
    });
    var svg = '<svg class="xm-tree" viewBox="0 0 200 320" aria-hidden="true">' +
      '<ellipse cx="100" cy="306" rx="96" ry="12" fill="rgba(0,0,0,.35)"/>' +
      '<rect x="88" y="262" width="24" height="40" fill="#5a3418"/>' +
      '<path d="M100,28 L170,140 L140,140 L188,230 L148,230 L196,282 L4,282 L52,230 L12,230 L60,140 L30,140 Z" fill="#1f5a35"/>' +
      '<path d="M100,28 L130,76 L112,72 Z M60,140 L100,120 L140,140 L118,146 L100,132 L82,146 Z M52,230 L100,204 L148,230 L124,236 L100,220 L76,236 Z" fill="#2c7a45"/>' +
      '<path d="M66,120 Q100,140 134,118 M44,208 Q100,236 158,206 M28,262 Q100,290 176,260" stroke="#C4A060" stroke-width="3" fill="none" opacity=".9"/>' +
      lights +
      '<g class="xm-star"><circle cx="100" cy="20" r="22" fill="#FFC244" opacity=".25"/><path d="M100,0 l6,13 l14,1 l-11,9 l4,14 l-13,-8 l-13,8 l4,-14 l-11,-9 l14,-1 Z" fill="#FFC244"/></g>' +
      '<g transform="translate(18,268)"><rect width="40" height="32" rx="3" fill="#c4302b"/><rect x="17" width="6" height="32" fill="#FFC244"/><rect y="12" width="40" height="6" fill="#FFC244"/></g>' +
      '<g transform="translate(140,276)"><rect width="34" height="26" rx="3" fill="#FAF6F0"/><rect x="14" width="6" height="26" fill="#7FAF3A"/></g>' +
      '</svg>';
    hero.insertAdjacentHTML('beforeend', svg);
  }

  /* ---------- snow ---------- */
  function snow() {
    if (reduce) return;
    var c = document.createElement('canvas');
    c.className = 'xm-snow';
    c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    var ctx = c.getContext('2d'), W = 0, H = 0, dpr = 1, flakes = [];
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = innerWidth; H = innerHeight;
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
      var n = Math.min(140, Math.round(W * H / (W < 700 ? 11000 : 9000)));
      while (flakes.length < n) flakes.push(make(true));
      flakes.length = n;
    }
    function make(any) {
      var near = Math.random() < 0.12;
      return { x: Math.random() * W, y: any ? Math.random() * H : -10, r: near ? 3.5 + Math.random() * 2.5 : 1 + Math.random() * 2.2, v: near ? 1.1 + Math.random() * 0.8 : 0.35 + Math.random() * 0.75, ph: Math.random() * 6.3, a: near ? 0.55 : 0.75 + Math.random() * 0.25, near: near };
    }
    size();
    addEventListener('resize', size);
    var t = 0;
    (function tick() {
      requestAnimationFrame(tick);
      if (document.hidden) return;
      t += 1;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.v;
        f.x += Math.sin(t * 0.012 + f.ph) * 0.45 + 0.12;
        if (f.y > H + 10) { flakes[i] = make(false); continue; }
        if (f.x > W + 10) f.x = -10;
        ctx.beginPath();
        ctx.fillStyle = 'rgba(255,255,255,' + f.a + ')';
        if (f.near) { ctx.shadowColor = 'rgba(255,255,255,.8)'; ctx.shadowBlur = 6; } else ctx.shadowBlur = 0;
        ctx.arc(f.x, f.y, f.r, 0, 6.283);
        ctx.fill();
      }
    })();
  }

  function init() {
    buildLights();
    buildBaubles();
    hat();
    tree();
    snow();
    var rt;
    addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(buildLights, 150); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
