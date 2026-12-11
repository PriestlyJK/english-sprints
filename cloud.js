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
  const URL_ = 'https://ilivzufmwmbcefwrjlpj.supabase.co', KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlsaXZ6dWZtd21iY2Vmd3JqbHBqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ2OTA4MzAsImV4cCI6MjExMDI2NjgzMH0.YT01WVzKsOKxwhsNPjbhi074lOsVbNWHocR3kEagSgI', SK = 'en.cloud', LATER = 'en.cloud.later';
  const LOCAL = ['role', 'tab', 'coachRef', 'refNote', 'ui', 'showTr', 'at'];
  const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);

  let ses = get(SK);                 // {access, refresh, exp, email, id}
  let snap = null, dirty = false, timer = 0, busy = false;
  let state = 'idle', syncedAt = 0;  // idle | ok | offline | error
  let form = null;                   // null | {mode: 'in' | 'up', msg, err}

  // ---------- network ----------
  async function auth(path, body) {
    const r = await fetch(URL_ + '/auth/v1/' + path, {method: 'POST', headers: {apikey: KEY, 'Content-Type': 'application/json'}, body: JSON.stringify(body)});
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j.msg || j.error_description || 'auth'), {code: j.error_code || j.error || r.status});
    return j;
  }
  function keep(j) {
    ses = {access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in - 60) * 1000, email: j.user.email, id: j.user.id};
    put(SK, ses);
  }
  async function token() {
    if (!ses) return null;
    if (Date.now() < ses.exp) return ses.access;
    try { keep(await auth('token?grant_type=refresh_token', {refresh_token: ses.refresh})); return ses.access; }
    catch (e) { if (!(e instanceof TypeError)) { ses = null; put(SK, null); redraw(); } throw e; }   // TypeError: no network, keep the account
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
  const ERR = [[/invalid_credentials|invalid login/i, 'Неверная почта или пароль'], [/user_already_exists|already registered/i, 'Такой аккаунт уже есть, нажми «Войти»'],
    [/email_not_confirmed/i, 'Сначала подтверди почту по ссылке из письма'], [/weak_password|at least 6/i, 'Пароль слишком короткий: нужно от 6 символов'],
    [/validation_failed|email.*invalid|invalid.*email/i, 'Проверь адрес почты'], [/rate|too many/i, 'Слишком много попыток, подожди минуту']];
  const errText = e => e instanceof TypeError ? 'Нет интернета' : (ERR.find(([r]) => r.test(e.code + ' ' + e.message)) || [0, 'Не получилось: ' + e.message])[1];

  async function submit(mode) {
    const email = (document.getElementById('cl-email') || {}).value || '', pw = (document.getElementById('cl-pw') || {}).value || '';
    if (!email.trim() || (mode !== 'reset' && !pw)) { form.err = mode === 'reset' ? 'Впиши почту' : 'Впиши почту и пароль'; form.msg = ''; return redraw(); }
    form.email = email.trim(); form.err = ''; form.msg = ''; form.wait = 1; redraw();
    try {
      if (mode === 'reset') {
        await auth('recover', {email: email.trim()});
        form.msg = 'Письмо отправлено. Ссылка из него откроет приложение «Мы»: там задай новый пароль, потом войди здесь.';
      } else {
        const j = await auth(mode === 'up' ? 'signup' : 'token?grant_type=password', {email: email.trim(), password: pw});
        if (j.access_token) { keep(j); form = null; await pull(); }
        else form.msg = 'Мы отправили письмо на ' + email.trim() + '. Открой ссылку из него, потом вернись сюда и нажми «Войти».';
      }
    } catch (e) { form.err = errText(e); }
    if (form) form.wait = 0;
    redraw();
  }

  // ---------- screen ----------
  const ago = t => { const m = Math.round((Date.now() - t) / 6e4); return m < 1 ? 'только что' : m < 60 ? m + ' мин назад' : 'сегодня'; };
  function card(where) {
    if (ses) {
      if (where === 'home') return '';
      const s = state === 'offline' ? 'Нет интернета: сохранится, когда сеть появится.' : state === 'error' ? 'Не получилось сохранить, попробую ещё раз.' : syncedAt ? 'Сохранено ' + ago(syncedAt) + '.' : 'Проверяю облако…';
      return `<div class="card cloud" style="margin-top:16px"><h2>Прогресс в облаке</h2><p class="sub">Аккаунт ${esc(ses.email)}. ${s} Прогресс не пропадёт, даже если удалить приложение, и откроется на любом телефоне с этим аккаунтом.</p><div class="row"><button class="btn ghost" data-cl="out">Выйти</button></div></div>`;
    }
    if (where === 'home' && !form && get(LATER)) return '';
    if (!form) return `<div class="card cloud" style="${where === 'home' ? 'margin-bottom:16px' : 'margin-top:16px'}"><h2>Сохранить прогресс</h2><p class="sub">Сейчас прогресс хранится только в этом браузере и может пропасть. Войди, и он будет сохраняться в облаке.</p><div class="row"><button class="btn" data-cl="open">Войти</button>${where === 'home' ? '<button class="btn ghost" data-cl="later">Позже</button>' : ''}</div></div>`;
    const up = form.mode === 'up';
    return `<div class="card cloud" style="${where === 'home' ? 'margin-bottom:16px' : 'margin-top:16px'}"><h2>${up ? 'Новый аккаунт' : 'Вход'}</h2>
      <p class="sub">${up ? 'Почта и пароль от 6 символов.' : 'Подойдёт тот же аккаунт, что в приложении «Мы».'}</p>
      <div class="clform"><input id="cl-email" type="email" autocomplete="email" inputmode="email" placeholder="Почта" value="${esc(form.email || '')}">
      <input id="cl-pw" type="password" autocomplete="${up ? 'new-password' : 'current-password'}" placeholder="${up ? 'Придумай пароль' : 'Пароль'}"></div>
      ${form.err ? `<p class="clerr">${esc(form.err)}</p>` : ''}${form.msg ? `<p class="clmsg">${esc(form.msg)}</p>` : ''}
      <div class="row"><button class="btn" data-cl="${up ? 'up' : 'in'}"${form.wait ? ' disabled' : ''}>${form.wait ? 'Секунду…' : up ? 'Создать' : 'Войти'}</button><button class="btn ghost" data-cl="close">Отмена</button></div>
      <p class="sub clalt">${up ? '<button data-cl="mode-in">Уже есть аккаунт</button>' : '<button data-cl="mode-up">Создать аккаунт</button> · <button data-cl="reset">Забыл пароль</button>'}</p></div>`;
  }
  function redraw() {
    // redraw only the cards: never the exercise the learner is in the middle of
    for (const el of document.querySelectorAll('.card.cloud')) {
      const where = document.querySelector('.hhead') ? 'home' : 'other', html = card(where);
      if (!html) { el.remove(); continue; }
      const t = document.createElement('div'); t.innerHTML = html; el.replaceWith(t.firstElementChild);
    }
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-cl]'); if (!b) return;
    const a = b.dataset.cl;
    if (a === 'open') { form = {mode: 'in'}; redraw(); const i = document.getElementById('cl-email'); if (i) i.focus(); }
    else if (a === 'later') { put(LATER, 1); redraw(); }
    else if (a === 'close') { form = null; redraw(); }
    else if (a === 'mode-in' || a === 'mode-up') { form = {mode: a.slice(5), email: (document.getElementById('cl-email') || {}).value}; redraw(); }
    else if (a === 'in' || a === 'up' || a === 'reset') submit(a);
    else if (a === 'out') { if (!confirm('Выйти из аккаунта? Прогресс останется и на этом телефоне, и в облаке.')) return; ses = null; put(SK, null); state = 'idle'; APP.render(); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.closest && e.target.closest('.clform')) submit(form && form.mode === 'up' ? 'up' : 'in'); });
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
    start() { snap = content(APP.st); pull(); },
  };
})();

(() => {
  const s = document.createElement('style');
  s.textContent = `.clform{display:grid;gap:8px;margin:12px 0}
.clform input{border:1px solid var(--line);background:var(--bg);border-radius:12px;padding:12px 14px;font-size:16px;min-height:48px;width:100%}
.clerr{color:var(--bad);margin:0 0 10px}.clmsg{background:var(--okbg);color:var(--ok);border-radius:10px;padding:10px 12px;margin:0 0 10px}
.clalt{margin:12px 0 0}.clalt button{border:0;background:none;padding:0;color:var(--blue);font:inherit;cursor:pointer}`;
  document.head.appendChild(s);
})();
