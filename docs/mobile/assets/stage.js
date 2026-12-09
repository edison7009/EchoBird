// Port of the desktop client's cross-screen stage (src/pages/VoiceInput/CrossScreenStage.tsx):
// the phone in the middle sends one dictated sentence to one of four computers per cycle.
// Laid out at a fixed 1000px design width; the page scales the whole stage to fit.
(() => {
  const root = document.querySelector('[data-cross-stage]');
  if (!root) return;
  const WIDTH = 1000;
  const STAGE_HEIGHT = 400;
  const PHONE_TOP = 20;
  const PHONE_BOTTOM = 336;
  const PHONE_HALF = 76;
  const SLOTS = [
    { side: -1, inner: true },
    { side: -1, inner: false },
    { side: 1, inner: true },
    { side: 1, inner: false },
  ];
  const SCREEN_MIDDLE = { laptop: 70, monitor: 92, imac: 95 };
  const SCREEN_HALF = { laptop: 61, monitor: 61, imac: 64 };
  const fit = Math.min(1, Math.max(0.74, WIDTH / 1040));
  const slotAt = (index, kind) => {
    const { side, inner } = SLOTS[index];
    const scale = (inner ? 1 : 0.78) * fit;
    const middle = inner
      ? PHONE_BOTTOM - SCREEN_MIDDLE[kind] * scale
      : PHONE_TOP + SCREEN_HALF[kind] * scale;
    return {
      x: WIDTH / 2 + side * (inner ? 290 : 440) * fit,
      middle,
      y: middle + SCREEN_MIDDLE[kind] * scale,
      scale,
    };
  };
  const cable = (index, kind) => {
    const { x, middle, scale } = slotAt(index, kind);
    const side = SLOTS[index].side;
    const endX = x - side * (98 * scale + 6);
    const fromX = WIDTH / 2 + side * PHONE_HALF;
    const fromY = PHONE_TOP + (SLOTS[index].inner ? 270 : 126);
    const mid = (fromX + endX) / 2;
    return `M ${fromX} ${fromY} C ${mid} ${fromY} ${mid} ${middle} ${endX} ${middle}`;
  };

  const app = (id, name, file) => ({ id, name, icon: `/icons/tools/${file}` });
  const ua = navigator.userAgent;
  const local =
    /Mac OS X|Macintosh/i.test(ua) && !/iPhone|iPad/i.test(ua)
      ? 'macos'
      : /Linux/i.test(ua) && !/Android/i.test(ua)
        ? 'linux'
        : 'windows';
  const [first, second] = ['windows', 'macos', 'linux'].filter((os) => os !== local);
  const t = window.mobileT || ((key) => key);
  const names = [t('d1'), t('d2'), t('d3'), t('d4')];
  const computers = [
    {
      os: local,
      apps: [
        app('claude', 'Claude', 'claudedesktop.svg'),
        app('codex', 'Codex', 'codex.svg'),
        app('cursor', 'Cursor', 'cursor.svg'),
      ],
    },
    {
      os: second,
      apps: [
        app('codex', 'Codex', 'codex.svg'),
        app('cursor', 'Cursor', 'cursor.svg'),
        app('chatgpt', 'ChatGPT', 'chatgptdesktop.svg'),
      ],
    },
    {
      os: first,
      apps: [app('claude', 'Claude', 'claudedesktop.svg'), app('codex', 'Codex', 'codex.svg')],
    },
    {
      os: local,
      apps: [
        app('cursor', 'Cursor', 'cursor.svg'),
        app('kimi', 'Kimi', 'kimidesktop.png'),
        app('claude', 'Claude', 'claudedesktop.svg'),
      ],
    },
  ].map((c, index) => ({
    ...c,
    kind: c.os === 'macos' ? 'imac' : index % 2 ? 'monitor' : 'laptop',
    device: names[index],
  }));
  const MESSAGE = t('message');
  const CYCLE = 9000;
  const APP_TAP = 1500;
  const ARRIVED = 7600;
  const phaseAt = (t) =>
    t < 1000
      ? 'computer'
      : t < 2000
        ? 'app'
        : t < 4400
          ? 'recording'
          : t < 5200
            ? 'text'
            : t < 5700
              ? 'send'
              : 'deliver';
  const BARS = [0.5, 0.9, 0.65, 1, 0.75, 0.55, 0.85];
  const mic =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>';
  const arrow =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg>';
  const mark = (a) => `<img class="cross-app-mark" src="${a.icon}" alt="" />`;

  // Static scene, built once; each tick only updates attributes and text.
  const svgNs = 'http://www.w3.org/2000/svg';
  const wires = document.createElementNS(svgNs, 'svg');
  wires.setAttribute('class', 'cross-stage-wires');
  wires.setAttribute('viewBox', `0 0 ${WIDTH} ${STAGE_HEIGHT}`);
  wires.setAttribute('aria-hidden', 'true');
  const paths = computers.map((c, index) => {
    const p = document.createElementNS(svgNs, 'path');
    p.setAttribute('class', 'free-model-route-path');
    p.setAttribute('d', cable(index, c.kind));
    wires.append(p);
    return p;
  });
  root.append(wires);
  const pcs = computers.map((c, index) => {
    const slot = slotAt(index, c.kind);
    const el = document.createElement('article');
    el.className = 'cross-pc';
    el.dataset.os = c.os;
    el.dataset.kind = c.kind;
    el.style.left = `${slot.x}px`;
    el.style.top = `${slot.y}px`;
    el.style.zIndex = SLOTS[index].inner ? 2 : 1;
    el.style.setProperty('--pc-scale', slot.scale);
    el.innerHTML = `<figure class="cross-pc-device"><div class="cross-pc-screen"><span class="cross-pc-window"><i></i></span><ul class="cross-pc-apps">${c.apps
      .map((a) => `<li class="cross-pc-app" data-app="${a.id}">${mark(a)}</li>`)
      .join(
        ''
      )}</ul></div><span class="cross-pc-base"></span><figcaption>${c.device}</figcaption></figure>`;
    root.append(el);
    return el;
  });
  const phone = document.createElement('div');
  phone.className = 'cross-stage-phone';
  phone.innerHTML = `<span class="cross-stage-phone-island"></span><div class="cross-stage-phone-target"></div><div class="cross-stage-phone-message"></div><div class="cross-stage-phone-bar"><span data-main>${mic}</span><span data-send>${arrow}</span></div>`;
  root.append(phone);
  const message = phone.querySelector('.cross-stage-phone-message');
  const [mainKey, sendKey] = phone.querySelectorAll('.cross-stage-phone-bar span');

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let total = reduced ? ARRIVED : 0;
  let shown = { target: '', phase: '', window: -1 };
  function render() {
    const time = total % CYCLE;
    const phase = phaseAt(time);
    const target = Math.floor(total / CYCLE) % computers.length;
    const apps = computers[target].apps;
    const targetApp = apps[time >= APP_TAP ? Math.min(1, apps.length - 1) : 0];
    const arrived = time >= ARRIVED;
    paths.forEach((p, index) => (p.dataset.live = String(index === target)));
    pcs.forEach((el, index) => {
      const selected = index === target;
      el.toggleAttribute('data-selected', selected);
      el.toggleAttribute('data-received', selected && arrived);
      const focused = selected ? targetApp.id : computers[index].apps[0].id;
      for (const li of el.querySelectorAll('.cross-pc-app'))
        li.toggleAttribute('data-focused', li.dataset.app === focused);
    });
    const windowState = arrived ? target : -1;
    if (windowState !== shown.window) {
      pcs.forEach((el, index) => {
        el.querySelector('.cross-pc-window').innerHTML =
          index === windowState ? `<p>${MESSAGE}</p>` : '<i></i>';
      });
      shown.window = windowState;
    }
    const key = `${target}:${targetApp.id}`;
    if (key !== shown.target) {
      // A new element restarts the rise animation, as the client's keyed remount does.
      const card = document.createElement('div');
      card.className = 'cross-stage-phone-target';
      if (!shown.target) card.dataset.opening = '';
      card.innerHTML = `${mark(targetApp)}<span><strong>${targetApp.name}</strong><small>${computers[target].device}</small></span>`;
      phone.querySelector('.cross-stage-phone-target').replaceWith(card);
      shown.target = key;
    }
    phone.dataset.phase = phase;
    if (phase !== shown.phase) {
      message.innerHTML =
        phase === 'computer' || phase === 'app'
          ? ''
          : phase === 'recording'
            ? `<span class="cross-stage-phone-bars">${BARS.map(() => '<i></i>').join('')}</span>`
            : shown.phase === 'text' || shown.phase === 'send'
              ? message.innerHTML
              : `<p>${MESSAGE}</p>`;
      shown.phase = phase;
    }
    if (phase === 'recording')
      message.querySelectorAll('i').forEach((bar, index) => {
        bar.style.height = `${Math.round(6 + BARS[index] * 22 * (0.55 + 0.45 * Math.abs(Math.sin(time / 160 + index))))}px`;
      });
    mainKey.dataset.pressed = String(phase === 'recording');
    sendKey.dataset.ready = String(phase === 'text' || phase === 'send');
    sendKey.dataset.pressed = String(phase === 'send');
    const glow = wires.querySelector('.free-model-route-glow');
    if (phase === 'deliver' && !glow) {
      const g = document.createElementNS(svgNs, 'path');
      g.setAttribute('class', 'free-model-route-glow');
      g.setAttribute('pathLength', '1');
      g.style.setProperty('--free-model-route-glow-span', '0.2');
      g.setAttribute('d', cable(target, computers[target].kind));
      wires.append(g);
    } else if (phase !== 'deliver' && glow) glow.remove();
  }
  render();
  if (!reduced)
    setInterval(() => {
      if (document.hidden) return;
      total = (total + 100) % (CYCLE * 4);
      render();
    }, 100);

  // Scale the 1000px scene to the space it has.
  const frame = root.parentElement;
  const fitStage = () => {
    const s = Math.min(1, frame.clientWidth / WIDTH);
    root.style.transform = `scale(${s})`;
    frame.style.height = `${STAGE_HEIGHT * s + 30}px`;
  };
  fitStage();
  new ResizeObserver(fitStage).observe(frame);
})();
