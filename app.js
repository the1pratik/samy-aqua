/* ====== Aqua window manager + sa.my content ======
   No deps. Drag, resize, focus, dock, easter eggs. */

(() => {
  const desktop = document.getElementById('desktop');
  const dock = document.getElementById('dock');
  const tpl = document.getElementById('tpl-window');

  let zTop = 100;
  const openWindows = new Map(); // id -> element

  /* ---- clock ---- */
  const clock = document.getElementById('clock');
  function tickClock() {
    const d = new Date();
    const opts = { weekday: 'short', hour: 'numeric', minute: '2-digit' };
    clock.textContent = d.toLocaleString('en-US', opts);
  }
  tickClock(); setInterval(tickClock, 30_000);

  /* ---- focus mgmt ---- */
  function focusWin(w) {
    document.querySelectorAll('.window').forEach(x => x.classList.add('inactive'));
    w.classList.remove('inactive');
    w.style.zIndex = ++zTop;
  }

  /* ---- drag ---- */
  function makeDraggable(w) {
    const bar = w.querySelector('.titlebar');
    let sx, sy, ox, oy, dragging = false;
    bar.addEventListener('mousedown', (e) => {
      if (e.target.classList.contains('tl')) return;
      dragging = true;
      sx = e.clientX; sy = e.clientY;
      const r = w.getBoundingClientRect();
      ox = r.left; oy = r.top;
      focusWin(w);
      e.preventDefault();
    });
    window.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      w.style.left = (ox + e.clientX - sx) + 'px';
      w.style.top  = Math.max(22, oy + e.clientY - sy) + 'px';
    });
    window.addEventListener('mouseup', () => dragging = false);
  }

  /* ---- resize ---- */
  function makeResizable(w) {
    const grip = w.querySelector('.resize');
    let sx, sy, sw, sh, resizing = false;
    grip.addEventListener('mousedown', (e) => {
      resizing = true;
      sx = e.clientX; sy = e.clientY;
      const r = w.getBoundingClientRect();
      sw = r.width; sh = r.height;
      e.preventDefault(); e.stopPropagation();
    });
    window.addEventListener('mousemove', (e) => {
      if (!resizing) return;
      w.style.width  = Math.max(240, sw + e.clientX - sx) + 'px';
      w.style.height = Math.max(160, sh + e.clientY - sy) + 'px';
    });
    window.addEventListener('mouseup', () => resizing = false);
  }

  /* ---- open window ---- */
  function openWindow(id, opts = {}) {
    if (openWindows.has(id)) {
      const w = openWindows.get(id);
      focusWin(w);
      return w;
    }
    const node = tpl.content.firstElementChild.cloneNode(true);
    node.dataset.id = id;
    node.querySelector('.title').textContent = opts.title || id;
    const content = node.querySelector('.content');
    if (opts.className) content.classList.add(opts.className);
    if (opts.html) content.innerHTML = opts.html;
    if (opts.toolbar) node.querySelector('.toolbar').innerHTML = opts.toolbar;
    Object.assign(node.style, {
      left: (opts.x ?? (80 + openWindows.size * 26)) + 'px',
      top:  (opts.y ?? (60 + openWindows.size * 26)) + 'px',
      width:  (opts.w ?? 520) + 'px',
      height: (opts.h ?? 360) + 'px',
    });
    document.body.appendChild(node);
    node.classList.add('opening');
    setTimeout(() => node.classList.remove('opening'), 240);

    // traffic lights
    node.querySelector('.tl-close').addEventListener('click', () => {
      node.remove(); openWindows.delete(id);
      const di = dock.querySelector(`[data-app="${id}"]`);
      di && di.classList.remove('running');
    });
    node.querySelector('.tl-min').addEventListener('click', () => {
      node.style.display = 'none';
    });
    node.querySelector('.tl-zoom').addEventListener('click', () => {
      const r = node.getBoundingClientRect();
      if (node.dataset.zoomed) {
        const p = JSON.parse(node.dataset.zoomed);
        Object.assign(node.style, p);
        delete node.dataset.zoomed;
      } else {
        node.dataset.zoomed = JSON.stringify({
          left: node.style.left, top: node.style.top,
          width: node.style.width, height: node.style.height
        });
        Object.assign(node.style, {
          left: '20px', top: '32px',
          width: (window.innerWidth - 40) + 'px',
          height: (window.innerHeight - 110) + 'px'
        });
      }
    });

    makeDraggable(node);
    makeResizable(node);
    node.addEventListener('mousedown', () => focusWin(node));
    focusWin(node);

    openWindows.set(id, node);
    const di = dock.querySelector(`[data-app="${id}"]`);
    di && di.classList.add('running');

    if (opts.onMount) opts.onMount(node);
    return node;
  }

  /* ---- app registry ---- */
  const apps = {
    finder: () => openWindow('finder', {
      title: 'Macintosh HD',
      toolbar: `<div style="display:flex;gap:8px;align-items:center"><span>← →</span><span style="margin-left:8px;font-weight:700">Macintosh HD</span></div>`,
      html: `
        <div class="finder-row"><span class="ico">📁</span><span class="nm">Applications</span><span class="kind">Folder</span></div>
        <div class="finder-row"><span class="ico">📁</span><span class="nm">Library</span><span class="kind">Folder</span></div>
        <div class="finder-row"><span class="ico">📁</span><span class="nm">System</span><span class="kind">Folder</span></div>
        <div class="finder-row" data-open="projects"><span class="ico">📁</span><span class="nm">Projects</span><span class="kind">Folder</span></div>
        <div class="finder-row" data-open="readme"><span class="ico">📄</span><span class="nm">Read Me.txt</span><span class="kind">Plain Text</span></div>
        <div class="finder-row" data-open="about"><span class="ico">🍎</span><span class="nm">About This Mac</span><span class="kind">Application</span></div>
        <p class="eegg">6 items, 17.3 GB available · easter egg #11: try the apple menu</p>
      `,
      onMount: (n) => {
        n.querySelectorAll('[data-open]').forEach(r => {
          r.addEventListener('dblclick', () => apps[r.dataset.open]?.());
        });
      }
    }),

    harddrive: () => apps.finder(),

    about: () => openWindow('about', {
      title: 'About This Mac',
      w: 380, h: 280,
      html: `
        <div style="text-align:center;padding:14px 8px">
          <div style="font-size:54px">🍎</div>
          <h1>Mac OS X</h1>
          <p>Version 10.2.8 "Jaguar"</p>
          <hr style="margin:10px 0">
          <p><b>Processor</b> &nbsp; 1.25 GHz PowerPC G4</p>
          <p><b>Memory</b> &nbsp; 1 GB DDR SDRAM</p>
          <p><b>Startup Disk</b> &nbsp; Macintosh HD</p>
          <hr style="margin:10px 0">
          <p style="font-size:10px;color:#888">
            ≈) tribute build · samy kamkar / sa.my<br>
            <a href="https://sa.my" target="_blank">sa.my</a> ·
            <a href="https://samy.pl" target="_blank">samy.pl</a>
          </p>
        </div>
      `
    }),

    projects: () => openWindow('projects', {
      title: 'Projects',
      w: 580, h: 420,
      toolbar: `<b>Projects</b> &nbsp;<span style="color:#666">— samy kamkar's open source hits</span>`,
      html: `
        <div class="finder-row" data-open="evercookie"><span class="ico">🍪</span><span class="nm">Evercookie</span><span class="kind">virtually irrevocable cookie</span></div>
        <div class="finder-row" data-open="webscan"><span class="ico">📡</span><span class="nm">Webscan</span><span class="kind">browser network scanner</span></div>
        <div class="finder-row"><span class="ico">🐛</span><span class="nm">Samy Worm</span><span class="kind">MySpace, 2005</span></div>
        <div class="finder-row"><span class="ico">📷</span><span class="nm">SkyJack</span><span class="kind">drone takeover</span></div>
        <div class="finder-row"><span class="ico">🚗</span><span class="nm">RollJam</span><span class="kind">keyless entry capture</span></div>
        <div class="finder-row"><span class="ico">📶</span><span class="nm">ProxyGambit</span><span class="kind">long-distance anon proxy</span></div>
        <div class="finder-row"><span class="ico">🔑</span><span class="nm">MagSpoof</span><span class="kind">mag stripe / chip spoofer</span></div>
        <div class="finder-row"><span class="ico">⌨️</span><span class="nm">KeySweeper</span><span class="kind">wireless keyboard sniffer</span></div>
        <p class="eegg">double-click an item to open. (easter egg #16 — view source)</p>
      `,
      onMount: (n) => {
        n.querySelectorAll('[data-open]').forEach(r => {
          r.addEventListener('dblclick', () => apps[r.dataset.open]?.());
        });
      }
    }),

    evercookie: () => openWindow('evercookie', {
      title: 'Evercookie',
      w: 520, h: 380,
      html: `
        <h1>🍪 Evercookie</h1>
        <p><i>"virtually irrevocable persistent cookies"</i></p>
        <p>JavaScript API that produces extremely persistent cookies in a browser. It abuses ~13 storage mechanisms (HTTP cookies, localStorage, sessionStorage, IndexedDB, Web SQL, Flash LSOs, Silverlight isolated storage, ETags, HSTS pinning, window.name, HTTP Auth cache, the Cache API, &#x2026;) and respawns the cookie from any surviving slot.</p>
        <p><b>First released:</b> 2010 · <b>Author:</b> samy kamkar</p>
        <p style="margin-top:10px">
          <a href="https://github.com/samyk/evercookie" target="_blank">github.com/samyk/evercookie</a><br>
          <a href="https://sa.my/evercookie/" target="_blank">sa.my/evercookie</a>
        </p>
        <hr style="margin:12px 0">
        <p class="eegg">demo button below sets an "evercookie" in localStorage only — local to your browser, never leaves.</p>
        <button id="ec-set" style="margin-top:6px">Set evercookie</button>
        <button id="ec-get">Read it back</button>
        <pre id="ec-out" style="margin-top:8px;min-height:30px"></pre>
      `,
      onMount: (n) => {
        const out = n.querySelector('#ec-out');
        n.querySelector('#ec-set').onclick = () => {
          const v = 'ec_' + Math.random().toString(36).slice(2, 10);
          localStorage.setItem('evercookie_demo', v);
          out.textContent = 'set: ' + v;
        };
        n.querySelector('#ec-get').onclick = () => {
          out.textContent = 'read: ' + (localStorage.getItem('evercookie_demo') || '(none)');
        };
      }
    }),

    webscan: () => openWindow('webscan', {
      title: 'Network Utility',
      w: 480, h: 340,
      html: `
        <h1>📡 Webscan</h1>
        <p>Browser-based local network IP scanner. Detects your local IP via WebRTC and probes the LAN for live hosts using image / fetch timing.</p>
        <p><a href="https://sa.my/webscan/" target="_blank">sa.my/webscan</a></p>
        <hr style="margin:10px 0">
        <p><b>Your public IP (best guess):</b> <span id="pubip">checking…</span></p>
        <p><b>Local IP (WebRTC):</b> <span id="locip">checking…</span></p>
        <p class="eegg">all detection runs locally in your browser. nothing reported anywhere.</p>
      `,
      onMount: (n) => {
        // local IP via WebRTC trick
        try {
          const pc = new RTCPeerConnection({ iceServers: [] });
          pc.createDataChannel('');
          pc.createOffer().then(o => pc.setLocalDescription(o));
          pc.onicecandidate = (e) => {
            if (!e.candidate) return;
            const m = e.candidate.candidate.match(/(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})/);
            if (m) n.querySelector('#locip').textContent = m[1];
          };
        } catch { n.querySelector('#locip').textContent = '(blocked)'; }

        fetch('https://api.ipify.org?format=json').then(r => r.json())
          .then(j => n.querySelector('#pubip').textContent = j.ip)
          .catch(() => n.querySelector('#pubip').textContent = '(offline)');
      }
    }),

    readme: () => openWindow('readme', {
      title: 'Read Me.txt — TextEdit',
      w: 480, h: 360,
      html: `
        <pre style="white-space:pre-wrap;font-family:Monaco,Menlo,monospace;font-size:12px;background:#fff">≈) sa.my, in Aqua.

this is a tribute build. all the cloaking tricks from
the real sa.my are stripped — the look is mac os x 10.2
"jaguar" (2002), the content is samy's project list.

things to try:
  · double-click "Projects" on the desktop
  · open Terminal from the dock, type: help
  · open About This Mac from the apple menu
  · resize a window from the bottom-right grip
  · count the easter eggs ≈)

— made with one html, one css, one js. no framework.
</pre>`
    }),

    terminal: () => openWindow('terminal', {
      title: 'Terminal — bash',
      w: 540, h: 320,
      className: 'terminal',
      html: `<div id="term-out">Last login: ${new Date().toString()}\nWelcome to Darwin.\n</div>
             <div><span class="prompt">samy@aqua ~$</span> <input id="term-in" autofocus></div>`,
      onMount: (n) => {
        const out = n.querySelector('#term-out');
        const inp = n.querySelector('#term-in');
        const print = (s) => out.textContent += s + '\n';
        const commands = {
          help: () => print('commands: help, ls, whoami, date, sudo, samy, eggs, clear, open <app>'),
          ls:   () => print('Applications  Library  Projects  Read Me.txt  System'),
          whoami: () => print('samy'),
          date: () => print(new Date().toString()),
          sudo: () => print('samy is not in the sudoers file. This incident will be reported.'),
          samy: () => print('≈) hi.'),
          eggs: () => print('there are at least 24. you found this one. (#19)'),
          clear: () => { out.textContent = ''; },
          open:  (arg) => { if (apps[arg]) apps[arg](); else print('cannot open: ' + arg); }
        };
        inp.addEventListener('keydown', (e) => {
          if (e.key !== 'Enter') return;
          const line = inp.value.trim();
          print('samy@aqua ~$ ' + line);
          const [cmd, ...rest] = line.split(/\s+/);
          if (commands[cmd]) commands[cmd](rest.join(' '));
          else if (line) print(`zsh: command not found: ${cmd}`);
          inp.value = '';
          n.querySelector('.content').scrollTop = 999999;
        });
        n.addEventListener('mousedown', () => setTimeout(() => inp.focus(), 0));
      }
    }),

    safari: () => openWindow('safari', {
      title: 'Safari — sa.my',
      w: 640, h: 460,
      toolbar: `<div style="display:flex;gap:6px;align-items:center">
        <span>← →</span>
        <input value="https://sa.my" style="flex:1;padding:3px 6px;border:1px solid #999;border-radius:10px">
      </div>`,
      html: `<iframe src="https://sa.my" style="border:0;width:100%;height:100%;min-height:380px"
                referrerpolicy="no-referrer"
                sandbox="allow-scripts allow-same-origin allow-popups"></iframe>`
    }),

    ichat: () => openWindow('ichat', {
      title: 'iChat',
      w: 320, h: 380,
      html: `
        <div style="display:flex;flex-direction:column;gap:8px">
          <div style="background:#dcebff;padding:8px 10px;border-radius:14px;align-self:flex-start;max-width:80%">
            yo — you made it into the chat ≈)
          </div>
          <div style="background:#e6f5d8;padding:8px 10px;border-radius:14px;align-self:flex-end;max-width:80%">
            …how
          </div>
          <div style="background:#dcebff;padding:8px 10px;border-radius:14px;align-self:flex-start;max-width:80%">
            close the inspector and find out. ≈)
          </div>
        </div>
      `
    }),

    trash: () => openWindow('trash', {
      title: 'Trash',
      w: 420, h: 240,
      html: `<p>The Trash is empty.</p><p class="eegg">…or is it? (easter egg #22)</p>`
    }),
  };

  /* ---- wire up dock + desktop ---- */
  dock.querySelectorAll('.dock-item[data-app]').forEach(di => {
    di.addEventListener('click', () => apps[di.dataset.app]?.());
  });
  document.querySelectorAll('.d-icon').forEach(ic => {
    ic.addEventListener('dblclick', () => apps[ic.dataset.app]?.());
    ic.addEventListener('click', (e) => {
      document.querySelectorAll('.d-icon').forEach(x => x.classList.remove('selected'));
      ic.classList.add('selected');
      e.stopPropagation();
    });
  });
  desktop.addEventListener('click', () => {
    document.querySelectorAll('.d-icon').forEach(x => x.classList.remove('selected'));
  });

  /* ---- console easter eggs (samy style) ---- */
  console.log('%c≈) hi.', 'font-size:42px;color:#2c5790;text-shadow:2px 2px 0 #aac');
  console.log('%cthere is no source for you. easter egg #1', 'color:#888;font-style:italic');
  console.log('%ctype  apps.evercookie()  in the console to open the evercookie app.', 'color:#444');
  window.apps = apps;

  /* ---- auto-open a couple of windows on first load ---- */
  apps.readme();
  setTimeout(() => apps.about(), 250);
})();
