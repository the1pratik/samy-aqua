/* ====== Kirkland H33 · iBook · 10.2.8 ======
   Mark's desktop. October 28, 2003. */

(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---- Login ---- */
  const loginPw = $('#login-pw');
  loginPw.focus();
  loginPw.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      $('#login').classList.add('hidden');
      setTimeout(boot, 600);
    }
  });

  /* ---- Frozen clock — Oct 28, 2003, 21:48 EST ---- */
  const startedAt = Date.now();
  const fakeStart = new Date('2003-10-28T21:48:00');
  function tickClock() {
    const elapsed = (Date.now() - startedAt) / 1000;
    const d = new Date(fakeStart.getTime() + elapsed * 1000);
    const wd = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()];
    const hh = d.getHours(), mm = String(d.getMinutes()).padStart(2, '0');
    const h12 = ((hh + 11) % 12) + 1;
    const ampm = hh < 12 ? 'AM' : 'PM';
    $('#clock').textContent = `${wd} ${h12}:${mm} ${ampm}`;
  }
  tickClock(); setInterval(tickClock, 30_000);

  /* ---- Window mgmt ---- */
  const tpl = $('#tpl-window');
  const dock = $('#dock');
  const desktop = $('#desktop');
  let zTop = 100;
  const openWindows = new Map();

  function focusWin(w) {
    $$('.window').forEach(x => x.classList.add('inactive'));
    w.classList.remove('inactive');
    w.style.zIndex = ++zTop;
  }
  function makeDraggable(w) {
    const bar = $('.titlebar', w);
    let sx, sy, ox, oy, dragging = false;
    bar.addEventListener('mousedown', (e) => {
      if (e.target.classList.contains('tl')) return;
      dragging = true;
      sx = e.clientX; sy = e.clientY;
      const r = w.getBoundingClientRect();
      ox = r.left; oy = r.top;
      focusWin(w); e.preventDefault();
    });
    window.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      w.style.left = (ox + e.clientX - sx) + 'px';
      w.style.top  = Math.max(22, oy + e.clientY - sy) + 'px';
    });
    window.addEventListener('mouseup', () => dragging = false);
  }
  function makeResizable(w) {
    const grip = $('.resize', w);
    let sx, sy, sw, sh, resizing = false;
    grip.addEventListener('mousedown', (e) => {
      resizing = true; sx = e.clientX; sy = e.clientY;
      const r = w.getBoundingClientRect(); sw = r.width; sh = r.height;
      e.preventDefault(); e.stopPropagation();
    });
    window.addEventListener('mousemove', (e) => {
      if (!resizing) return;
      w.style.width  = Math.max(240, sw + e.clientX - sx) + 'px';
      w.style.height = Math.max(160, sh + e.clientY - sy) + 'px';
    });
    window.addEventListener('mouseup', () => resizing = false);
  }
  function openWindow(id, opts = {}) {
    if (openWindows.has(id)) { focusWin(openWindows.get(id)); return openWindows.get(id); }
    const node = tpl.content.firstElementChild.cloneNode(true);
    node.dataset.id = id;
    $('.title', node).textContent = opts.title || id;
    const content = $('.content', node);
    if (opts.flush) content.classList.add('flush');
    if (opts.className) content.classList.add(opts.className);
    if (opts.html) content.innerHTML = opts.html;
    if (opts.toolbar) $('.toolbar', node).innerHTML = opts.toolbar;
    Object.assign(node.style, {
      left: (opts.x ?? (60 + openWindows.size * 26)) + 'px',
      top:  (opts.y ?? (50 + openWindows.size * 26)) + 'px',
      width:  (opts.w ?? 520) + 'px',
      height: (opts.h ?? 360) + 'px',
    });
    document.body.appendChild(node);
    node.classList.add('opening');
    setTimeout(() => node.classList.remove('opening'), 240);

    $('.tl-close', node).addEventListener('click', () => {
      node.remove(); openWindows.delete(id);
      const di = dock.querySelector(`[data-app="${id}"]`);
      di && di.classList.remove('running');
    });
    $('.tl-min', node).addEventListener('click', () => node.style.display = 'none');
    $('.tl-zoom', node).addEventListener('click', () => {
      if (node.dataset.zoomed) {
        Object.assign(node.style, JSON.parse(node.dataset.zoomed));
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

    makeDraggable(node); makeResizable(node);
    node.addEventListener('mousedown', () => focusWin(node));
    focusWin(node);
    openWindows.set(id, node);
    const di = dock.querySelector(`[data-app="${id}"]`);
    di && di.classList.add('running');
    if (opts.onMount) opts.onMount(node);
    return node;
  }

  /* ====== Data: Harvard students for Facemash ====== */
  // Fictional names; SVG avatars are seeded faces. All ELO scores tracked in localStorage.
  const students = [
    { id: 's01', name: "Amelia Bryant",   year: "Adams '06",     seed: 11, gender: 'f' },
    { id: 's02', name: "Sarah Chen",      year: "Kirkland '05",  seed: 27, gender: 'f' },
    { id: 's03', name: "Olivia Park",     year: "Pforzheimer '06", seed: 4, gender: 'f' },
    { id: 's04', name: "Rachel Goldberg", year: "Lowell '04",    seed: 19, gender: 'f' },
    { id: 's05', name: "Priya Menon",     year: "Quincy '06",    seed: 33, gender: 'f' },
    { id: 's06', name: "Jessica O'Hara",  year: "Eliot '05",     seed: 7,  gender: 'f' },
    { id: 's07', name: "Daniel Brennan",  year: "Kirkland '05",  seed: 13, gender: 'm' },
    { id: 's08', name: "Tom Wexler",      year: "Currier '04",   seed: 22, gender: 'm' },
    { id: 's09', name: "Andrew Choi",     year: "Mather '06",    seed: 5,  gender: 'm' },
    { id: 's10', name: "Marcus Hill",     year: "Adams '05",     seed: 16, gender: 'm' },
    { id: 's11', name: "Ben Pfaff",       year: "Dunster '04",   seed: 9,  gender: 'm' },
    { id: 's12', name: "Liam Sutton",     year: "Cabot '06",     seed: 30, gender: 'm' },
  ];
  // SVG generated face from seed — pure-CSS-feeling without external images
  function faceSVG(seed, gender) {
    const rng = (n) => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280 * n; };
    const skin = ['#f0d2b0','#e6b894','#d8a070','#c08862','#a06030','#6e3e20'][Math.floor(rng(6))];
    const hair = ['#1a1a1a','#3a2a18','#7a4a20','#a8651e','#c0a060','#e0c060'][Math.floor(rng(6))];
    const shirt = ['#a02020','#205080','#2a702a','#604080','#c0a020','#404040'][Math.floor(rng(6))];
    const bg = ['#202028','#241f2a','#1f2a24','#2a241f','#1a1a1a','#2a1f1f'][Math.floor(rng(6))];
    const longHair = gender === 'f' && rng(10) > 3;
    return `
<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
  <rect width="160" height="160" fill="${bg}"/>
  <!-- shoulders -->
  <ellipse cx="80" cy="170" rx="70" ry="40" fill="${shirt}"/>
  <!-- neck -->
  <rect x="68" y="105" width="24" height="20" fill="${skin}"/>
  <!-- head -->
  <ellipse cx="80" cy="80" rx="40" ry="46" fill="${skin}"/>
  <!-- hair -->
  ${longHair
    ? `<path d="M 36 80 Q 30 36 80 30 Q 130 36 124 80 L 130 140 Q 110 100 80 100 Q 50 100 30 140 Z" fill="${hair}"/>`
    : `<path d="M 40 70 Q 40 35 80 32 Q 120 35 120 70 Q 110 56 80 56 Q 50 56 40 70 Z" fill="${hair}"/>`}
  <!-- eyes -->
  <ellipse cx="66" cy="82" rx="3.5" ry="4.5" fill="#222"/>
  <ellipse cx="94" cy="82" rx="3.5" ry="4.5" fill="#222"/>
  <!-- brows -->
  <rect x="58" y="72" width="14" height="2" fill="${hair}"/>
  <rect x="88" y="72" width="14" height="2" fill="${hair}"/>
  <!-- nose -->
  <path d="M 80 86 L 76 100 L 84 100 Z" fill="rgba(0,0,0,0.12)"/>
  <!-- mouth -->
  <path d="M 70 110 Q 80 ${rng(8) > 4 ? 118 : 114} 90 110" stroke="#8b3a3a" stroke-width="2" fill="none"/>
</svg>`;
  }

  /* ====== ELO scoring stored locally ====== */
  const ELO_KEY = 'facemash_elo_v1';
  function getElo() {
    try { return JSON.parse(localStorage.getItem(ELO_KEY)) || {}; }
    catch { return {}; }
  }
  function setElo(e) { localStorage.setItem(ELO_KEY, JSON.stringify(e)); }
  function elo(id) { return getElo()[id] ?? 1400; }
  function updateElo(winnerId, loserId) {
    const e = getElo();
    const ra = e[winnerId] ?? 1400, rb = e[loserId] ?? 1400;
    const ea = 1 / (1 + Math.pow(10, (rb - ra) / 400));
    const k = 32;
    e[winnerId] = Math.round(ra + k * (1 - ea));
    e[loserId]  = Math.round(rb + k * (0 - (1 - ea)));
    setElo(e);
  }
  function voteCount(n) {
    const k = 'facemash_votes_v1';
    if (n === undefined) return Number(localStorage.getItem(k) || 0);
    localStorage.setItem(k, n);
  }

  /* ====== Apps ====== */
  const apps = {

    /* --- LiveJournal: real Oct 28 2003 entries, typewriter-revealed --- */
    livejournal: () => {
      const w = openWindow('livejournal', {
        title: "Mark's LiveJournal",
        w: 520, h: 460,
        className: 'lj',
        flush: true,
        html: `
          <div class="lj-header">
            <h1>zuckonit's journal</h1>
            <div class="meta">2003-10-28 · "thoughts and prayers"</div>
          </div>
          <div id="lj-entries"></div>
        `
      });
      const entries = [
        {
          ts: "9:48pm Tuesday, 28th October",
          mood: "current mood: nasty",
          body: `I'm a little intoxicated, not gonna lie. So what if it's not even 10 pm and it's a Tuesday night? What? The Kirkland dormitory facebook is open on my desktop and some of these people have pretty horrendous facebook pics. I almost want to put some of these faces next to pictures of farm animals and have people vote on which is more attractive.`
        },
        {
          ts: "11:09pm",
          mood: "current mood: refreshed",
          body: `Yea, it's on. I'm not exactly sure how the farm animals are going to fit into this whole thing (you can't really ever be sure with farm animals…), but I like the idea of comparing two people together. It gives the whole thing a very Turing feel, since people's ratings of the pictures will be more implicit than say choosing a number to represent each person's attractiveness like they do on hotornot.com.\n\nThe first thing we're going to need is a lot of pictures. Unfortunately, the Harvard webmasters are not very helpful, so I'm going to have to get the pictures myself…`
        },
        {
          ts: "12:58am",
          mood: "current mood: determined",
          body: `Let the hacking begin. First up is Kirkland. They keep everything open and allow indexes on their Apache configuration, so a little wget magic is all that's necessary to download the entire Kirkland Facebook. Kid stuff.`
        },
        {
          ts: "1:31am",
          mood: "current mood: sketchy",
          body: `Lowell has some security. They require a username/password combo to access the facebook. I'm going to need to be a little more sneaky about this one… Emma Hall just IMed me and asked what I was working on. Said: "a project." Will not elaborate. ;)`
        },
        {
          ts: "2:08am",
          mood: "current mood: like a champion",
          body: `Adams has no security but limits each person to a single page. I'm not exactly sure how I'm going to approach this one yet, but the prospect of stealing all of their images at one go is too tempting to resist. The MIT guys will be jealous of this hack when I'm done.`
        },
        {
          ts: "4:00am",
          mood: "current mood: tired",
          body: `Perl is my friend. ~500 photos. We're live in the morning.`
        },
      ];
      const container = w.querySelector('#lj-entries');
      const reveal = async (entry) => {
        const ent = document.createElement('div');
        ent.className = 'lj-entry';
        ent.innerHTML = `<div class="ts">${entry.ts} <span class="mood">${entry.mood}</span></div><div class="body lj-typing"></div>`;
        container.appendChild(ent);
        container.scrollTop = container.scrollHeight;
        const body = ent.querySelector('.body');
        for (let i = 0; i < entry.body.length; i++) {
          body.textContent = entry.body.slice(0, i + 1);
          container.scrollTop = container.scrollHeight;
          await new Promise(r => setTimeout(r, 14));
        }
        body.classList.remove('lj-typing');
      };
      (async () => { for (const e of entries) { await reveal(e); await new Promise(r => setTimeout(r, 600)); } })();
      return w;
    },

    /* --- AIM: scripted convo with Dustin and Eduardo --- */
    aim: () => {
      const w = openWindow('aim', {
        title: "Instant Message — dustin84",
        w: 380, h: 480,
        className: 'aim',
        flush: true,
        html: `
          <div class="aim-header">dustin84</div>
          <div class="aim-buddy"><span class="on">●</span> dustin84 is online · Idle: 0:00</div>
          <div class="aim-log" id="aim-log"></div>
          <div class="aim-input">
            <input id="aim-in" placeholder="Type a message…">
            <button id="aim-send">Send</button>
          </div>
        `
      });
      const log = w.querySelector('#aim-log');
      const inp = w.querySelector('#aim-in');
      const btn = w.querySelector('#aim-send');
      const ts = () => { const d = new Date(); return `(${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')})`; };
      const print = (who, txt, cls) => {
        const m = document.createElement('div');
        m.className = 'msg ' + cls;
        m.innerHTML = `<span class="who">${who}:</span> <span class="t"></span><span class="ts">${ts()}</span>`;
        log.appendChild(m); log.scrollTop = log.scrollHeight;
        m.querySelector('.t').textContent = txt;
      };
      const typing = (on) => {
        let el = log.querySelector('.typing');
        if (on && !el) {
          el = document.createElement('div');
          el.className = 'typing';
          el.textContent = 'dustin84 is typing…';
          log.appendChild(el);
        } else if (!on && el) el.remove();
        log.scrollTop = log.scrollHeight;
      };
      const wait = (ms) => new Promise(r => setTimeout(r, ms));

      const script = [
        { who: 'dustin84', text: "dude. you up?" },
        { who: 'dustin84', text: "i saw the kirkland facebook open on your screen at dinner" },
        { who: 'dustin84', text: "what are you doing" },
        { wait: 1200, prompt: 'me' },  // user responds
        { who: 'dustin84', text: "lol" },
        { who: 'dustin84', text: "wait u serious?" },
        { who: 'dustin84', text: "you can't just scrape the facebooks dude they'll throw u to the ad board" },
        { wait: 800, prompt: 'me' },
        { who: 'dustin84', text: "ok ok. how many houses you got" },
        { who: 'dustin84', text: "what's it called" },
        { wait: 800, prompt: 'me' },
        { who: 'dustin84', text: "facemash. ok that's actually kinda good" },
        { who: 'dustin84', text: "wardo will lose his shit btw" },
        { who: 'dustin84', text: "you should ping him before he sees it on the dorm list" },
      ];

      let scriptIdx = 0;
      const playNext = async () => {
        while (scriptIdx < script.length) {
          const step = script[scriptIdx++];
          if (step.prompt === 'me') {
            inp.focus();
            return; // wait for user input
          }
          typing(true);
          await wait(600 + Math.random() * 700);
          typing(false);
          print(step.who, step.text, 'them');
          await wait(step.wait || 500);
        }
      };
      const sendUser = () => {
        const v = inp.value.trim();
        if (!v) return;
        print('zuckonit', v, 'me');
        inp.value = '';
        playNext();
      };
      btn.onclick = sendUser;
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendUser(); });

      // bounce dock and start
      const di = dock.querySelector('[data-app="aim"]');
      di && di.classList.add('bouncing');
      setTimeout(() => di && di.classList.remove('bouncing'), 2000);
      playNext();
      return w;
    },

    /* --- Facemash: working hot-or-not voting --- */
    facemash: () => {
      const w = openWindow('facemash', {
        title: "Facemash — Mozilla 1.4",
        w: 640, h: 600,
        className: 'facemash',
        flush: true,
        html: `
          <div class="fm-header">
            <h1>FACEMASH</h1>
            <div class="sub">Were we let in for our looks? No. Will we be judged on them? Yes.</div>
          </div>
          <div class="fm-arena" id="fm-arena"></div>
          <div class="fm-stats" id="fm-stats">votes cast: 0 · click a face — you're voting on hotness</div>
          <div class="fm-warning" id="fm-warn"></div>
          <div class="fm-leaderboard">
            <h3>top of the heap</h3>
            <div id="fm-lb"></div>
          </div>
        `
      });
      const arena = w.querySelector('#fm-arena');
      const stats = w.querySelector('#fm-stats');
      const warn = w.querySelector('#fm-warn');
      const lb = w.querySelector('#fm-lb');

      function pickPair() {
        // pair within same gender so it's apples-to-apples
        const g = Math.random() > 0.5 ? 'f' : 'm';
        const pool = students.filter(s => s.gender === g);
        const a = pool[Math.floor(Math.random() * pool.length)];
        let b;
        do { b = pool[Math.floor(Math.random() * pool.length)]; } while (b.id === a.id);
        return [a, b];
      }
      function renderLB() {
        const ranked = [...students].sort((a, b) => elo(b.id) - elo(a.id)).slice(0, 8);
        lb.innerHTML = ranked.map((s, i) => `
          <div class="lb-row">
            <span class="rank">#${i + 1}</span>
            <span class="name">${s.name} <span style="color:#666">· ${s.year}</span></span>
            <span class="elo">${elo(s.id)}</span>
          </div>`).join('');
      }
      function checkEasterEggs() {
        const n = voteCount();
        if (n === 20) {
          warn.classList.add('show');
          warn.textContent = `From: AdBoard@fas.harvard.edu — "Mr. Zuckerberg, please report to the Administrative Board on Monday."`;
        }
        if (n === 50) {
          warn.textContent = `From: house-list@kirkland.harvard.edu — "I think the site you put up is in extremely poor taste, and I demand you take it down."`;
        }
        if (n === 100) {
          warn.textContent = `Network admin: traffic spike detected — 22,000 hits in 4 hours. Cutting your jack.`;
        }
      }
      function render() {
        const [a, b] = pickPair();
        arena.innerHTML = `
          <div class="fm-card" data-id="${a.id}">${faceSVG(a.seed, a.gender)}<div class="nm">${a.name}</div><div class="yr">${a.year}</div></div>
          <div class="fm-vs">vs</div>
          <div class="fm-card" data-id="${b.id}">${faceSVG(b.seed, b.gender)}<div class="nm">${b.name}</div><div class="yr">${b.year}</div></div>
        `;
        arena.querySelectorAll('.fm-card').forEach(card => {
          card.addEventListener('click', () => {
            const winner = card.dataset.id;
            const loser  = (winner === a.id ? b.id : a.id);
            updateElo(winner, loser);
            voteCount(voteCount() + 1);
            stats.textContent = `votes cast: ${voteCount()} · ratings updated · server: apache/1.3.27 on hp-z3`;
            checkEasterEggs();
            renderLB();
            render();
          });
        });
      }
      render(); renderLB();
      return w;
    },

    /* --- Terminal: scripted Facemash hacking scene + interactive --- */
    terminal: () => {
      const w = openWindow('terminal', {
        title: "Terminal — bash",
        w: 600, h: 380,
        className: 'terminal',
        html: `<div id="term-out">Last login: Tue Oct 28 21:48:03 on console\nWelcome to Darwin!\n[mzuckerb@kirkland-h33 ~]$ <span class="dim">(type 'hack' to run facemash.sh, or 'help')</span>\n</div>
               <div><span class="prompt">[mzuckerb@kirkland-h33 ~]$</span> <input id="term-in" autofocus></div>`
      });
      const out = w.querySelector('#term-out');
      const inp = w.querySelector('#term-in');
      const print = (s) => { out.innerHTML += s + '\n'; w.querySelector('.content').scrollTop = 999999; };
      const wait = (ms) => new Promise(r => setTimeout(r, ms));
      async function typeLine(s, delay = 18) {
        const span = document.createElement('span');
        out.appendChild(span);
        for (let i = 0; i < s.length; i++) {
          span.textContent = s.slice(0, i + 1);
          await wait(delay);
          w.querySelector('.content').scrollTop = 999999;
        }
        out.appendChild(document.createTextNode('\n'));
      }
      async function hack() {
        const lines = [
          ['$ ', 'wget -r --no-parent http://www.kirkland.harvard.edu/facebook/'],
          ['',   '--2003-10-28 22:34:01--  http://www.kirkland.harvard.edu/facebook/'],
          ['',   'Connecting to www.kirkland.harvard.edu... connected.'],
          ['',   'HTTP request sent, awaiting response... 200 OK'],
          ['',   'Downloading: index.html  [  ====>     ] 4.2K'],
          ['',   'Index of /facebook/students/ — 287 entries · 287 jpegs · 2.1 MB total. done.'],
          ['$ ', 'curl -u kid@harvard.edu:password https://lowell.harvard.edu/facebook/ 2>/dev/null | grep -oE \'src="[^"]+\\.jpg"\''],
          ['',   '...returned 213 jpegs. ok.'],
          ['$ ', 'perl scrape.pl --target=adams --concurrency=8'],
          ['',   'fetched 198 photos in 41s.'],
          ['$ ', 'cat *facebook* | wc -l'],
          ['',   '698'],
          ['$ ', 'mv photos/ /var/www/facemash/img/'],
          ['$ ', 'apachectl start'],
          ['',   '/etc/apache: starting httpd... ok.'],
          ['$ ', 'echo "live at http://facemash.com" | mail -s "live" zuckonit@harvard.edu'],
          ['$ ', '# we are live. it is 4:00am.'],
        ];
        for (const [p, l] of lines) {
          print(`<span class="prompt">${p}</span><span>${l.replace(/</g,'&lt;')}</span>`);
          await wait(300 + Math.random() * 300);
        }
        print(`<span class="dim">(try: \`open facemash\` to see the result)</span>`);
      }
      const cmds = {
        help: () => print('commands: hack, ls, whoami, ps, open <app>, eduardo, dustin, clear'),
        ls: () => print('Documents/  Pictures/  Sites/  facemash.sh  scrape.pl  thefacebook/'),
        whoami: () => print('mzuckerb'),
        ps: () => print('PID  COMMAND\n  1  /sbin/init\n232  apache2\n312  perl scrape.pl\n441  irssi\n512  bash'),
        clear: () => out.innerHTML = '',
        eduardo: () => print('connecting to wardo@harvard.edu... ringing... no answer.'),
        dustin: () => print('dustin84 is online. opening AIM…'),
        open: (a) => { if (apps[a]) apps[a](); else print('cannot open: ' + a); },
        hack: () => hack(),
      };
      inp.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter') return;
        const line = inp.value.trim();
        print(`<span class="prompt">[mzuckerb@kirkland-h33 ~]$</span> ${line}`);
        const [c, ...rest] = line.split(/\s+/);
        if (c === 'dustin') apps.aim();
        if (cmds[c]) cmds[c](rest.join(' ')); else if (line) print(`bash: ${c}: command not found`);
        inp.value = '';
      });
      w.addEventListener('mousedown', () => setTimeout(() => inp.focus(), 0));
      return w;
    },

    /* --- Mail: Harvard inbox with key threads --- */
    mail: () => {
      const messages = [
        { id: 'm1', from: 'AdBoard@fas.harvard.edu', subj: 'Notice of Disciplinary Hearing', preview: 'Mr. Zuckerberg, you are required to appear…', unread: true,
          body: `Mr. Zuckerberg,\n\nIt has come to our attention that you operated a website ("facemash.com") that drew upon the protected photographic records of several Harvard houses without authorization. You are required to appear before the Administrative Board on Monday at 9:00 AM to discuss possible violations of:\n\n  · the College's policies on copyright\n  · breaches of computer security\n  · violations of individual privacy\n\nFailure to appear will result in further action.\n\n— John Walsh\n  Secretary, Administrative Board` },
        { id: 'm2', from: 'eduardo.saverin@harvard.edu', subj: 'sup', preview: 'so the algorithm. you said you needed it.', unread: true,
          body: `Mark —\n\nso the algorithm. you said you needed it for facemash but the ad board just emailed me too. did you put my name in the footer.\n\nalso — we need to talk about the dating site thing. the harvard connection. i'm in if you want to be 30/70, you do the code, i'll put up $1000.\n\nlet me know.\n\n— Wardo` },
        { id: 'm3', from: 'cameron.winklevoss@harvard.edu', subj: 'meeting at the Porcellian', preview: 'Mark, we have a proposal that may interest you.', unread: true,
          body: `Dear Mark,\n\nMy brother and I — together with our friend Divya Narendra — have been developing a social networking platform exclusive to Harvard students. We've been working on it for some months and have heard you may have skill in the relevant areas.\n\nWould you be available to meet at the Porcellian Club this Thursday at 4? Coat and tie expected.\n\nBest,\nCameron Winklevoss '04` },
        { id: 'm4', from: 'kirkland-house@harvard.edu', subj: 'incident report', preview: 'switch port on H33 jack 2 disabled, see attached', unread: false,
          body: `MZ —\n\nNetwork admin disabled your switch port at 04:17 AM following an unusual traffic surge (~22,000 GET requests over the previous four hours). Please contact OIT to discuss restoration.\n\n— Kirkland House Office` },
        { id: 'm5', from: 'dustin.moskovitz@harvard.edu', subj: 'thefacebook', preview: 'i was thinking. what if we made the whole thing.', unread: false,
          body: `dude. forget the porcellian guys. what if we just made the whole thing. all of harvard. one page per person. they put their own photo up. then you'd actually have the database.\n\nlet's talk.\n\n— dustin` },
      ];
      const w = openWindow('mail', {
        title: 'Mail — Inbox (4 new)',
        w: 720, h: 460,
        flush: true,
        html: `<div class="mail-layout">
          <div class="mail-list" id="ml"></div>
          <div class="mail-body" id="mb"><p style="color:#888;text-align:center;margin-top:40px">Select a message.</p></div>
        </div>`
      });
      const ml = w.querySelector('#ml'), mb = w.querySelector('#mb');
      ml.innerHTML = messages.map(m => `
        <div class="mail-row ${m.unread ? 'unread' : ''}" data-id="${m.id}">
          <div class="from">${m.from}</div>
          <div class="subj">${m.subj}</div>
          <div class="preview">${m.preview}</div>
        </div>`).join('');
      ml.querySelectorAll('.mail-row').forEach(r => {
        r.addEventListener('click', () => {
          ml.querySelectorAll('.mail-row').forEach(x => x.classList.remove('active'));
          r.classList.add('active'); r.classList.remove('unread');
          const m = messages.find(x => x.id === r.dataset.id);
          mb.innerHTML = `<div class="head">
            <div class="subj">${m.subj}</div>
            <div class="from">From: ${m.from}<br>To: mark.zuckerberg@harvard.edu</div>
          </div><div class="body">${m.body}</div>`;
        });
      });
      return w;
    },

    /* --- CourseMatch: pick courses, see overlap --- */
    coursematch: () => {
      const courses = [
        { code: "CS 50",   name: "Introduction to Computer Science I" },
        { code: "CS 121",  name: "Introduction to Theory of Computation" },
        { code: "CS 161",  name: "Operating Systems" },
        { code: "Math 23a",name: "Linear Algebra and Real Analysis" },
        { code: "Psych 1", name: "Introductory Psychology" },
        { code: "Hist 10b",name: "Western Civilization II" },
        { code: "Class 99",name: "Greek Tragedy in Translation" },
        { code: "Phil 7",  name: "Philosophy of Mind" },
        { code: "Econ 10", name: "Principles of Economics" },
        { code: "AM 21a",  name: "Mathematical Methods" },
      ];
      const w = openWindow('coursematch', {
        title: 'CourseMatch — Beta',
        w: 540, h: 460,
        flush: true,
        html: `<div class="cm-header">
          <h2>course<span style="opacity:0.7">match</span></h2>
          <div style="font-size:11px;opacity:0.8">pick courses · see classmates · no algorithm, just SQL</div>
        </div><div class="cm-list" id="cm-list"></div>`
      });
      const list = w.querySelector('#cm-list');
      const stored = JSON.parse(localStorage.getItem('cm_picks') || '[]');
      list.innerHTML = courses.map(c => `
        <label class="cm-course">
          <input type="checkbox" data-code="${c.code}" ${stored.includes(c.code) ? 'checked' : ''}>
          <span class="code">${c.code}</span>
          <span class="name">${c.name}</span>
          <span class="matches">${Math.floor(8 + Math.random() * 92)} also picked</span>
        </label>`).join('');
      list.querySelectorAll('input').forEach(i => {
        i.addEventListener('change', () => {
          const picks = [...list.querySelectorAll('input:checked')].map(x => x.dataset.code);
          localStorage.setItem('cm_picks', JSON.stringify(picks));
          if (picks.length >= 4) {
            const exists = list.parentElement.querySelector('.cm-done');
            if (!exists) {
              const d = document.createElement('div');
              d.className = 'cm-done';
              d.style.cssText = 'background:#890d0d;color:#fff;padding:8px;text-align:center;font-size:11px';
              d.innerHTML = `<b>schedule submitted.</b> 12 students share ≥2 of your courses. <i>imagine if this had photos.</i>`;
              list.parentElement.appendChild(d);
            }
          }
        });
      });
      return w;
    },

    /* --- Safari: TheFacebook.com mock --- */
    safari: () => openWindow('safari', {
      title: 'Safari — thefacebook.com',
      w: 700, h: 500,
      toolbar: `<div style="display:flex;gap:6px;align-items:center">
        <span>◀ ▶</span>
        <input value="https://thefacebook.com" style="flex:1;padding:3px 6px;border:1px solid #999;border-radius:10px">
        <span style="font-size:10px;color:#888">launched Feb 4, 2004</span>
      </div>`,
      html: `<iframe src="thefacebook.html" style="border:0;width:100%;height:100%;min-height:380px"></iframe>`,
      flush: true,
    }),

    /* --- iTunes: dorm room playlist --- */
    itunes: () => {
      const tracks = [
        { t: "Float On",            a: "Modest Mouse",      l: "3:28" },
        { t: "Such Great Heights",  a: "The Postal Service",l: "4:26" },
        { t: "Hey Ya!",             a: "OutKast",           l: "3:55" },
        { t: "Maps",                a: "Yeah Yeah Yeahs",   l: "3:39" },
        { t: "The Scientist",       a: "Coldplay",          l: "5:09" },
        { t: "Mr. Brightside",      a: "The Killers",       l: "3:42" },
        { t: "Take Me Out",         a: "Franz Ferdinand",   l: "3:57" },
        { t: "Seven Nation Army",   a: "The White Stripes", l: "3:51" },
        { t: "In Da Club",          a: "50 Cent",           l: "3:12" },
        { t: "Crazy in Love",       a: "Beyoncé ft. Jay-Z", l: "3:56" },
      ];
      const w = openWindow('itunes', {
        title: 'iTunes — Library',
        w: 580, h: 420,
        className: 'itunes', flush: true,
        html: `<div class="itunes-top">
          <button id="it-play">▶</button>
          <div class="itunes-now" id="it-now">— nothing playing —</div>
        </div>
        <div class="itunes-list" id="it-list"></div>`
      });
      const list = w.querySelector('#it-list');
      const now = w.querySelector('#it-now');
      list.innerHTML = tracks.map((t, i) => `<div class="itunes-row" data-i="${i}"><span class="n">${i+1}</span><span class="t">${t.t}</span><span class="a">${t.a}</span><span class="l">${t.l}</span></div>`).join('');
      list.querySelectorAll('.itunes-row').forEach(r => {
        r.addEventListener('dblclick', () => {
          list.querySelectorAll('.itunes-row').forEach(x => x.classList.remove('playing'));
          r.classList.add('playing');
          const t = tracks[+r.dataset.i];
          now.textContent = `▶ ${t.t} — ${t.a}`;
        });
      });
      return w;
    },

    /* --- Finder, About, etc. --- */
    finder: () => openWindow('finder', {
      title: 'Macintosh HD',
      toolbar: `<b>Macintosh HD</b> &nbsp;<span style="color:#666">— mzuckerb · iBook G4</span>`,
      html: `
        <div class="finder-row" data-open="kirkland"><span class="ico">📁</span><span class="nm">kirkland/</span><span class="kind">Folder</span><span class="size">2.1 MB</span></div>
        <div class="finder-row"><span class="ico">📁</span><span class="nm">lowell/</span><span class="kind">Folder</span><span class="size">1.4 MB</span></div>
        <div class="finder-row"><span class="ico">📁</span><span class="nm">adams/</span><span class="kind">Folder</span><span class="size">1.8 MB</span></div>
        <div class="finder-row"><span class="ico">📄</span><span class="nm">scrape.pl</span><span class="kind">Perl Script</span><span class="size">3 KB</span></div>
        <div class="finder-row" data-open="facemash"><span class="ico">🥊</span><span class="nm">facemash.html</span><span class="kind">HTML Document</span><span class="size">12 KB</span></div>
        <div class="finder-row"><span class="ico">📁</span><span class="nm">thefacebook/</span><span class="kind">Folder (empty)</span><span class="size">—</span></div>
        <div class="finder-row" data-open="livejournal"><span class="ico">📓</span><span class="nm">livejournal-draft.txt</span><span class="kind">Plain Text</span><span class="size">4 KB</span></div>
        <p class="eegg">7 items, 23.8 GB available · last access: ${new Date().toLocaleTimeString()}</p>
      `,
      onMount: (n) => n.querySelectorAll('[data-open]').forEach(r => r.addEventListener('dblclick', () => apps[r.dataset.open]?.())),
    }),

    kirkland: () => openWindow('kirkland', {
      title: 'kirkland/',
      w: 560, h: 380,
      toolbar: `<b>kirkland/</b> <span style="color:#666">· 287 jpegs · downloaded via wget</span>`,
      html: students.filter(s => s.year.startsWith('Kirkland')).map(s => `
        <div class="finder-row"><span class="ico" style="background:#eee;width:30px;height:30px;display:inline-flex;align-items:center;justify-content:center;border-radius:3px">🖼</span><span class="nm">${s.id}.jpg</span><span class="kind">JPEG Image</span><span class="size">${Math.floor(40 + Math.random()*120)} KB</span></div>`
      ).join('') + `<p class="eegg">…and 285 more. (open Terminal, type 'hack')</p>`,
    }),

    about: () => openWindow('about', {
      title: 'About This Mac',
      w: 380, h: 320,
      html: `<div style="text-align:center;padding:14px 8px">
        <div style="font-size:54px">🍎</div>
        <h1>Mac OS X</h1>
        <p>Version 10.2.8 "Jaguar"</p>
        <hr style="margin:10px 0">
        <p><b>Processor</b> &nbsp; 800 MHz PowerPC G4</p>
        <p><b>Memory</b> &nbsp; 640 MB DDR SDRAM</p>
        <p><b>Startup Disk</b> &nbsp; Macintosh HD</p>
        <p><b>Computer</b> &nbsp; iBook G4 12"</p>
        <hr style="margin:10px 0">
        <p style="font-size:10px;color:#777">
          Registered to: <b>Mark E. Zuckerberg</b><br>
          Kirkland House H33, Harvard University<br>
          Cambridge, MA
        </p>
      </div>`,
    }),

    trash: () => openWindow('trash', {
      title: 'Trash',
      w: 440, h: 260,
      html: `<div class="finder-row"><span class="ico">📄</span><span class="nm">facemash_v1.pl</span><span class="kind">Perl (deleted)</span><span class="size">8 KB</span></div>
             <div class="finder-row"><span class="ico">📄</span><span class="nm">harvardconnection_pitch.doc</span><span class="kind">Word Document</span><span class="size">22 KB</span></div>
             <div class="finder-row"><span class="ico">📄</span><span class="nm">apology-draft-v3.txt</span><span class="kind">Plain Text</span><span class="size">2 KB</span></div>
             <p class="eegg">3 items in Trash · ⌘⇧⌫ to empty (don't)</p>`,
    }),
  };

  /* ---- Wire dock + desktop ---- */
  function boot() {
    apps.livejournal();
    setTimeout(() => apps.aim(), 2200);
  }

  dock.querySelectorAll('.dock-item[data-app]').forEach(di => di.addEventListener('click', () => apps[di.dataset.app]?.()));
  $$('.d-icon').forEach(ic => {
    ic.addEventListener('dblclick', () => apps[ic.dataset.app]?.());
    ic.addEventListener('click', (e) => {
      $$('.d-icon').forEach(x => x.classList.remove('selected'));
      ic.classList.add('selected'); e.stopPropagation();
    });
  });
  desktop.addEventListener('click', () => $$('.d-icon').forEach(x => x.classList.remove('selected')));

  /* ---- Console easter eggs ---- */
  console.log('%c≈) zuckonit', 'font-size:36px;color:#c00;font-style:italic');
  console.log('%cThe Kirkland dormitory facebook is open on my desktop…', 'color:#888;font-style:italic');
  console.log('%cType apps.facemash() to open the site.', 'color:#444');
  window.apps = apps;
})();
