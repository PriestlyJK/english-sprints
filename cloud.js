/* Progress in the cloud, for the phone app only.
   Database: the same free Supabase project as the tracker «Мы», so the same accounts work.
   One row per account in the table english_progress (sql: mobile/cloud.sql); each account sees only its own row.

   How it syncs:
   - The phone keeps its own copy (localStorage), so the app opens at once and works offline.
   - st.at is the time of the last real change of progress. Screen-only things (open tab, coach/learner mode)
     are not progress: they do not change st.at and are not uploaded, so each phone keeps its own.
   - On start, and each time the app comes back to the screen, the cloud copy is fetched;
     the newer of the two wins. A change is uploaded 2 s after it happens, and at once when the app is hidden.
   The URL and key below are public (any client app sees them); the rules in the database protect the data. */
(() => {
  const URL_ = 'https://ilivzufmwmbcefwrjlpj.supabase.co', KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlsaXZ6dWZtd21iY2Vmd3JqbHBqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ2OTA4MzAsImV4cCI6MjExMDI2NjgzMH0.YT01WVzKsOKxwhsNPjbhi074lOsVbNWHocR3kEagSgI', SK = 'en.cloud';
  const LOCAL = ['role', 'tab', 'coachRef', 'refNote', 'ui', 'showTr', 'at'];
  const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);

  // the session: in localStorage with «Запомнить меня», otherwise in sessionStorage, which is gone once the app is closed
  let ses = get(SK) || (() => { try { return JSON.parse(sessionStorage.getItem(SK)); } catch (e) { return null; } })();   // {access, refresh, exp, email, id, rem}
  function saveSes() {
    try { localStorage.removeItem(SK); sessionStorage.removeItem(SK); if (ses) (ses.rem ? localStorage : sessionStorage).setItem(SK, JSON.stringify(ses)); } catch (e) {}
  }
  let snap = null, dirty = false, timer = 0, busy = false;
  let state = 'idle', syncedAt = 0;  // idle | ok | offline | error

  // ---------- network ----------
  async function auth(path, body) {
    const r = await fetch(URL_ + '/auth/v1/' + path, {method: 'POST', headers: {apikey: KEY, 'Content-Type': 'application/json'}, body: JSON.stringify(body)});
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j.msg || j.error_description || 'auth'), {code: j.error_code || j.error || r.status});
    return j;
  }
  function keep(j, rem) {
    ses = {access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in - 60) * 1000, email: j.user.email, id: j.user.id, rem: rem === undefined ? !ses || ses.rem !== false : rem};
    saveSes();
  }
  async function token() {
    if (!ses) return null;
    if (Date.now() < ses.exp) return ses.access;
    try { keep(await auth('token?grant_type=refresh_token', {refresh_token: ses.refresh})); return ses.access; }
    catch (e) { if (!(e instanceof TypeError)) { ses = null; saveSes(); redraw(); } throw e; }   // TypeError: no network, keep the account
  }
  async function rest(method, q, body, keepalive) {
    const t = await token();
    if (!t) throw new Error('signed out');
    const r = await fetch(URL_ + '/rest/v1/english_progress' + q, {method, keepalive: !!keepalive,
      headers: {apikey: KEY, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal'},
      body: body && JSON.stringify(body)});
    if (!r.ok) throw new Error('http ' + r.status);
    return method === 'GET' ? r.json() : null;
  }

  // ---------- progress ----------
  const data = s => { const d = JSON.parse(JSON.stringify(s)); for (const k of LOCAL) if (k !== 'at') delete d[k]; return d; };
  const content = s => { const d = data(s); delete d.at; return JSON.stringify(d); };

  // how much was done: used only the first time a phone meets the cloud, so an empty start never wins over real progress
  const amount = s => Object.keys(s.days || {}).length * 1000 + (s.lessonMax || 0) * 10 + Object.values(s.V || {}).filter(v => v.s > 0).length;

  async function push(hidden) {
    if (!ses || !dirty) return;
    if (!APP.st.at) { APP.st.at = Date.now(); APP.store(); }
    const body = {user_id: ses.id, data: data(APP.st), updated_at: new Date().toISOString()};
    dirty = false;
    try { await rest('POST', '', body, hidden && JSON.stringify(body).length < 60000); ok(); }
    catch (e) { dirty = true; fail(e); }
  }
  async function pull() {
    if (!ses || busy) return;
    busy = true;
    try {
      const r = (await rest('GET', '?select=data'))[0], s = APP.st, mine = s.at || 0, theirs = r ? r.data.at || 0 : 0;
      const first = !get(SK + '.met.' + ses.id);
      if (r && (first ? amount(r.data) > 0 && amount(r.data) >= amount(s) : theirs > mine)) {
        const d = r.data;
        for (const k of LOCAL) if (k !== 'at' && s[k] !== undefined) d[k] = s[k];
        snap = content(d); dirty = false;
        APP.replace(d);
      } else if (!r || first || mine > theirs) { dirty = true; await push(); }
      put(SK + '.met.' + ses.id, 1);
      ok();
    } catch (e) { fail(e); }
    busy = false;
    redraw();
  }
  function ok() { state = 'ok'; syncedAt = Date.now(); redraw(); }
  function fail(e) { state = e instanceof TypeError || !navigator.onLine ? 'offline' : ses ? 'error' : 'idle'; redraw(); }

  // ---------- account ----------
  const ERR = [[/invalid_credentials|invalid login/i, 'Неверная почта или пароль'],
    [/email_not_confirmed/i, 'Почта ещё не подтверждена: открой ссылку из письма, которое пришло при регистрации в «Мы»'],
    [/validation_failed|email.*invalid|invalid.*email/i, 'Проверь адрес почты'], [/rate|too many/i, 'Слишком много попыток, подожди минуту']];
  const errText = e => e instanceof TypeError ? 'Нет интернета' : (ERR.find(([r]) => r.test(e.code + ' ' + e.message)) || [0, 'Не получилось: ' + e.message])[1];

  // the login screen: shown over the app when it opens and nobody is signed in
  let gate = null;
  function openGate() {
    if (gate) return;
    gate = document.createElement('div');
    gate.className = 'clgate';
    gate.innerHTML = `<form class="clbox" id="cl-form" role="dialog" aria-modal="true" aria-labelledby="cl-h" novalidate>
      <h1 id="cl-h">Вход</h1>
      <p class="sub">Аккаунт тот же, что в приложении «Мы»: та же почта и тот же пароль.</p>
      <div class="clform"><input id="cl-email" name="email" type="email" autocomplete="username" inputmode="email" autocapitalize="off" placeholder="Почта">
      <input id="cl-pw" name="password" type="password" autocomplete="current-password" placeholder="Пароль"></div>
      <label class="clrem"><input id="cl-rem" type="checkbox" checked><span>Запомнить меня<small>Вход сохранится на этом устройстве, пароль больше вводить не придётся.</small></span></label>
      <p class="clerr" hidden></p><p class="clmsg" hidden></p>
      <button class="btn" type="submit">Войти</button>
      <p class="clalt"><button type="button" data-cl="reset">Забыл пароль</button><button type="button" data-cl="skip">Пока без входа</button></p></form>`;
    document.body.appendChild(gate);
    document.documentElement.classList.add('clopen');
    gate.querySelector('form').addEventListener('submit', e => { e.preventDefault(); submit('in'); });
  }
  function closeGate() { if (!gate) return; gate.remove(); gate = null; document.documentElement.classList.remove('clopen'); }
  function say(err, msg, wait) {
    if (!gate) return;
    const e = gate.querySelector('.clerr'), m = gate.querySelector('.clmsg'), b = gate.querySelector('[type=submit]');
    e.textContent = err || ''; e.hidden = !err; m.textContent = msg || ''; m.hidden = !msg;
    b.disabled = !!wait; b.textContent = wait ? 'Секунду…' : 'Войти';
  }

  async function submit(mode) {
    const email = gate.querySelector('#cl-email').value.trim(), pw = gate.querySelector('#cl-pw').value, rem = gate.querySelector('#cl-rem').checked;
    if (!email || (mode === 'in' && !pw)) return say(mode === 'reset' ? 'Впиши почту, и пришлю ссылку' : 'Впиши почту и пароль');
    say('', '', mode === 'in');
    try {
      if (mode === 'reset') {
        await auth('recover', {email});
        return say('', 'Письмо отправлено. Ссылка из него откроет приложение «Мы»: там задай новый пароль, потом войди здесь.');
      }
      keep(await auth('token?grant_type=password', {email, password: pw}), rem);
      closeGate(); APP.render(); await pull();
    } catch (e) { say(errText(e)); }
  }

  // ---------- cards inside the app ----------
  const ago = t => { const m = Math.round((Date.now() - t) / 6e4); return m < 1 ? 'только что' : m < 60 ? m + ' мин назад' : 'сегодня'; };
  function card(where) {
    const gap = where === 'home' ? 'margin-bottom:16px' : 'margin-top:16px';
    if (!ses) return `<div class="card cloud" style="${gap}"><h2>Прогресс не сохраняется</h2><p class="sub">Сейчас он только в этом браузере и может пропасть. Войди тем же аккаунтом, что в «Мы», и он будет в облаке.</p><div class="row"><button class="btn" data-cl="open">Войти</button></div></div>`;
    if (where === 'home') return '';
    const s = state === 'offline' ? 'Нет интернета: сохранится, когда сеть появится.' : state === 'error' ? 'Не получилось сохранить, попробую ещё раз.' : syncedAt ? 'Сохранено ' + ago(syncedAt) + '.' : 'Проверяю облако…';
    return `<div class="card cloud" style="${gap}"><h2>Прогресс в облаке</h2><p class="sub">Аккаунт ${esc(ses.email)}. ${s} Прогресс не пропадёт, даже если удалить приложение, и откроется на любом телефоне с этим аккаунтом.</p><div class="row"><button class="btn ghost" data-cl="out">Выйти</button></div></div>`;
  }
  function redraw() {
    // redraw only the cards: never the exercise the learner is in the middle of
    for (const el of document.querySelectorAll('.card.cloud')) {
      const html = card(document.querySelector('.hhead') ? 'home' : 'other');
      if (!html) { el.remove(); continue; }
      const t = document.createElement('div'); t.innerHTML = html; el.replaceWith(t.firstElementChild);
    }
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-cl]'); if (!b) return;
    const a = b.dataset.cl;
    if (a === 'open') { openGate(); gate.querySelector('#cl-email').focus(); }
    else if (a === 'skip') closeGate();
    else if (a === 'reset') submit('reset');
    else if (a === 'out') { if (!confirm('Выйти из аккаунта? Прогресс останется и на этом телефоне, и в облаке.')) return; ses = null; saveSes(); state = 'idle'; APP.render(); openGate(); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { clearTimeout(timer); push(true); } else pull(); });
  addEventListener('online', () => { if (dirty) push(); else pull(); });

  window.CLOUD = {
    card,
    get on() { return !!ses; },
    // called by save() before it writes: marks a real change of progress
    stamp(s) {
      const c = content(s);
      if (snap === null) { snap = c; return; }
      if (c !== snap) { snap = c; s.at = Date.now(); dirty = true; }
    },
    changed() { if (dirty && ses) { clearTimeout(timer); timer = setTimeout(() => push(), 2000); } },
    start() { snap = content(APP.st); if (ses) pull(); else openGate(); },
  };
})();

