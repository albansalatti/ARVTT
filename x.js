/* Zócalo: what happens on a player's phone. The content comes in the address (see tools/experience/core.ts).
   Anybody can write an address, so nothing of it is ever put into the page as HTML: only as text. */
(function () {
  'use strict';
  var app = document.getElementById('app');
  var L = (navigator.language || 'es').slice(0, 2);
  var TXT = {
    es: { start: 'Toca para empezar', bad: 'Este código no es válido. Pide uno nuevo.', ringing: 'Llamada entrante', unknown: 'Número desconocido', answer: 'Contestar', decline: 'Rechazar', hang: 'Colgar', ended: 'Llamada finalizada', again: 'Volver a llamar', found: 'Encontrado', close: 'Cerrar', closed: 'No se mueve. Falta algo antes.', code: 'Está cerrado. ¿Cuál es la clave?', open: 'Abrir', wrong: 'No es eso.', drag: 'Arrastra para girar y busca las marcas', room: 'Arrastra para mirar · toca el suelo para avanzar', aim: 'Apunta a la hoja y mantén la cámara quieta', read: 'Leer', nocam: 'Sin cámara: el móvil necesita abrir esta página con https y con permiso.', look: 'Gírate despacio con el móvil en alto', lookDrag: 'Arrastra para mirar a tu alrededor', lamp: 'Pasa el dedo como si fuera una lámpara', all: 'No queda nada por encontrar.' },
    pt: { start: 'Toca para começar', bad: 'Este código não é válido. Pede outro.', ringing: 'Chamada recebida', unknown: 'Número desconhecido', answer: 'Atender', decline: 'Rejeitar', hang: 'Desligar', ended: 'Chamada terminada', again: 'Voltar a ligar', found: 'Encontrado', close: 'Fechar', closed: 'Não se mexe. Falta algo antes.', code: 'Está fechado. Qual é o código?', open: 'Abrir', wrong: 'Não é isso.', drag: 'Arrasta para girar e procura as marcas', room: 'Arrasta para olhar · toca no chão para avançar', aim: 'Aponta para a folha e mantém a câmara quieta', read: 'Ler', nocam: 'Sem câmara: o telemóvel tem de abrir esta página com https e com autorização.', look: 'Roda devagar com o telemóvel erguido', lookDrag: 'Arrasta para olhar à tua volta', lamp: 'Passa o dedo como se fosse uma lâmpada', all: 'Não há mais nada para encontrar.' },
    en: { start: 'Tap to begin', bad: 'This code is not valid. Ask for a new one.', ringing: 'Incoming call', unknown: 'Unknown number', answer: 'Answer', decline: 'Decline', hang: 'Hang up', ended: 'Call ended', again: 'Call back', found: 'Found', close: 'Close', closed: 'It will not move. Something is needed first.', code: 'It is locked. What is the code?', open: 'Open', wrong: 'That is not it.', drag: 'Drag to turn and look for the marks', room: 'Drag to look · tap the floor to walk', aim: 'Point at the sheet and hold the camera still', read: 'Read', nocam: 'No camera: the phone must open this page over https and allow it.', look: 'Turn around slowly with the phone held up', lookDrag: 'Drag to look around you', lamp: 'Move your finger as if it were a lamp', all: 'There is nothing left to find.' }
  };
  var T = TXT[L] || TXT.es;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function add(parent) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) parent.appendChild(arguments[i]); return parent; }
  function btn(label, cls, fn) { var b = el('button', cls, label); b.addEventListener('click', fn); return b; }
  function reset(cls) { app.textContent = ''; app.className = cls || 'center'; }

  function decode() {
    try {
      var s = /[#&]x=([\w-]+)/.exec(location.hash)[1].replace(/-/g, '+').replace(/_/g, '/');
      var bin = atob(s);
      var d = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, function (c) { return c.charCodeAt(0); })));
      return d && d.v === 1 ? d : null;
    } catch (e) { return null; }
  }
  var FILE = /^[\w.-]+\.(glb|mp3|ogg|wav|m4a)$/i;
  var file = function (n) { return typeof n === 'string' && FILE.test(n) ? 'modelos/' + n : ''; };

  /* ---- sound: all made here, no files needed ---- */
  var ac = null;
  function audio() { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; }
  function tone(freq, at, len, vol, type) {
    var c = audio(), o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + len);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + len + .05);
  }
  function noise(at, len, vol, freq, q) {
    var c = audio(), n = Math.floor(c.sampleRate * len), b = c.createBuffer(1, n, c.sampleRate), data = b.getChannelData(0);
    for (var i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n);
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q || 1; g.gain.value = vol;
    s.connect(f).connect(g).connect(c.destination); s.start(c.currentTime + at);
  }
  var SOUND = {
    campana: function () { [880, 1320, 1760].forEach(function (f, i) { tone(f, i * .02, 2.2, .14 / (i + 1)); }); },
    crujido: function () { for (var i = 0; i < 14; i++) tone(70 + Math.random() * 120, i * .06, .09, .12, 'sawtooth'); },
    susurro: function () { noise(0, 1.4, .5, 2600, 4); noise(.9, 1.2, .35, 1800, 5); },
    latido: function () { for (var i = 0; i < 4; i++) { tone(55, i * .8, .18, .7); tone(48, i * .8 + .22, .2, .5); } },
    trueno: function () { noise(0, 2.6, 1.6, 120, .6); noise(.2, 1.8, .8, 70, .8); }
  };
  function buzz(p) { if (navigator.vibrate) try { navigator.vibrate(p); } catch (e) { /* not on this phone */ } }

  var player = null, turn = 0;
  /* cancelling makes the phone say it has finished: the count stops it from going on to the next sentence */
  function quiet() { turn++; if (window.speechSynthesis) speechSynthesis.cancel(); if (player) { player.pause(); player = null; } }
  /** A recording if there is one; if not, the phone's own voice reads the sentences one by one. */
  function speak(d, onLine, done) {
    quiet();
    if (file(d.au)) { player = new Audio(file(d.au)); player.onended = done; player.onerror = done; player.play().catch(done); if (onLine) onLine(d.say || ''); return; }
    var lines = String(d.say || '').split('\n').filter(function (x) { return x.trim(); });
    var i = 0, mine = turn;
    function next() {
      if (mine !== turn) return;
      if (i >= lines.length) return done && done();
      var line = lines[i++];
      if (onLine) onLine(line);
      if (!window.speechSynthesis) return setTimeout(next, 1200 + line.length * 60);
      var u = new SpeechSynthesisUtterance(line);
      u.lang = d.l || 'pt-PT'; u.rate = .92; u.pitch = .85;
      u.onend = function () { setTimeout(next, 500); };
      u.onerror = u.onend;
      speechSynthesis.speak(u);
    }
    next();
  }

  /* ---- camera and movement ---- */
  /** The picture of the camera behind everything. The scene starts without waiting for it: the permission may take a while, or never come. */
  function camera(refused) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return refused();
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }).then(function (stream) {
      var v = document.createElement('video');
      v.autoplay = true; v.muted = true; v.setAttribute('playsinline', ''); v.srcObject = stream;
      document.body.insertBefore(v, app);
    }).catch(refused);
  }

  /* the phone must not fall asleep in the middle of it */
  function awake() { if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(function () {}); }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) awake(); });

  function art(name, cls) { var i = el('img', cls); i.src = 'ar/' + name + '.webp'; i.alt = ''; return i; }

  var d = decode();
  if (!d) { add(app, el('p', '', T.bad)); return; }
  document.title = (d.t ? d.t + ' · ' : '') + 'Zócalo';

  function cover(fn) {
    reset();
    add(app, el('h1', '', d.t || ''), d.hint && d.k !== 'lente' ? el('p', '', d.hint) : null, btn(T.start, 'go', function () { awake(); audio(); if (window.speechSynthesis) speechSynthesis.speak(new SpeechSynthesisUtterance('')); fn(); }));
  }

  /* ================================================================ the call */
  function llamada() {
    var ring = null, timer = null;
    function stopRing() { clearInterval(ring); buzz(0); }
    function incoming() {
      reset('center ringing');
      add(app, art('llamada', 'avatar'), el('h1', '', d.from || T.unknown), el('p', '', T.ringing),
        add(el('div', 'row'), btn(T.decline, 'no', function () { stopRing(); ended(); }), btn(T.answer, 'go', function () { stopRing(); talking(); })));
      var bell = function () { for (var i = 0; i < 12; i++) { tone(1480, i * .075, .07, .22, 'square'); tone(1210, i * .075 + .037, .06, .16, 'square'); } buzz([600, 300, 600]); };
      bell(); ring = setInterval(bell, 2400);
    }
    function talking() {
      reset();
      var clock = el('small', '', '0:00'), line = el('p', ''), s = 0;
      timer = setInterval(function () { s++; clock.textContent = Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }, 1000);
      add(app, art('llamada', 'avatar'), el('h1', '', d.from || T.unknown), clock, line, add(el('div', 'row'), btn(T.hang, 'no', ended)));
      noise(0, .5, .12, 1500, .7); // the hiss of an old line
      speak(d, d.sub ? function (x) { line.textContent = x; } : null, function () { setTimeout(function () { if (document.body.contains(clock)) ended(); }, 900); });
    }
    function ended() {
      clearInterval(timer); stopRing(); quiet();
      tone(425, 0, .3, .2); tone(425, .5, .3, .2);
      reset();
      add(app, el('p', '', T.ended), d.end ? el('p', '', d.end) : null, btn(T.again, '', incoming));
    }
    cover(function () { reset(); add(app, el('small', '', '…')); setTimeout(incoming, (d.wait === undefined ? 4 : d.wait) * 1000); });
  }

  /* ================================================================ objects and rooms */
  function tresD() {
    var room = d.k === 'sala', spots = d.spots || [], found = {}, mv = document.createElement('model-viewer'), card = null;
    reset('layer');
    var count = el('small', '', ''), credit = el('small', 'credit', ''), top = add(el('div', 'top'), el('h1', '', d.t || ''), count, credit);
    // the author and licence the model carries: most free models ask for them to be shown
    if (file(d.m)) fetch(file(d.m) + '.txt').then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) { credit.textContent = t; }).catch(function () {});
    var hint = add(el('div', 'bottom'), el('small', '', room ? T.room : T.drag));
    var tally = function () { count.textContent = spots.length ? T.found + ': ' + Object.keys(found).length + ' / ' + spots.length : ''; };
    mv.setAttribute('camera-controls', ''); mv.setAttribute('environment-image', 'neutral'); mv.setAttribute('shadow-intensity', '1.2');
    mv.setAttribute('min-camera-orbit', 'auto 0deg auto'); mv.setAttribute('max-camera-orbit', 'auto 180deg auto'); mv.setAttribute('touch-action', 'none');
    function shut() { if (card) { card.remove(); card = null; } quiet(); }
    function show(node) { shut(); card = node; document.body.appendChild(node); }
    function reveal(i) {
      var s = spots[i];
      found[i] = true; dots[i].classList.add('found'); tally();
      if (s.s && SOUND[s.s]) SOUND[s.s]();
      buzz(60);
      var last = Object.keys(found).length === spots.length;
      var done = function () { shut(); if (last && d.end) show(add(el('div', 'card'), el('p', '', d.end), btn(T.close, '', shut))); };
      show(add(el('div', s.a === 'libro' ? 'book' : 'card'), el('p', '', s.t), btn(T.close, '', done)));
    }
    function tap(i) {
      var s = spots[i];
      if (s.r && !found[s.r - 1]) { SOUND.crujido(); return show(add(el('div', 'card'), el('p', '', T.closed), btn(T.close, '', shut))); }
      if (s.a === 'candado' && !found[i]) {
        var input = document.createElement('input'), msg = el('p', '', T.code);
        input.setAttribute('autocomplete', 'off'); input.setAttribute('autocapitalize', 'off');
        var norm = function (x) { return String(x).normalize('NFD').replace(/[̀-ͯ\s]/g, '').toLowerCase(); };
        var tryIt = function () {
          if (norm(input.value) === norm(s.c)) { SOUND.campana(); return reveal(i); }
          msg.textContent = T.wrong; input.classList.remove('bad'); void input.offsetWidth; input.classList.add('bad'); SOUND.crujido();
        };
        input.addEventListener('keydown', function (e) { if (e.key === 'Enter') tryIt(); });
        return show(add(el('div', 'card'), msg, input, add(el('div', 'row'), btn(T.open, 'go', tryIt), btn(T.close, '', shut))));
      }
      reveal(i);
    }
    var dots = spots.map(function (s, i) {
      var b = el('button', 'spot');
      b.setAttribute('slot', 'hotspot-' + (i + 1));
      b.setAttribute('data-position', s.p.map(Number).join(' '));
      b.setAttribute('data-normal', s.n.map(Number).join(' '));
      b.setAttribute('data-visibility-attribute', 'visible');
      b.addEventListener('click', function (e) { e.stopPropagation(); tap(i); });
      mv.appendChild(b);
      return b;
    });
    if (room) mv.addEventListener('load', function () { standInside(mv); }, { once: true });
    mv.addEventListener('error', function () { show(add(el('div', 'card'), el('p', '', T.bad))); });
    mv.setAttribute('src', file(d.m));
    add(app, mv, top, hint); tally();
    var s = document.createElement('script'); s.type = 'module'; s.src = 'model-viewer.min.js'; document.head.appendChild(s);
  }
  function standInside(mv) {
    var c = mv.getBoundingBoxCenter(), size = mv.getDimensions(), eye = c.y - size.y / 2 + size.y * .4, down = null;
    var set = { 'min-camera-orbit': 'auto 20deg 0m', 'max-camera-orbit': 'auto 160deg 0.01m', 'camera-orbit': '0deg 90deg 0.01m', 'min-field-of-view': '30deg', 'max-field-of-view': '100deg', 'field-of-view': '80deg', 'camera-target': c.x + 'm ' + eye + 'm ' + c.z + 'm', 'orbit-sensitivity': '-0.35', 'interaction-prompt': 'none', 'disable-pan': '', 'disable-tap': '' };
    for (var k in set) mv.setAttribute(k, set[k]);
    if (mv.updateComplete) mv.updateComplete.then(function () { mv.jumpCameraToGoal(); });
    mv.addEventListener('pointerdown', function (e) { down = { x: e.clientX, y: e.clientY }; });
    mv.addEventListener('pointerup', function (e) {
      var from = down; down = null;
      if (!from || (e.target && e.target.classList && e.target.classList.contains('spot')) || Math.hypot(e.clientX - from.x, e.clientY - from.y) > 6) return;
      var hit = mv.positionAndNormalFromPoint(e.clientX, e.clientY);
      if (hit && hit.normal.y > .7 && hit.position.y < eye - size.y * .2) mv.setAttribute('camera-target', hit.position.x + 'm ' + eye + 'm ' + hit.position.z + 'm');
    });
  }

  /* ================================================================ the lens */
  function lente() {
    cover(function () {
        reset('layer');
        var frame = el('div', 'frame'), note = el('small', '', d.hint || T.aim), read = null;
        camera(function () { note.textContent = T.nocam; });
        var go = btn(T.read, 'go', function () {
          if (read) { read.remove(); read = null; }
          frame.classList.add('scan'); go.disabled = true; tone(900, 0, .15, .1); tone(1350, .15, .15, .1);
          setTimeout(function () {
            frame.classList.remove('scan'); go.disabled = false; SOUND.campana(); buzz(80);
            read = el('div', 'read', d.text);
            read.addEventListener('click', function () { read.remove(); read = null; });
            add(app, read);
            if (file(d.au) || d.say) speak(d);
          }, 2200);
        });
        add(app, add(el('div', 'top'), el('h1', '', d.t || '')), frame, add(el('div', 'bottom'), note, el('br'), el('br'), go));
    });
  }

  /* ================================================================ apparitions */
  /* A woman in a shroud, drawn here: it fades away downwards and its edges are never still. */
  function figure() {
    var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 100 170'); svg.setAttribute('class', 'ghost');
    var shape = function (parent, tag, attrs) { var e = document.createElementNS(ns, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; };
    var defs = shape(svg, 'defs', {});
    var fade = shape(defs, 'linearGradient', { id: 'zfade', x1: 0, y1: 0, x2: 0, y2: 1 });
    [[0, '#dfe7e4', .85], [.45, '#a9bab8', .6], [1, '#6d8588', 0]].forEach(function (p) { shape(fade, 'stop', { offset: p[0], 'stop-color': p[1], 'stop-opacity': p[2] }); });
    var wisp = shape(defs, 'filter', { id: 'zwisp', x: '-30%', y: '-10%', width: '160%', height: '120%' });
    var noiseMap = shape(wisp, 'feTurbulence', { type: 'fractalNoise', baseFrequency: '.045 .02', numOctaves: 3, result: 'n' });
    shape(noiseMap, 'animate', { attributeName: 'baseFrequency', values: '.045 .02;.06 .028;.045 .02', dur: '5s', repeatCount: 'indefinite' });
    shape(wisp, 'feDisplacementMap', { 'in': 'SourceGraphic', in2: 'n', scale: 9, xChannelSelector: 'R', yChannelSelector: 'G' });
    var body = shape(svg, 'g', { filter: 'url(#zwisp)' });
    shape(body, 'path', { d: 'M50 6C33 6 28 22 29 38C24 48 17 62 14 86C11 110 14 138 6 166L26 150L30 168L42 148L50 170L58 148L71 166L74 148L95 164C85 136 89 108 86 86C82 60 76 48 71 38C72 22 67 6 50 6Z', fill: 'url(#zfade)' });
    shape(body, 'path', { d: 'M50 11C38 11 34 24 36 40C28 58 27 84 29 108L38 62L41 34C45 28 55 28 59 34L62 62L71 108C73 84 72 58 64 40C66 24 62 11 50 11Z', fill: '#151a1c', 'fill-opacity': '.8' });
    shape(body, 'path', { d: 'M41 33C42 24 58 24 59 33C60 45 56 58 50 59C44 58 40 45 41 33Z', fill: '#cfd8d5', 'fill-opacity': '.9' });
    shape(body, 'ellipse', { cx: 45.5, cy: 37, rx: 3.4, ry: 2.6, fill: '#000' });
    shape(body, 'ellipse', { cx: 54.5, cy: 37, rx: 3.4, ry: 2.6, fill: '#000' });
    shape(body, 'ellipse', { cx: 50, cy: 50, rx: 2.8, ry: 5.2, fill: '#05080a' });
    return svg;
  }
  function fantasmas() {
    var items = d.items || [];
    function start(motion) {
        reset('layer');
        app.style.touchAction = 'none';
        var seen = {}, heading = 0, pitch = 0, zero = null, sensed = false;
        var nodes = items.map(function (it) { var n = el('div', 'thing'); add(n, it.k === 'palabras' ? el('div', 'words', it.t || '') : figure()); n.style.opacity = 0; add(app, n); return n; });
        var count = el('small', '', ''), hint = el('small', '', motion ? T.look : T.lookDrag);
        var bottom = add(el('div', 'bottom'), hint);
        add(app, add(el('div', 'top'), el('h1', '', d.t || ''), count), bottom);
        camera(function () { add(bottom, el('br'), el('small', '', T.nocam)); });
        /* Where the back camera looks, from the three angles of the sensor: any one of them alone jumps when the phone is held upright. */
        if (motion) window.addEventListener('deviceorientation', function (e) {
          if (e.alpha === null || e.beta === null || e.gamma === null) return;
          var r = Math.PI / 180, a = e.alpha * r, b = e.beta * r, g = e.gamma * r;
          var x = -Math.sin(g) * Math.cos(a) - Math.cos(g) * Math.sin(b) * Math.sin(a);
          var y = -Math.sin(g) * Math.sin(a) + Math.cos(g) * Math.sin(b) * Math.cos(a);
          var z = -Math.cos(g) * Math.cos(b);
          var towards = Math.atan2(x, y) / r;
          if (zero === null) zero = towards;
          sensed = true; heading = towards - zero; pitch = Math.asin(Math.max(-1, Math.min(1, z))) / r;
        });
        var last = null;
        window.addEventListener('pointerdown', function (e) { last = e; });
        window.addEventListener('pointerup', function () { last = null; });
        window.addEventListener('pointermove', function (e) {
          if (!last || sensed) return;
          heading -= (e.clientX - last.clientX) * .25; pitch = Math.max(-60, Math.min(60, pitch + (e.clientY - last.clientY) * .2)); last = e;
        });
        var held = {};
        (function frame(now) {
          items.forEach(function (it, i) {
            var dx = ((it.az - heading) % 360 + 540) % 360 - 180, dy = it.el - pitch, away = Math.hypot(dx, dy);
            var n = nodes[i], w = window.innerWidth, h = window.innerHeight;
            n.style.left = (w / 2 + dx / 30 * w / 2) + 'px'; n.style.top = (h / 2 - dy / 45 * h / 2) + 'px';
            var shy = it.k === 'fantasma' && seen[i] && now - held[i] > 3500; // a figure leaves once it has been looked at
            n.style.opacity = shy ? 0 : Math.max(0, Math.min(1, (38 - away) / 18));
            if (away < 14 && !seen[i]) {
              seen[i] = true; held[i] = now; buzz([80, 60, 200]);
              if (it.k === 'fantasma') { SOUND.susurro(); SOUND.latido(); var f = el('div', 'scare'); add(app, f); setTimeout(function () { f.remove(); }, 600); } else SOUND.susurro();
              var total = Object.keys(seen).length;
              count.textContent = T.found + ': ' + total + ' / ' + items.length;
              if (total === items.length) setTimeout(function () { hint.textContent = d.end || T.all; if (d.say || file(d.au)) speak(d); }, 2500);
            }
          });
          requestAnimationFrame(frame);
        })(0);
    }
    cover(function () {
      var O = window.DeviceOrientationEvent;
      if (O && O.requestPermission) O.requestPermission().then(function (r) { start(r === 'granted'); }).catch(function () { start(false); });
      else start(!!O && window.isSecureContext && 'ontouchstart' in window);
    });
  }

  /* ================================================================ invisible ink */
  function tinta() {
    cover(function () {
        reset('layer');
        if (!d.paper) camera(function () {});
        var veil = el('div', 'layer uv' + (d.paper ? ' paper' : '')), ink = el('div', 'layer ink', d.text), lamp = el('div', 'lamp');
        add(app, veil, ink, lamp, add(el('div', 'top'), el('h1', '', d.t || '')), add(el('div', 'bottom'), el('small', '', d.hint || T.lamp)));
        var hum = 0;
        function move(e) {
          var m = 'radial-gradient(circle 95px at ' + e.clientX + 'px ' + e.clientY + 'px, #000 45%, #0000 100%)';
          ink.style.webkitMaskImage = m; ink.style.maskImage = m;
          lamp.style.display = 'block'; lamp.style.left = e.clientX + 'px'; lamp.style.top = e.clientY + 'px';
          if (Date.now() - hum > 700) { hum = Date.now(); tone(120, 0, .6, .05, 'triangle'); }
        }
        veil.addEventListener('pointerdown', move);
        veil.addEventListener('pointermove', move);
    });
  }

  ({ llamada: llamada, objeto: tresD, sala: tresD, lente: lente, fantasmas: fantasmas, tinta: tinta }[d.k] || function () { reset(); add(app, el('p', '', T.bad)); })();
  window.addEventListener('hashchange', function () { location.reload(); });
})();
