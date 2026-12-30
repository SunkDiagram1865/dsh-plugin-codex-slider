// One view shared by the Harness slot and the offline preview. No remote assets.
(() => {
  'use strict';
  const ID = 'dsh-plugin-codex-slider';
  // Pull the two circles together first. The fill is a one-second hold indicator.
  // A fresh Persistent lock shows the usage note for two seconds, then settles
  // back to the model line (measured from the reference recording).
  const PULL = 300, HOLD = 1000, PIN_NOTE = 2000;
  const clamp = x => Math.max(0, Math.min(1, x));
  const labels = new Map(Object.entries({
    none: 'Off', off: 'Off', minimal: 'Minimal', low: 'Light', light: 'Light',
    medium: 'Medium', normal: 'Medium', high: 'High', xhigh: 'Extra High', 'extra-high': 'Extra High',
    extra_high: 'Extra High', max: 'Max', ultra: 'Ultra', on: 'On'
  }));

  function levels(provider, model) {
    const reasoning = model?.reasoning;
    const official = ['deepseek-account', 'deepseek-official'].includes(provider);
    // Keep catalog order and opaque ids. Follow the built-in selector's Off rule.
    return (reasoning?.efforts || [])
      .filter(e => !official || e.id !== 'off' || reasoning.defaultEffort === 'off')
      .map(e => ({ id: e.id, label: labels.get(e.id.toLowerCase()) || e.name || e.id }));
  }

  const css = `
    :host{display:inline-flex;max-width:100%;min-width:0;vertical-align:middle;--font:Inter,"Segoe UI","Microsoft YaHei UI","PingFang SC",sans-serif}
    *{box-sizing:border-box}
    [hidden]{display:none!important}
    button,input{font:inherit;color:inherit;border:0;background:none;margin:0;padding:0;letter-spacing:normal}
    button{cursor:default;display:inline-flex;align-items:center;justify-content:center;flex:none;outline:none}
    button:disabled{opacity:.52}
    input{cursor:default}
    button:focus-visible,[role=slider]:focus-visible,input:focus-visible{outline:2px solid #69b4ff;outline-offset:1px}
    .card:not(.keyboard) :focus-visible{outline:none}
    svg{width:16px;height:16px;flex:none;fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6}
    .bolt[aria-pressed=true] svg,.chip svg{fill:currentColor}
    .chip,.card{font:500 12px/1.3 var(--font);text-align:left;user-select:none;color:#f5f5f6;-webkit-app-region:no-drag;cursor:default}
    .chip{height:28px;max-width:100%;min-width:0;gap:4px;padding:0 10px;border-radius:40px;background:transparent;transition:background .16s}
    .chip:hover,.chip[aria-expanded=true]{background:#ffffff15}
    .chip svg{width:13px;height:13px}
    .chip-name,.cut{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
    .chip-name{max-width:154px;font-weight:550}
    .chip-level{flex:none;max-width:94px;color:#a1a1a4;font-weight:550}
    .chip[data-mode=ultra] .chip-level{color:#a25aff}
    .chip[data-mode=pinned] .chip-level{color:#c19bff}
    .card{position:fixed;inset:auto;margin:0;overflow:auto;scrollbar-width:thin;scrollbar-color:#555 transparent;z-index:2147483640;
      border:1px solid #ffffff0b;width:min(254px,calc(100vw - 16px));max-height:calc(100dvh - 16px);
      padding:0;background:linear-gradient(180deg,#282a2d,#2b2d2f);border-radius:16px;
      box-shadow:0 9px 22px -8px #0004,0 2px 6px -4px #0003;outline:none}
    .card::backdrop{background:none;pointer-events:none}
    .card[data-page=models]{width:min(292px,calc(100vw - 16px))}
    .card[data-mode=ultra]{--accent:#9b51ff;--title:#9f57ff}
    .card[data-mode=pinned],.card[data-mode=merged],.card[data-mode=hold]{--accent:#bd90ff;--title:#bd90ff}
    .main{position:relative;display:flex;flex-direction:column;align-items:center;padding:9px 11px;overflow:clip}
    .corner{width:28px;height:28px;color:#9a9c9f;position:absolute;top:5px;border-radius:9px}
    .corner:hover,.back:hover,.heading:hover:not(:disabled),.row:hover,.retry:hover{background:#ffffff13;color:white}
    .bolt{left:2px}
    /* Lightning: blue whenever it is on; hover only tints the button background. */
    .bolt:hover{color:#9a9c9f}
    .bolt[aria-pressed=true],.bolt[aria-pressed=true]:hover{color:#6ea8ff}
    .reset{right:5px}
    .heading{display:flex;flex-direction:column;min-width:96px;max-width:calc(100% - 52px);border-radius:6px;transition:background .13s}
    .heading:disabled{opacity:1}
    .level{font-size:14px;line-height:20px;font-weight:600;max-width:100%;color:var(--title,#8dcbff);transition:color .14s}
    .model,.hint,.note{height:18px;line-height:18px;max-width:calc(100% - 28px);color:#b5b6b9;font-weight:500}
    .model{display:flex;align-items:center;max-width:100%;padding:0 5px;gap:1px}
    .model svg{width:11px;height:11px;color:#98999b}
    .note{color:#a3a3a6;font-weight:600;opacity:0;height:0;overflow:hidden;transition:height .22s cubic-bezier(.22,.8,.26,1),opacity .13s}
    .note.visible{height:24px;opacity:1;line-height:28px;transition-delay:0s,.065s}
    .card[data-mode=pinned] .note.visible{height:18px;line-height:20px}
    .hint{color:#b9b9bd;max-width:100%}
    [data-mode=hold] .level{background:linear-gradient(90deg,#c59bff 0 50%,#a1a1a5 50% 100%) 100% 0/200% 100%;background-clip:text;color:transparent;animation:charge ${HOLD}ms linear forwards}
    @keyframes charge{to{background-position:0 0}}
    .bar{position:relative;width:100%;margin-top:10px;height:28px;isolation:isolate;touch-action:none}
    .rail{position:absolute;inset:2px 36px 2px 0;background:#414345;border-radius:20px;overflow:hidden;box-shadow:inset 0 0 0 1px #ffffff08;transition:right .23s}
    .paint{position:absolute;inset:0;background:var(--fill,#0088ff);clip-path:inset(0 calc(100% - var(--x)) 0 0)}
    .paint:before,.paint:after{content:"";position:absolute;inset:0;opacity:0;transition:opacity .1s ease-out;background-size:260% 100%;animation:4.6s ease-in-out infinite alternate;animation-play-state:paused}
    .veil{position:absolute;inset:0;z-index:1;background:var(--fill,#0088ff);pointer-events:none;transform-origin:left center;transition:transform .32s cubic-bezier(.3,.65,.35,1)}
    .cosmic .veil{transform:scaleX(0)}
    .paint:before{animation-name:flowDark;background-image:linear-gradient(100deg,#8da7fc 0%,#a6adfd 6%,#b2a9ff 11.9%,#9a7bfe 17.9%,#8e50f8 23.8%,#7a43e7 29.6%,#7c45ea 33.8%,#7a43e7 38.5%,#8f6ef9 44%,#a97ffe 50%,#7d5cf4 56%,#1d48d5 61.5%,#3d4bde 67.5%,#6b5cf5 73.5%,#9e7efd 79.4%,#b283fe 85.4%,#9967ff 91.1%,#8e58fc 96.2%,#8a4ef2 100%)}
    .paint:after{animation-name:flowDark;animation-duration:5.2s;background-image:linear-gradient(100deg,#73549c 0%,#70529a 4%,#6c4e96 6%,#644595 11.9%,#532f8b 17.9%,#49267d 23.8%,#462870 29.6%,#472971 33.8%,#4b2b79 38.5%,#5d3d8e 44%,#6f4fa2 50%,#5d3d8e 56%,#40216b 61.5%,#381a62 67.5%,#4e307e 73.5%,#704ca8 79.4%,#825fb5 85.4%,#65478f 91.1%,#33155d 96.2%,#3a1c66 100%)}
    .cosmic .paint:before,.joined .paint:after{opacity:1;animation-play-state:running}
    .joined .paint:after{transition-duration:.22s}
    @keyframes flow{to{background-position:100% 50%}}
    @keyframes flowDark{from{background-position:100% 50%}to{background-position:0% 50%}}
    .ticks,.sky,.burst{position:absolute;inset:0;pointer-events:none}
    .ticks{right:0;transition:opacity .18s}
    .ticks i{position:absolute;top:50%;width:4px;height:4px;background:#ffffff45;border-radius:50%;transform:translate(-50%,-50%);transition:width .14s,height .14s,opacity .22s}
    .ticks i.near{width:8px;height:8px}
    .sky{z-index:1;opacity:0;transition:opacity .25s}
    .cosmic .sky,.spark .sky{opacity:.96}
    .joined .sky{opacity:.58}
    .joined .sky i{animation:none}
    .sky i,.burst i{position:absolute;border-radius:50%;background:white;pointer-events:none}
    .sky i{width:var(--size);height:var(--size);animation:drift var(--time) linear infinite;animation-delay:var(--delay);animation-play-state:paused}
    .spark .sky i,.cosmic .sky i{animation-play-state:running}
    .spark .sky i{animation-duration:calc(var(--time)*.28)}
    /* Every star drifts in one direction only: from right to left, fading in at
       the right end and out at the left end. No star ever travels rightwards. */
    @keyframes drift{
      0%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(.5)}
      22%{opacity:.9;transform:translate(calc(.45 * var(--dx)),calc(.45 * var(--dy))) scale(1.08)}
      55%{opacity:.98;transform:translate(0,0) scale(1.2)}
      80%{opacity:.55;transform:translate(calc(-.55 * var(--dx)),calc(-.55 * var(--dy))) scale(.85)}
      100%{opacity:0;transform:translate(calc(-1 * var(--dx)),calc(-1 * var(--dy))) scale(.55)}}
    .burst{left:var(--x);top:14px;right:auto;bottom:auto}
    .burst i{background:#b08aff;box-shadow:0 0 4px #a966ff99}
    .slide{position:absolute;inset:-4px 36px -4px 0;cursor:default;border-radius:20px;touch-action:none;outline:none}
    .knob,.inf{position:absolute;border-radius:50%;background:#fff;color:#4b4c50;width:28px;height:28px;top:0}
    .knob{left:var(--x);transform:translateX(-50%) scale(var(--zoom,1));pointer-events:none}
    .inf{right:0;touch-action:none;transition:color .22s,transform .16s}
    .inf svg{width:17px}
    .bar:not(.drag):not(.linked) .inf:hover{transform:scale(1.04)}
    .bridge{position:absolute;inset:0;pointer-events:none;width:100%;height:28px;fill:#fff;stroke:none}
    .bar[aria-disabled=true]:not(.saving){opacity:.65}
    .cosmic .ticks,.spark .ticks i.past,.linked .ticks{opacity:0}
    .linked .rail{right:0}
    .linked .paint{clip-path:none}
    .inf svg .ink{stroke:#54258c;stroke-dasharray:1;stroke-dashoffset:1;opacity:0}
    [data-mode=hold] .inf{color:#d0d0d4}
    [data-mode=hold] .inf svg .ink{opacity:1;animation:ink ${HOLD}ms linear forwards}
    @keyframes ink{to{stroke-dashoffset:0}}
    .joined .inf{color:#54258c}
    .bubble{position:fixed;inset:auto;max-width:calc(100vw - 12px);margin:0;padding:6px 12px;background:#252629;color:#f5f5f6;
      font:500 12px/1.4 var(--font);text-align:center;white-space:pre-line;border:1px solid #ffffff10;border-radius:15px;box-shadow:0 3px 10px #0003;pointer-events:none;z-index:2147483641}
    .bubble::backdrop{pointer-events:none}
    .bubble .kbd{display:inline-block;margin-left:8px;padding:1px 7px 2px;border-radius:9px;background:#414347;font-weight:500}
    .bubble:popover-open,.card:popover-open{animation:appear .14s ease-out}
    @keyframes appear{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:none}}
    @media(forced-colors:active){[data-mode=hold] .level{color:CanvasText}}
    .empty,.msg{font-size:12px;line-height:18px;color:#b4b4b7;padding:8px 3px 2px;overflow-wrap:anywhere}
    .msg{padding:0 12px 10px;color:#ffc5b9}
    .retry{border-radius:5px;margin-left:5px;color:#9bceff;padding:2px 5px}
    .picker{padding:9px}
    .head{display:flex;gap:7px;align-items:center}
    .back{border-radius:8px;width:26px;height:28px}
    .head input{width:100%;height:30px;background:#ffffff0d;padding:0 9px;border-radius:8px;min-width:0;user-select:text}
    .list{max-height:min(298px,51dvh);overflow-y:auto;scrollbar-width:thin;scrollbar-color:#666 transparent;margin-top:6px}
    .group{padding:8px 7px 4px;color:#aaa;font-weight:600;font-size:11px}
    .row{width:100%;border-radius:8px;justify-content:space-between;height:31px;gap:7px;padding:0 8px}
    .row small{flex:none;color:#aaa;font-size:11px}
    /* Light theme. The host sets data-theme="light" from the Harness theme
       service (theme/change); surfaces and text follow the --dsw-alias-* tokens
       with sensible fallbacks for the offline preview. Dark stays as designed. */
    :host([data-theme=light]){
      --lt-card-1:var(--dsw-alias-bg-layer-1,#ffffff);
      --lt-card-2:var(--dsw-alias-bg-layer-2,#f5f6f8);
      --lt-fg:var(--dsw-alias-label-primary,#0f1115);
      --lt-fg2:var(--dsw-alias-label-secondary,#61666b);
      --lt-line:var(--dsw-alias-border-l1,#00000012);
      --lt-hover:#0f11150f;
      --lt-rail:#e7e9ee;
      --lt-tick:#0f11153d;
      --lt-blue:#1c6fe8;
      --lt-violet:#7c3aed;
      --lt-muted:#747a85;
    }
    :host([data-theme=light]) .chip,:host([data-theme=light]) .card{color:var(--lt-fg)}
    :host([data-theme=light]) .chip:hover,:host([data-theme=light]) .chip[aria-expanded=true]{background:var(--lt-hover)}
    :host([data-theme=light]) .chip-level{color:var(--lt-fg2)}
    :host([data-theme=light]) .chip[data-mode=ultra] .chip-level{color:var(--lt-violet)}
    :host([data-theme=light]) .chip[data-mode=pinned] .chip-level{color:#6d3fd1}
    :host([data-theme=light]) .card{border-color:var(--lt-line);background:linear-gradient(180deg,var(--lt-card-1),var(--lt-card-2));box-shadow:0 12px 28px -12px #0f11153d,0 2px 8px -4px #0f111526;scrollbar-color:#b9bec8 transparent}
    :host([data-theme=light]) .card[data-mode=ultra]{--accent:#7c3aed;--title:#7c3aed}
    :host([data-theme=light]) .card[data-mode=pinned],:host([data-theme=light]) .card[data-mode=merged],:host([data-theme=light]) .card[data-mode=hold]{--accent:#7c3aed;--title:#6d3fd1}
    :host([data-theme=light]) .corner{color:#5c626d}
    :host([data-theme=light]) .corner:hover,:host([data-theme=light]) .back:hover,:host([data-theme=light]) .heading:hover:not(:disabled),:host([data-theme=light]) .row:hover,:host([data-theme=light]) .retry:hover{background:var(--lt-hover);color:var(--lt-fg)}
    :host([data-theme=light]) .bolt:hover{color:#5c626d}
    :host([data-theme=light]) .bolt[aria-pressed=true],:host([data-theme=light]) .bolt[aria-pressed=true]:hover{color:#2f7df6}
    :host([data-theme=light]) .level{color:var(--title,var(--lt-blue))}
    :host([data-theme=light]) .model{color:var(--lt-fg2)}
    :host([data-theme=light]) .model svg{color:#8a909a}
    :host([data-theme=light]) .note{color:#6d737d}
    :host([data-theme=light]) .hint{color:var(--lt-fg2)}
    :host([data-theme=light]) [data-mode=hold] .level{background:linear-gradient(90deg,#7c3aed 0 50%,#bfc4cd 50% 100%) 100% 0/200% 100%;background-clip:text;color:transparent}
    :host([data-theme=light]) .rail{background:var(--lt-rail);box-shadow:inset 0 0 0 1px #0f11150a}
    :host([data-theme=light]) .ticks i{background:var(--lt-tick)}
    :host([data-theme=light]) .knob,:host([data-theme=light]) .inf{box-shadow:0 1px 3px #0f111533,inset 0 0 0 1px #0f111512}
    :host([data-theme=light]) .bubble{background:var(--dsw-alias-bg-layer-1,#ffffff);color:var(--lt-fg);border-color:var(--dsw-alias-border-l2,#0000001a);box-shadow:0 8px 22px -8px #0f111540}
    :host([data-theme=light]) .bubble .kbd{background:#0f111510}
    :host([data-theme=light]) .empty,:host([data-theme=light]) .msg{color:var(--lt-muted)}
    :host([data-theme=light]) .msg{color:#c62828}
    :host([data-theme=light]) .retry{color:var(--lt-blue)}
    :host([data-theme=light]) .head input{background:#0f11150a}
    :host([data-theme=light]) .list{scrollbar-color:#b9bec8 transparent}
    :host([data-theme=light]) .group,:host([data-theme=light]) .row small{color:var(--lt-muted)}
    @media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}.sky i{opacity:.64}[data-mode=hold] .level{background:none;color:#bd90ff}[data-mode=hold] .inf{color:#54258c}:host([data-theme=light]) [data-mode=hold] .level{color:#7c3aed}}
  `;

  const paths = {
    bolt: 'M13.9 2 4 13h7l-1 9 10-12h-7z',
    reset: 'M3 5v5h5 M3.7 9a9 9 0 1 1 .1 6',
    inf: 'M12 12C9 8.2 7.5 7.8 6 7.8a4.2 4.2 0 0 0 0 8.4c1.5 0 3-.4 6-4.2s4.5-4.2 6-4.2a4.2 4.2 0 0 1 0 8.4c-1.5 0-3-.4-6-4.2Z',
    next: 'm9 5 7 7-7 7', back: 'm15 5-7 7 7 7'
  };
  const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
  // The ∞ button keeps a gray glyph and draws a second purple stroke over it
  // while the hold charge is running (stroke-dashoffset 1 -> 0 over HOLD ms).
  const infIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths.inf}"/><path class="ink" pathLength="1" d="${paths.inf}"/></svg>`;
  // Only static markup goes through innerHTML. Catalog and error strings use textContent.
  const template = `<style>${css}</style>
    <button type="button" class="chip" aria-haspopup="dialog" aria-expanded="false">
      ${icon('bolt')}<span class="chip-name cut"></span><span class="chip-level cut"></span>
    </button>
    <div class="card" role="dialog" aria-label="Model and reasoning effort" popover="manual" hidden>
      <div class="main">
        <button class="corner bolt" type="button" aria-label="Lightning effect">${icon('bolt')}</button>
        <button class="corner reset" type="button" aria-label="Reset">${icon('reset')}</button>
        <button class="heading" type="button" aria-label="Switch model">
          <span class="level cut" aria-live="polite"></span>
          <span class="model"><span class="cut"></span>${icon('next')}</span>
          <span class="hint" hidden>Keep holding to enable</span>
        </button>
        <div class="note" aria-hidden="true">Uses quota faster</div>
        <div class="bar">
          <div class="rail"><div class="paint"><i class="veil"></i><div class="sky"></div></div><div class="ticks"></div></div>
          <div class="slide" role="slider" aria-label="Reasoning effort" aria-valuemin="0" tabindex="0"></div>
          <div class="burst" aria-hidden="true"></div>
          <svg class="bridge" aria-hidden="true"><path/></svg>
          <div class="knob"></div>
          <button class="inf" type="button" aria-label="Hold to lock the highest level">${infIcon}</button>
        </div>
        <div class="empty" hidden></div>
      </div>
      <div class="picker" hidden>
        <div class="head"><button class="back" type="button" aria-label="Back">${icon('back')}</button><input placeholder="Search models or providers" aria-label="Search models or providers" type="search"></div>
        <div class="list"></div>
      </div>
      <div class="msg" role="status" hidden><span></span><button class="retry" type="button">Retry</button></div>
    </div>
    <div class="bubble" role="tooltip" popover="manual" hidden></div>`;

  function mount(container, sessionId, directory, initialLock = false, themeSource = null) {
    const doc = container.ownerDocument, win = doc.defaultView;
    const root = container.shadowRoot || container.attachShadow({mode:'open'});
    root.innerHTML = template;
    // data-theme mirrors the host color scheme ("light" or "dark") on the shadow
    // host so the :host([data-theme=light]) palette can take over.
    const applyTheme = () => {
      const mode = themeSource && themeSource.get() === 'light' ? 'light' : 'dark';
      if (container.getAttribute('data-theme') !== mode) container.setAttribute('data-theme', mode);
    };
    applyTheme();
    const unsubscribeTheme = themeSource && typeof themeSource.subscribe === 'function' ? themeSource.subscribe(applyTheme) : null;
    const $ = s => root.querySelector(s);
    const card = $('.card'), chip = $('.chip'), bar = $('.bar'), slide = $('.slide');
    const inf = $('.inf'), input = $('input'), list = $('.list');
    const key = ID + ':' + sessionId;
    let fast = false, pinned = false, pinNote = false, locked = initialLock, saving = false;
    let snapshot, current, model, options = [], index = -1, caption;
    let open = false, picking = false, alive = true, error = '', pendingChoice = null;
    let gesture = null, phase = '', transient = '', pullTimer, holdTimer, tipTimer, noteTimer, frame;
    const reduced = win.matchMedia('(prefers-reduced-motion: reduce)');
    const bubble = $('.bubble'), bridge = $('.bridge path'), knob = $('.knob');
    const burst = $('.burst');
    let bubbleTimer, hoverDot, hoverKnob=false, motion, motionTime, x, goal, velocity=0, zoom=1, zoomSpeed=0;
    let width=230, lastMode='', lastBurst=-Infinity;
    let orbitStars=[], orbitPhase=0, orbitOn=false, orbitFrame=0, orbitLast=0;
    const abort = new win.AbortController();
    const listen = (target, type, fn, capture = false) =>
      target.addEventListener(type, fn, {signal:abort.signal, capture});
    const busy = () => locked || saving || !!snapshot.pending || snapshot.status === 'selecting';
    const editable = () => !busy() && options.length > 1;
    const pos = (n, count) => count < 2 ? .5 : clamp(n / (count - 1));
    const coordinate = t => 13 + Math.max(1,width-62)*t;
    const remember = () => {
      try { win.localStorage.setItem(key, JSON.stringify({fast, pinned})); } catch {}
    };
    try {
      const pref = JSON.parse(win.localStorage.getItem(key));
      fast = pref?.fast === true;
      pinned = pref?.pinned === true;
    } catch {}

    function node(tag, parent, cls, text) {
      const item = doc.createElement(tag);
      item.className = cls;
      if (text != null) item.textContent = text;
      parent.appendChild(item);
      return item;
    }
    const sky = $('.sky');
    for (let i=0; i<28; i++) {
      const dot = node('i', sky, '');
      const random = (a,b) => a + Math.random()*(b-a);
      const lp = (i+Math.random())*100/28, tp = random(12,84);
      dot.style.cssText = `left:${lp}%;top:${tp}%;--size:${random(1.5,3.4)}px;--time:${random(1.2,2.6)}s;--delay:-${random(0,7)}s;--dx:${random(12,26)}px;--dy:${random(-2,2)}px`;
      // Flat elliptical orbit used in Persistent mode (see orbitTick).
      orbitStars.push({el:dot, lp, tp, a0:random(0,Math.PI*2), rx:random(16,88), ry:random(5.5,10), tw:random(0,Math.PI*2), tw2:random(0,Math.PI*2)});
    }

    // Persistent mode: every star travels along a flat ellipse around the centre
    // of the track, clockwise (angle increases in screen coordinates).
    // Lightning triples the angular speed. Outside Persistent the CSS drift runs.
    function orbitTick(now) {
      orbitFrame = 0;
      if (!open || !orbitOn || !alive) return;
      const dt = Math.min(.05, Math.max(0, (now - orbitLast) / 1000));
      orbitLast = now;
      if (!reduced.matches) orbitPhase += (fast ? 6 : 1) * (Math.PI * 2 / 16) * dt;
      const W = sky.offsetWidth, H = sky.offsetHeight, cx = W / 2, cy = H / 2;
      for (const s of orbitStars) {
        const rx = Math.min(s.rx, Math.max(6, cx - 9)), ry = Math.min(s.ry, Math.max(3, cy - 2));
        const a = s.a0 + orbitPhase;
        const bx = s.lp / 100 * W, by = s.tp / 100 * H;
        const px = cx + rx * Math.cos(a), py = cy + ry * Math.sin(a);
        const tw = .5 + .5 * Math.sin(a * 2 + s.tw);
        s.el.style.transform = `translate(${(px - bx).toFixed(2)}px,${(py - by).toFixed(2)}px) scale(${(.85 + .3 * tw).toFixed(3)})`;
        s.el.style.opacity = (.4 + .55 * (.5 + .5 * Math.sin(a * 3 + s.tw2))).toFixed(3);
      }
      orbitFrame = win.requestAnimationFrame(orbitTick);
    }
    function setOrbit(on) {
      on = !!on && !reduced.matches;
      if (on === orbitOn) return;
      orbitOn = on;
      if (on) {
        orbitLast = win.performance.now();
        if (!orbitFrame) orbitFrame = win.requestAnimationFrame(orbitTick);
      } else {
        if (orbitFrame) { win.cancelAnimationFrame(orbitFrame); orbitFrame = 0; }
        for (const s of orbitStars) { s.el.style.transform = ''; s.el.style.opacity = ''; }
      }
    }

    function bloom() {
      if (reduced.matches || win.performance.now()-lastBurst < 450) return;
      lastBurst = win.performance.now();
      for (let i=0; i<19; i++) {
        const particle=node('i',burst,'');
        const angle=(i+Math.random()*.65)*2*Math.PI/19;
        const size=2.2+Math.random()*2.6;
        particle.style.width=particle.style.height=size+'px';
        const at = r => `translate(-50%,-50%) translate(${Math.cos(angle)*r}px,${Math.sin(angle)*r}px)`;
        const end=23+Math.random()*9;
        const anim=particle.animate([
          {transform:at(11),opacity:0},
          {transform:at(17),opacity:.78,offset:.29},
          {transform:at(end)+' scale(.25)',opacity:0}
        ],{duration:390+Math.random()*170,delay:35+Math.random()*60,easing:'ease-out',fill:'both'});
        anim.onfinish=()=>particle.remove();
      }
    }

    // Join the two facing circular arcs along their tangents. The neck widens
    // as the centers approach, then disappears inside the merged circle.
    function drawKnob() {
      bar.style.setProperty('--x',x+'px');
      knob.style.setProperty('--zoom',zoom);
      const end=width-14, d=end-x;
      if (d>=35 || d<4 || knob.hidden || (!phase && d>34)) { bridge.removeAttribute('d'); return; }
      const r=14*zoom, t=clamp((35-d)/17);
      const angle=.64+.65*Math.sqrt(t);
      const c=Math.cos(angle), h=Math.sin(angle);
      const a=x+c*r, b=end-c*14;
      const k=Math.max(0,b-a)*.43;
      // Coordinates are in the bar's unscaled CSS pixel system.
      bridge.setAttribute('d',`M${x},14 L${a},${14-h*r}
        C${a+h*k},${14-h*r+c*k} ${b-h*k},${14-h*14+c*k} ${b},${14-h*14}
        L${end},14 L${b},${14+h*14}
        C${b-h*k},${14+h*14-c*k} ${a+h*k},${14+h*r-c*k} ${a},${14+h*r} Z`);
    }
    function animate(now) {
      motion=0;
      if (!open || picking || bar.hidden) return;
      const dt=Math.max(.001,Math.min(.14,(now-motionTime)/1000));
      motionTime=now;
      const pressed=gesture && !gesture.unlock && phase!=='merged';
      const hovered=hoverKnob && !gesture && phase!=='merged' && editable();
      const active=pressed || hovered;
      const size=active ? 8/7 : 1;
      const rate=phase==='pull' ? 12 : active ? 29 : 25;
      // Small integration steps keep the release spring stable on slower frames.
      const count=Math.ceil(dt*240), step=dt/count;
      for(let i=0; i<count; i++){
        velocity+=((goal-x)*rate*rate-velocity*rate*(active?1.94:1.51))*step;
        x=Math.min(width-14,Math.max(13,x+velocity*step));
        zoomSpeed+=((size-zoom)*1156-zoomSpeed*47)*step;
        zoom+=zoomSpeed*step;
      }
      if (reduced.matches || (Math.abs(goal-x)<.035 && Math.abs(velocity)<.4 && Math.abs(zoom-size)<.001 && Math.abs(zoomSpeed)<.03)) {
        x=goal; zoom=size; velocity=zoomSpeed=0;
      } else motion=win.requestAnimationFrame(animate);
      drawKnob();
    }
    function positionKnob(progress,merged) {
      width=bar.offsetWidth;
      goal=merged ? width-14 : phase ? width-34 : coordinate(progress);
      if (x===undefined || reduced.matches) {
        x=goal; zoom=1; velocity=zoomSpeed=0;
        drawKnob();
      } else if (!motion) {
        motionTime=win.performance.now();
        motion=win.requestAnimationFrame(animate);
      }
    }
    function setKnobHover(next) {
      next=!!next && !reduced.matches;
      if (hoverKnob===next) return;
      hoverKnob=next;
      if (!open || picking || bar.hidden) return;
      if (!motion) {
        motionTime=win.performance.now();
        motion=win.requestAnimationFrame(animate);
      }
    }
    function hideBubble() {
      clearTimeout(bubbleTimer);
      if (bubble.hidePopover && bubble.matches(':popover-open')) bubble.hidePopover();
      bubble.hidden=true;
    }
    function setPinned(value) {
      pinned = value;
      clearTimeout(noteTimer);
      pinNote = value;
      if (value) noteTimer = setTimeout(() => { pinNote = false; if (alive) render(); }, PIN_NOTE);
    }
    function tooltip(el,content) {
      el.onpointerenter=e=>{
        if (gesture || e.pointerType==='touch' || (el===chip && open)) return;
        hideBubble();
        bubbleTimer=setTimeout(()=>{
          if (gesture || !alive || !el.matches(':hover') || !el.getClientRects().length) return;
          const c=content();
          bubble.replaceChildren();
          if (typeof c==='string') bubble.textContent=c;
          else {
            bubble.append(c.label);
            const k=doc.createElement('kbd');
            k.className='kbd';
            k.textContent=c.keys;
            bubble.append(k);
          }
          bubble.hidden=false;
          bubble.showPopover?.();
          const r=el.getBoundingClientRect();
          bubble.style.left=Math.max(6,Math.min(win.innerWidth-bubble.offsetWidth-6,r.left+(r.width-bubble.offsetWidth)/2))+'px';
          bubble.style.top=(r.top>=bubble.offsetHeight+10?r.top-bubble.offsetHeight-5:r.bottom+5)+'px';
        },350);
      };
      el.onpointerleave=hideBubble;
      el.addEventListener('pointerdown',hideBubble);
    }
    tooltip(chip,()=>({label:'Select effort',keys:'Ctrl+Shift+M'}));
    tooltip($('.bolt'),()=> '1.5x speed\nMore usage');
    tooltip(inf,()=> pinned ? 'Unlock highest level' : 'Persistent');
    function place() {
      if (!open) return;
      const box = chip.getBoundingClientRect(), w = card.offsetWidth, h = card.offsetHeight;
      const fit = (v, max) => Math.max(8, Math.min(max - 8, v));
      const y = box.top >= h+16 || box.top > win.innerHeight-box.bottom
        ? box.top-8-h : box.bottom+8;
      card.style.left = Math.round(fit(box.right-w, win.innerWidth-w))+'px';
      card.style.top = Math.round(fit(y, win.innerHeight-h))+'px';
      if (!picking && !bar.hidden && bar.offsetWidth!==width) {
        x=undefined;
        render();
      }
    }
    const resize = new win.ResizeObserver(place);
    resize.observe(card);
    resize.observe(chip);

    function renderList() {
      const q = input.value.trim().toLowerCase();
      list.replaceChildren();
      for (const group of snapshot.groups) {
        const rows = group.models.filter(m => [group.name,group.id,m.name,m.id].join(' ').toLowerCase().includes(q));
        if (!rows.length) continue;
        node('div', list, 'group cut', group.name || group.id);
        for (const m of rows) {
          const selected = current?.provider === group.id && current.model === m.id;
          const row = node('button', list, 'row');
          row.type = 'button';
          row.disabled = busy();
          row.title = m.name || m.id;
          row.setAttribute('aria-current', String(selected));
          node('span', row, 'cut', row.title);
          const n = levels(group.id, m).length;
          node('small', row, '', selected ? '✓' : n ? n+' '+(n===1?'level':'levels') : 'No levels');
          row.onclick = () => {
            if (selected) return page(false);
            const choices = levels(group.id, m);
            const keep = pinned && choices.length > 1;
            save(group.id, m, keep ? choices.at(-1).id : m.reasoning?.defaultEffort, keep, true);
          };
        }
      }
      if (!list.children.length) node('div', list, 'empty', snapshot.status==='loading' ? 'Loading…' : q ? 'No matching models' : 'No models available');
      for (const f of snapshot.failures || []) node('div',list,'empty',(f.name||f.id)+' failed to load · '+f.message);
    }

    function render() {
      const active = options[index]?.label || (model?.reasoning ? current?.reasoningEffort || 'Default' : snapshot.retainedEffort || '');
      const previewIndex = gesture?.index ?? pendingChoice?.index ?? index;
      const preview = options[previewIndex]?.label || active;
      const holding = phase==='hold', merged=phase==='merged';
      const isPinned = pendingChoice?.pin ?? (pinned && (!gesture || gesture.unlock));
      const ultra = preview === 'Ultra';
      const mode = holding ? 'hold' : merged ? 'merged' : isPinned ? 'pinned' : ultra ? 'ultra' : 'plain';
      const title = holding || merged || isPinned ? 'Persistent' : preview || 'Reasoning effort';
      chip.dataset.mode = pinned ? 'pinned' : active === 'Ultra' ? 'ultra' : 'plain';
      const chipLabel=pinned ? 'Persistent' : active;
      const level=$('.chip-level');
      if (level.textContent!==chipLabel && open && !reduced.matches) {
        level.animate([{opacity:.3,filter:'blur(3px)'},{opacity:1,filter:'blur(0)'}],{duration:170});
      }
      if ($('.chip-name').textContent!==caption) $('.chip-name').textContent=caption;
      if (level.textContent!==chipLabel) level.textContent=chipLabel;
      $('.chip-level').hidden = !active && !pinned;
      $('.chip svg').toggleAttribute('hidden', !fast);
      chip.setAttribute('aria-expanded', String(open));
      if (!open) { hoverKnob=false; setOrbit(false); return; }
      card.dataset.mode = mode;
      card.dataset.page = picking ? 'models' : 'effort';
      $('.main').hidden = picking;
      $('.picker').hidden = !picking;
      $('.model span').textContent = caption;
      const showNote=!holding && !merged && (isPinned ? pinNote : ultra);
      $('.model').hidden = holding || !!transient || (isPinned && showNote);
      $('.hint').hidden = !holding && !transient;
      $('.hint').textContent = holding ? 'Keep holding to enable' : transient;
      $('.note').classList.toggle('visible',showNote);
      $('.note').setAttribute('aria-hidden',String(!showNote));
      $('.heading').disabled=!!gesture;
      if ($('.level').textContent!==title) {
        $('.level').textContent=title;
        if (!reduced.matches && !holding) $('.level').animate([{opacity:.45},{opacity:1}],{duration:125});
      }
      $('.bolt').setAttribute('aria-pressed',String(fast));
      $('.reset').disabled = busy();
      const message = error || snapshot.error || '';
      $('.msg').hidden = !message && !(picking && snapshot.failures?.length);
      $('.msg span').textContent = message;
      $('.retry').disabled = busy();
      if (picking) { hoverKnob=false; return; }
      bar.hidden = options.length < 2;
      // A model without adjustable levels shows the title and model name only:
      // the "does not support reasoning effort" notice line is not rendered.
      $('.empty').hidden = !bar.hidden || (!!model && !options.length);
      $('.empty').textContent = !model ? snapshot.status==='loading' ? 'Loading models…' : 'Click the model name above to choose a model'
        : options.length ? 'This model supports only one level' : 'This model does not support reasoning effort';
      if (bar.hidden) { hoverKnob=false; setOrbit(false); return; }
      const progress = gesture?.t ?? pos(previewIndex,options.length);
      const cosmic = isPinned || ultra || !!phase;
      const joined = isPinned || merged;
      bar.classList.toggle('linked',joined || !!phase);
      bar.classList.toggle('joined',joined);
      setOrbit(joined);
      bar.classList.toggle('saving',saving);
      if (lastMode==='plain' && ultra && !phase && !isPinned && !picking) bloom();
      lastMode=mode;
      bar.classList.toggle('cosmic',cosmic);
      bar.classList.toggle('spark',fast);
      bar.classList.toggle('drag',!!gesture);
      bar.style.setProperty('--fill', ['off','none'].includes(options[previewIndex]?.id) ? '#7d8792' : '#0088ff');
      bar.setAttribute('aria-disabled',String(!editable()));
      slide.setAttribute('aria-disabled',String(!editable()));
      slide.setAttribute('aria-valuemax',options.length-1);
      slide.setAttribute('aria-valuenow',Math.max(0,previewIndex));
      slide.setAttribute('aria-valuetext',title);
      inf.disabled = !editable();
      inf.setAttribute('aria-pressed',String(pinned));
      inf.setAttribute('aria-label',pinned ? 'Unlock highest level' : 'Hold to lock the highest level');
      const ticks = $('.ticks');
      if (ticks.children.length !== options.length) {
        ticks.replaceChildren();
        options.forEach((_,i) => {
          const t = pos(i,options.length);
          node('i',ticks,'').style.left = `calc(${100*t}% + ${13-26*t}px)`;
        });
      }
      Array.from(ticks.children).forEach((tick,i) => tick.classList.toggle('past',i<=previewIndex));
      knob.hidden = previewIndex < 0;
      $('.paint').hidden = previewIndex < 0;
      positionKnob(progress,joined);
    }

    function sync() {
      const next = directory.store.getSnapshot();
      if (gesture && (current !== next.current || next.pending || snapshot.groups !== next.groups)) cancel();
      snapshot = next;
      current = snapshot.current;
      const group = snapshot.groups.find(g => g.id === current?.provider);
      model = group?.models.find(m => m.id === current.model);
      caption = model?.name || current?.model || (snapshot.status === 'loading' ? 'Loading…' : 'Select model');
      options = levels(group?.id,model);
      index = options.findIndex(e => e.id === (current?.reasoningEffort ?? model?.reasoning?.defaultEffort));
      if (!saving && pinned && model && (index !== options.length-1 || index < 1)) {
        setPinned(false);
        remember();
      }
      if (picking) renderList();
      render();
    }
    function tip(text) {
      clearTimeout(tipTimer);
      transient = text;
      tipTimer = setTimeout(() => { transient=''; render(); },1450);
      render();
    }
    async function save(provider, target, effort, pin = false, switchModel = false, reset = false) {
      if (busy() || !target) return;
      error = '';
      const same = current?.provider === provider && current?.model === target.id &&
        current?.reasoningEffort === effort;
      saving = true;
      render();
      try {
        if (!same) {
          const selection = {provider, model:target.id};
          if (effort !== undefined) selection.reasoningEffort = effort;
          const r = await directory.select(selection);
          if (!r?.ok) throw new Error(r?.error?.message || 'Could not save the selection. Please try again.');
        }
        if (!alive) return;
        setPinned(pin);
        if (reset) fast = false;
        remember();
        if (switchModel && open) page(false);
      } catch (e) {
        error = e.message || 'Could not save the selection';
      } finally {
        pendingChoice=null;
        saving = false;
        if (alive) sync();
      }
    }
    function commit(i, pin = false) {
      if (!editable() || !options[i]) return render();
      pendingChoice={index:i,pin};
      return save(current.provider,model,options[i].id,pin);
    }
    async function load() {
      error='';
      try { await directory.load(); }
      catch(e) { if (alive) {error=e.message || 'Failed to load models'; render();} }
    }
    function page(models) {
      hideBubble();
      cancel();
      transient = '';
      picking = models;
      if (picking) { input.value=''; renderList(); }
      render();
      place();
      (picking ? input : $('.heading')).focus({preventScroll:true});
    }
    function close(focus=false) {
      if (!open) return;
      open = false;
      cancel();
      picking = false;
      transient = '';
      hideBubble();
      lastMode='';
      x=undefined;
      if (motion) win.cancelAnimationFrame(motion);
      motion=0;
      burst.replaceChildren();
      if (card.hidePopover && card.matches(':popover-open')) card.hidePopover();
      card.hidden = true;
      render();
      if (focus) chip.focus({preventScroll:true});
    }
    function show() {
      if (open) return;
      hideBubble();
      open = true;
      card.hidden = false;
      card.showPopover?.();
      render();
      place();
      (bar.hidden ? $('.heading') : slide).focus({preventScroll:true});
      load();
    }
    chip.onclick = e => {
      card.classList.toggle('keyboard',e.detail===0);
      open ? close() : show();
    };
    card.onpointerdown = () => card.classList.remove('keyboard');
    $('.heading').onclick = () => page(true);
    $('.back').onclick = () => page(false);
    $('.retry').onclick = load;
    input.oninput = renderList;
    input.onkeydown = e => {
      if (['Enter','ArrowDown'].includes(e.key)) {
        e.preventDefault();
        const first = list.querySelector('button:not(:disabled)');
        if (e.key==='Enter' && !e.isComposing) first?.click();
        else if (e.key==='ArrowDown') first?.focus();
      }
    };
    list.onkeydown = e => {
      if (e.key==='ArrowDown' || e.key==='ArrowUp') {
        e.preventDefault();
        const rows = Array.from(list.querySelectorAll('button:not(:disabled)'));
        const i = rows.indexOf(e.target);
        (e.key==='ArrowUp' ? rows[i-1] || input : rows[i+1] || rows[0])?.focus();
      }
    };
    $('.bolt').onclick = () => { fast=!fast; remember(); render(); };
    $('.reset').onclick = () => {
      if (!model) { fast=false; setPinned(false); remember(); render(); return; }
      save(current.provider,model,model.reasoning?.defaultEffort,false,false,true);
    };

    function stopHold() {
      clearTimeout(pullTimer);
      clearTimeout(holdTimer);
      phase='';
    }
    function cancel(redraw=true) {
      const id = gesture?.id;
      gesture = null;
      stopHold();
      if (id != null && bar.hasPointerCapture(id)) bar.releasePointerCapture(id);
      if (alive && redraw) render();
    }
    function startHold() {
      if (phase) return;
      phase='pull';
      pullTimer=setTimeout(()=>{
        if (!gesture || !editable()) return cancel();
        phase='hold';
        render();
        holdTimer=setTimeout(()=>{
          if (!gesture || !editable()) return cancel();
          phase='merged';
          render();
        }, HOLD);
      }, PULL);
    }
    function hover(i) {
      hoverDot?.classList.remove('near');
      hoverDot=$('.ticks').children[i];
      hoverDot?.classList.add('near');
    }
    function pointer(e) {
      const r=bar.getBoundingClientRect();
      return {x:(e.clientX-r.left)*bar.offsetWidth/r.width,y:(e.clientY-r.top)*28/r.height};
    }
    function move(e) {
      if (!gesture) {
        if (e.pointerType!=='mouse') { setKnobHover(false); return; }
        const {x:at,y}=pointer(e);
        setKnobHover(editable() && !knob.hidden && Math.hypot(at-x,y-14)<=16);
        if (!editable()) return;
        const n=options.length-1;
        const i=Math.round((at-13)*n/Math.max(1,width-62));
        hover(Math.abs(at-coordinate(i/n))<7 ? i : -1);
        return;
      }
      if (gesture.id!==e.pointerId) return;
      const {x:at,y}=pointer(e);
      const nearInfinity=at>=width-(phase?37:32) && Math.abs(y-14)<=33;
      const t=nearInfinity?1:clamp((at-gesture.offset-13)/Math.max(1,width-62));
      const i=Math.round(t*(options.length-1));
      const refresh=gesture.index!==i || nearInfinity!==!!phase;
      gesture.t=t;
      gesture.index=i;
      if (nearInfinity) startHold();
      else stopHold();
      if (refresh) render();
      else positionKnob(t,phase==='merged');
    }
    bar.onpointerdown = e => {
      if (!editable() || gesture || !e.isPrimary || e.button !== 0) return;
      // The ∞ button is a plain toggle: a click enables/unlocks Persistent at once.
      // Only dragging the knob to ∞ starts the charge/merge animation.
      if (inf.contains(e.target)) return;
      e.preventDefault();
      transient = '';
      hideBubble();
      hover(-1);
      slide.focus({preventScroll:true});
      // Preserve the exact grip point. A click outside the knob targets the track.
      const delta=pointer(e).x-x;
      const offset=!knob.hidden && Math.abs(delta)<=16 ? delta : 0;
      gesture = {id:e.pointerId,offset};
      bar.setPointerCapture(e.pointerId);
      move(e);
    };
    bar.onpointermove = move;
    bar.onpointerleave = () => { hover(-1); setKnobHover(false); };
    function finish() {
      const {index:i} = gesture;
      const ready=phase==='merged';
      cancel(false);
      if (ready) commit(options.length-1,true);
      else commit(i);
    }
    bar.onpointerup = e => {
      if (!gesture || e.pointerId !== gesture.id) return;
      move(e);
      if (gesture) finish();
    };
    bar.onlostpointercapture = bar.onpointercancel = e => {
      if (gesture?.id === e.pointerId) cancel();
    };
    bar.oncontextmenu = e => e.preventDefault();
    slide.onkeydown = e => {
      if (!editable() || gesture) return;
      const i = Math.max(index,0);
      const next = {Home:0, End:options.length-1, ArrowLeft:i-1, ArrowDown:i-1, ArrowUp:i+1, ArrowRight:i+1}[e.key];
      if (typeof next !== 'number') return;
      e.preventDefault();
      commit(Math.min(options.length-1,Math.max(0,next)));
    };
    // Click (mouse, touch, or Enter/Space on the focused button) toggles Persistent
    // directly — no hold animation. Dragging the knob to ∞ keeps the animated flow.
    inf.onclick = () => {
      if (!editable() || gesture) return;
      if (pinned) { setPinned(false); remember(); render(); return; }
      commit(options.length-1, true);
    };
    card.onkeydown = e => {
      if (e.key==='Tab') card.classList.add('keyboard');
      e.stopPropagation();
      if (e.key === 'Escape') {
        e.preventDefault();
        if (gesture) cancel();
        else if (picking) page(false);
        else close(true);
      }
      if (e.key === 'Tab') {
        const items = Array.from(card.querySelectorAll('button:enabled,input,[tabindex="0"]')).filter(n => n.getClientRects().length);
        const i = items.indexOf(root.activeElement);
        if ((e.shiftKey && i<=0) || (!e.shiftKey && i===items.length-1)) {
          e.preventDefault();
          (e.shiftKey ? items.at(-1) : items[0])?.focus();
        }
      }
    };
    listen(doc,'pointerdown',e => {if (open && !e.composedPath().includes(container)) close();},true);
    listen(doc,'keydown',e => {
      if (open && e.key==='Escape' && !e.composedPath().includes(card)) close(true);
    },true);
    listen(win,'blur',() => { if (gesture) cancel(); });
    listen(win,'resize',place);
    listen(doc,'scroll',() => {
      if (open && !frame) frame=win.requestAnimationFrame(() => {frame=0;place();});
    },true);
    const unsubscribe = directory.store.subscribe(sync);
    sync();
    if (snapshot.status==='idle') load();
    return {
      show,
      setLocked(value) { locked=value; if (locked) cancel(); sync(); },
      destroy() {
        alive=false;
        close();
        hideBubble(); clearTimeout(tipTimer); clearTimeout(noteTimer); stopHold();
        if (frame) win.cancelAnimationFrame(frame);
        if (orbitFrame) win.cancelAnimationFrame(orbitFrame);
        orbitFrame = 0; orbitOn = false;
        if (unsubscribeTheme) unsubscribeTheme();
        container.removeAttribute('data-theme');
        resize.disconnect(); unsubscribe(); abort.abort(); root.replaceChildren();
      }
    };
  }

  // The offline page supplies its own directory and never loads Harness or a network client.
  if (document.currentScript?.hasAttribute('data-local-preview')) {
    window.startSliderPreview(mount);
    return;
  }
  window.__ModuleLoader__.load({
    id: ID,
    factory(require) {
      const React = require('react');
      function Slider({sessionId, controller, available, locked, theme}) {
        const element = React.useRef(null);
        const view = React.useRef(null);
        React.useLayoutEffect(() => {
          if (!available) return;
          view.current = mount(element.current, sessionId, controller, locked, theme);
          return () => {view.current.destroy(); view.current=null;};
        }, [sessionId, controller, available]);
        React.useLayoutEffect(() => {view.current?.setLocked(locked);}, [locked]);
        return available ? React.createElement('span', {ref:element,style:{display:'inline-flex',minWidth:0,maxWidth:'100%'}}) : null;
      }
      const slot = 'conversation.input.model';
      return {
        inject:['slots','modelDirectories','sessions','theme','remote','remote.session','remote.models','remote.subagents'],
        apply(ctx) {
          // Follow the Harness theme: light/dark comes from the client theme service
          // (theme/change carries the resolved ThemeSnapshot.active.colorScheme).
          const theme = (() => {
            let scheme = 'dark';
            const subs = new Set();
            const read = snapshot => snapshot?.active?.colorScheme === 'light' ? 'light' : 'dark';
            try { scheme = read(ctx.theme?.getTheme?.()); } catch {}
            try {
              ctx.on?.('theme/change', snapshot => {
                const next = read(snapshot);
                if (next === scheme) return;
                scheme = next;
                for (const fn of subs) { try { fn(); } catch {} }
              });
            } catch {}
            return {
              get: () => scheme,
              subscribe(fn) { subs.add(fn); return () => subs.delete(fn); }
            };
          })();
          // The default seat owns the children. A distinct rank also lets v1.1.5 of
          // dsh-codex-model-effort-selector remain installed at priority -1.
          ctx.slots.inject(slot, () => ctx.slots.register({
            name:slot, priority:-2,
            inject(sessionId) {
              const address = ctx.sessions.subagentAddress(sessionId);
              const available = address === undefined || address?.mode === 'continuable';
              return {sessionId, available, controller:available ? ctx.modelDirectories.directoryFor(sessionId) : null, theme};
            }
          }, Slider));
        }
      };
    }
  });
})();