(() => {
  const s = document.createElement('style');
  s.textContent = `.clform{display:grid;gap:8px;margin:12px 0}
.clform input{border:1px solid var(--line);background:var(--bg);border-radius:12px;padding:12px 14px;font-size:16px;min-height:48px;width:100%}
.clerr{color:var(--bad);margin:0 0 10px}.clmsg{background:var(--okbg);color:var(--ok);border-radius:10px;padding:10px 12px;margin:0 0 10px}
.clalt{margin:14px 0 0;display:flex;justify-content:space-between;gap:12px}.clalt button{border:0;background:none;padding:6px 0;color:var(--blue);font:inherit;cursor:pointer}
.clalt button[data-cl=skip]{color:var(--mute)}
html.clopen,html.clopen body{overflow:hidden}
.clgate{position:fixed;inset:0;z-index:100;background:var(--bg);overflow:auto;display:flex;align-items:center;justify-content:center;padding:24px 20px calc(24px + env(safe-area-inset-bottom))}
.clbox{width:100%;max-width:400px}.clbox h1{margin:0 0 6px}.clbox .btn{width:100%}
.clrem{display:flex;gap:10px;align-items:flex-start;margin:4px 0 14px;cursor:pointer}
.clrem input{width:20px;height:20px;margin:2px 0 0;accent-color:var(--blue);flex:none}
.clrem small{display:block;color:var(--mute);font-size:13px;margin-top:2px}`;
  document.head.appendChild(s);
})();
