(() => {
const A = window.APP, KB = window.KB || {};
const esc = A.esc, $ = s => document.querySelector(s);
const st = () => A.st;

/* ---------- dictionary from the knowledge base ---------- */
for (const [k, n] of Object.entries(KB)) {
  if (n.f !== 'Слова') continue;
  const m = n.b.match(/^# (.+?) — (.+)$/m); if (m) A.DICT[m[1].toLowerCase()] = m[2];
}
Object.assign(A.DICT, {"i'm":'I am — я (есть)', "it's":'it is — это (есть)', "you're":'you are', "we're":'we are', "isn't":'is not', "let's":'давай(те)', start:'начать', btw:'by the way — кстати', np:'no problem — без проблем', cool:'отлично, круто', classic:'«классика», как обычно', very:'очень', for:'для', welcome:'добро пожаловать', thanks:'спасибо', everyone:'все', everything:'всё', too:'тоже', see:'видеть; see you — увидимся', update:'апдейт, короткий отчёт', voice:'голос; voice message — голосовое', message:'сообщение', ticket:'тикет, задача в трекере', quick:'быстрый, короткий', great:'отлично', hmm:'хм', ok:'ок', sorry:'извини', on:'на', in:'в', at:'в (о времени)', the:'«тот самый», не переводится', yet:'ещё; not yet — ещё нет', nice:'приятный; nice to meet you — приятно познакомиться', meet:'встречать(ся)', to:'к, чтобы', oh:'ой', right:'верно', today:'сегодня', friday:'пятница', page:'страница', login:'вход', slow:'медленный', call:'созвон, звонок', design:'дизайн', of:'из', three:'три', team:'команда', it:'оно, это', office:'офис', no:'нет', yes:'да'});

/* ---------- people & helpers ---------- */
const P = {anna:{n:'Anna', r:'Designer', c:'#7b5cff', g:'f'}, max:{n:'Max', r:'Developer', c:'#1f9d6b', g:'m'}, ivan:{n:'Ivan', r:'Team lead', c:'#d98a00', g:'m'}, client:{n:'Mark', r:'Client', c:'#4a6fa5', g:'m'}, kate:{n:'Kate', r:'QA engineer', c:'#c2410c', g:'f'}, olga:{n:'Olga', r:'Office manager', c:'#0e7490', g:'f'}};
/* Claude voices: which sounds male or female is set by the coach (Коуч → Голоса); these are first guesses */
const VDEF = {ivan:'rounded', max:'buttery', client:'rounded', anna:'airy', kate:'glassy', olga:'glassy'};
const voiceOf = who => ((A.st.voices || {})[who]) || VDEF[who] || 'airy';
const MALE = /daniel|alex|fred|tom|aaron|arthur|gordon|rishi|oliver|male|james|david|mark/i, FEMALE = /samantha|karen|moira|tessa|victoria|allison|ava|susan|zira|serena|kate|female|fiona|martha|nicky/i;
const av = (id, small) => { const p = P[id]; return p ? `<span class="av" style="background:${p.c}${small ? ';width:22px;height:22px;font-size:11px' : ''}">${p.n[0]}</span>` : `<span class="av" style="background:#555c75">${esc((me()||'Я')[0])}</span>`; };
const me = () => (st().wk && st().wk.name) || 'Alex';
const sub = s => String(s).replace(/\{name\}/g, me());
const NAMES = () => ['anna','max','ivan','kate','mark', me().toLowerCase()];
function words(text, picks){
  let h = esc(sub(text)).split(/(\s+)/).map(t => {
    const k = t.toLowerCase().replace(/[^a-z']/g, '').replace(/^'+|'+$/g, '');
    if (!k || NAMES().includes(k)) return t;
    return `<span class="w" data-w="${esc(k)}">${t}</span>`;
  }).join('');
  for (const p of (picks || [])) { const plain = esc(p); const re = new RegExp(plain.split(/\s+/).map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).map(x => `(?:<span[^>]*>)?${x}(?:</span>)?`).join('\\s+'), 'i'); h = h.replace(re, m => `<span class="pick">${m}</span>`); }
  return h;
}
const toast = t => { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); };
const IC = {
  chat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 5h16v11H9l-5 4z"/></svg>',
  trk:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="5" height="16" rx="1"/><rect x="10" y="4" width="5" height="11" rx="1"/><rect x="17" y="4" width="4" height="7" rx="1"/></svg>',
  mail:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
  call:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3z"/></svg>',
  send:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 20l18-8L3 4v6l12 2-12 2z"/></svg>'
};
/* icons for the work apps */
const svg = (d, n) => `<svg viewBox="0 0 24 24" width="${n || 20}" height="${n || 20}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const G = {
  hash:'<path d="M5 9h15M4 15h15M10 3L8 21M16 3l-2 18"/>', search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  star:'<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>', pencil:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
  inbox:'<path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1 3h6l1-3h5"/>', clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', sent:'<path d="M3 20l18-8L3 4v6l12 2-12 2z"/>',
  file:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>', back:'<path d="M19 12H5M11 6l-6 6 6 6"/>', reply:'<path d="M10 8l-6 5 6 5"/><path d="M4 13h10a6 6 0 0 1 6 6"/>',
  fwd:'<path d="M14 8l6 5-6 5"/><path d="M20 13H10a6 6 0 0 0-6 6"/>', archive:'<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v11h14V9M10 13h4"/>', trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  micoff:'<path d="M15 10V6a3 3 0 0 0-5.7-1.3M9 9v2a3 3 0 0 0 4.7 2.5M5 11a7 7 0 0 0 11.3 5.5M19 11a7 7 0 0 1-.7 3M12 18v3M3 3l18 18"/>',
  camoff:'<path d="M16 16v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h2M10 6h5a1 1 0 0 1 1 1v3l5-3v10M3 3l18 18"/>',
  people:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
  hang:'<path d="M2.5 14.2c5.3-5 13.7-5 19 0l-2.4 2.7-3.9-1.5v-2.5a12.5 12.5 0 0 0-6.4 0v2.5l-3.9 1.5z" fill="currentColor" stroke="none"/>',
  replay:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>', play:'<path d="M7 4l13 8-13 8z" fill="currentColor" stroke="none"/>', chev:'<path d="M6 9l6 6 6-6"/>', plus:'<path d="M12 5v14M5 12h14"/>',
  at:'<circle cx="12" cy="12" r="4"/><path d="M16 12v1.5a2.5 2.5 0 0 0 5 0V12a9 9 0 1 0-3.5 7.1"/>', bold:'<path d="M7 4h6a4 4 0 0 1 0 8H7zM7 12h7a4 4 0 0 1 0 8H7z"/>', italic:'<path d="M10 4h8M6 20h8M14 4l-4 16"/>',
  link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>', list:'<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
  check:'<rect x="3" y="3" width="18" height="18" rx="4" fill="currentColor" stroke="none"/><path d="M8 12l3 3 5-6" stroke="#fff"/>', up2:'<path d="M6 13l6-6 6 6M6 19l6-6 6 6"/>', eq:'<path d="M5 9h14M5 15h14"/>', down:'<path d="M6 9l6 6 6-6"/>',
};
const ampm = t => { const [h, m] = String(t || '').split(':').map(Number); return isNaN(h) || isNaN(m) ? String(t || '') : `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
const VOICE_OK = () => !!A.TTS() || !!window.speechSynthesis || !!window.AUDIO;
async function speakAs(who, text, rate){
  const T = A.TTS();
  if (T) { try { await T.speak(sub(text), {voice:voiceOf(who), language:'en', rate:rate || 1}); return; } catch(e) { if (e && e.code === 'busy') await new Promise(r => setTimeout(r, 600)); } }
  const rec = A.playRec(who, sub(text), rate); if (rec) return rec;
  if (window.speechSynthesis) return new Promise(res => {
    try {
      const u = new SpeechSynthesisUtterance(sub(text)); u.lang = 'en-US'; u.rate = .95;
      const vs = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)), g = (P[who] || {}).g, pool = vs.filter(v => (g === 'm' ? MALE : FEMALE).test(v.name));
      const list = pool.length ? pool : vs, idx = Object.keys(P).filter(k => P[k].g === g).indexOf(who);
      if (list.length) u.voice = list[Math.max(0, idx) % list.length];
      let done = false; const fin = () => { if (!done) { done = true; res(); } };
      u.onend = fin; u.onerror = fin; setTimeout(fin, 1800 + text.length * 90); speechSynthesis.cancel(); speechSynthesis.speak(u);
    } catch(e) { res(); }
  });
  return new Promise(r => setTimeout(r, 900 + text.length * 55));
}

/* ---------- scripts of the work day (S01) ---------- */
const CH = {
 anna1:{chat:'anna', wave:0, at:[9,48], items:[
  {f:'Hi! Are you the new PM?', ru:'Привет! Ты новый PM?'},
  {me:'choose', q:'Ответь: да, это я.', opts:['Yes, I am!',"Yes, I'm!",'Yes, I is!'], a:0, why:['', 'В коротком ответе «да» связку не сокращают: Yes, I am.', 'Для I — только am.']},
  {me:'write', q:'Представься: имя и роль.', ru:'Я {name}, менеджер проекта.', acc:["I'm {name}. I'm a project manager.","I am {name}. I am a project manager.","I'm {name}, a project manager.","I am {name}, a project manager.","I'm {name}. I'm a PM.","I'm {name}, a PM.","I am {name}. I am a PM.","I am {name}, a PM."]},
  {f:"Welcome! I'm Anna, the designer 🙂", ru:'Добро пожаловать! Я Анна, дизайнер.', nw:[['the designer','the — «тот самый»: дизайнер в команде одна. Подробно про the будет позже, пока фраза целиком.']]},
  {f:'Is the client here?', ru:'Клиент уже здесь?'},
  {me:'build', q:'Ответь: нет, клиент опаздывает.', chips:['No,','the','client','is','late.','a','are'], acc:['No, the client is late.']},
  {f:'Classic 🙃', ru:'Как обычно.'},
  {f:'The design is almost ready btw', ru:'Дизайн почти готов, кстати.', nw:[['btw','by the way — «кстати». Только в переписке.']]},
  {f:'All set for the call at ten?', ru:'Всё готово к созвону в десять?', pick:['All set?','Всё готово? Всё в силе?']},
  {me:'choose', q:'Ответь, что ты готов.', opts:["Yes, I'm ready!",'Yes, I ready!',"Yes, I'm a ready!"], a:0, why:['', 'Пропущена связка: I am ready.', 'a ставится только перед «кто?», а ready отвечает на «какой?».']},
  {f:'👍', ru:''}]},
 max1:{chat:'max', wave:0, at:[9,50], items:[
  {f:'hi! i busy today 😅', ru:'привет! я сегодня занят (так он написал)', err:1},
  {me:'choose', fix:1, q:'В сообщении Max ошибка. Как правильно?', opts:["I'm busy today.",'I busy today.',"I'm a busy today."], a:0, why:['', 'Это и есть ошибка Max: пропущена связка am.', 'a ставится только перед «кто?», а busy — «какой?».'], after:'Пропуск связки — самая частая ошибка новичков. Ты её заметил, значит правило уже работает.'},
  {me:'write', q:'Спроси Max, срочная ли задача.', ru:'Задача срочная?', acc:['Is the task urgent?','Is this task urgent?','Max, is the task urgent?']},
  {f:'yes, very urgent. the deadline is Friday', ru:'да, очень срочная. дедлайн в пятницу', nw:[['very','«очень»']]},
  {f:"I'm on it 💪", ru:'Уже занимаюсь.', pick:["I'm on it",'Уже делаю, занимаюсь']},
  {me:'choose', q:'Ответь коротко: «конечно, ок».', opts:['Sure!','I sure!','Is sure!'], a:0, why:['', 'Здесь sure — одно слово-ответ, без I.', 'Одним словом: Sure!']}]},
 ivan1:{chat:'ivan', wave:1, at:[9,55], items:[
  {f:'Hi {name}! Are you free?', ru:'Привет! Ты свободен?'},
  {me:'write', q:'Ты сейчас на созвоне. Ответь.', ru:'Извини, я на созвоне.', acc:["Sorry, I'm on a call.",'Sorry, I am on a call.',"I'm on a call.",'I am on a call.',"Sorry, I'm on a call now."]},
  {f:'np. Is the design ready?', ru:'Без проблем. Дизайн готов?', nw:[['np','no problem — «без проблем». Только в переписке.']]},
  {me:'write', q:'Ответь так, как Anna написала тебе: почти готов.', ru:'Почти готов.', acc:["It's almost ready.",'It is almost ready.','The design is almost ready.','Almost ready.','Almost.']},
  {f:'Cool. The new task is for you. It is urgent.', ru:'Отлично. Новая задача — для тебя. Она срочная.', nw:[['for you','«для тебя»']]},
  {me:'choose', q:'Ответь фразой, которую подхватил у Max.', opts:["I'm on it.",'I on it.',"I'm at it."], a:0, why:['', "Пропущена связка: I'm on it.", 'Фраза звучит именно так: I’m on it.']},
  {f:'🙌 See you at ten', ru:'Увидимся в десять.', nw:[['See you','«увидимся»']]}]},
 call1:{app:'call', wave:2},
 client1:{chat:'client', wave:3, at:[10,20], items:[
  {f:'Hi! Is the project ready?', ru:'Здравствуйте! Проект готов?'},
  {me:'write', q:'Ответь: нет, не готов, но почти готов.', ru:'Нет, он не готов. Он почти готов.', acc:["No, it's not ready. It's almost ready.",'No, it is not ready. It is almost ready.',"No, it isn't ready. It's almost ready.","Not yet. It's almost ready.","No. It's almost ready.","It's not ready. It's almost ready.",'No, it is not ready. It is almost done.']},
  {f:'Hmm. Is the deadline Friday?', ru:'Хм. Дедлайн в пятницу?'},
  {me:'choose', q:'Ответь: да.', opts:['Yes, it is.','Yes, it.','Yes, is.'], a:0, why:['', 'Нужна связка: Yes, it is.', 'Нужно «что»: Yes, it is.']},
  {f:'Is the team on it?', ru:'Команда этим занимается?'},
  {me:'write', q:'Ответь подхваченной фразой, но про «мы».', ru:'Да, мы уже занимаемся.', acc:["Yes, we're on it.",'Yes, we are on it.',"We're on it.",'We are on it.']},
  {f:'Great, thanks!', ru:'Отлично, спасибо!'}]},
 tix:{app:'trk', wave:4},
 anna2:{chat:'anna', wave:5, at:[10,40], items:[
  {me:'write', q:'Пингани Anna: привет, свободна сейчас? Тикет срочный.', ru:'Привет, Anna! Ты свободна? Тикет срочный.', acc:['Hi Anna! Are you available? The ticket is urgent.','Hi, Anna! Are you available? The ticket is urgent.',"Hi Anna! Are you available? It's urgent.",'Hi Anna, are you available? The ticket is urgent.','Anna, are you available? The ticket is urgent.','Hi Anna! Are you free? The ticket is urgent.','Hi, Anna! Are you free? The ticket is urgent.',"Hi Anna! Are you free? It's urgent.",'Hi Anna! Are you free? It is urgent.','Hi Anna, are you free? The ticket is urgent.','Anna, are you free? The ticket is urgent.']},
  {f:'Free now 🙂 On it!', ru:'Сейчас свободна. Уже делаю!'}]},
 ivan2:{chat:'ivan', wave:5, at:[10,45], items:[
  {f:'Quick update for the team? A voice message is OK 🎙', ru:'Короткий апдейт для команды? Можно голосовым.', nw:[['voice message','«голосовое сообщение»']]},
  {me:'voice', q:'Запиши голосовое на 4–5 предложений: кто ты, какая команда, что готово, что срочно.'},
  {f:'Great update! Welcome to the team 🎉', ru:'Отличный апдейт! Добро пожаловать в команду.'}]},
};
const ORDER = ['anna1','max1','ivan1','call1','client1','tix','anna2','ivan2'];
const RIB = [['9:50','Чаты', ['anna1','max1','ivan1']], ['10:00','Созвон', ['call1']], ['10:20','Клиент', ['client1']], ['10:30','Тикеты', ['tix']], ['10:45','Апдейт', ['anna2','ivan2']]];
const CHATS = ['anna','max','ivan','client'];

const CALL = [
 {s:'ivan', t:"Hi everyone! Let's start.", ru:'Всем привет! Давайте начнём.', nw:[["Let's start",'«давайте начнём»']]},
 {s:'ivan', t:'Hi {name}! Are you the new PM?', ru:'Привет! Ты новый PM?'},
 {me:1, q:'Ответь: да, назови имя и роль.', ru:'Да. Я {name}, я менеджер проекта.', acc:["Yes. I'm {name}. I'm a project manager.","Yes, I am. I'm {name}, a project manager.","Yes, I'm {name}. I'm the new PM.","Yes, I'm the new PM. I'm {name}.","Yes, I am. I'm {name}. I'm a project manager.",'Yes, I am. I am {name}. I am a project manager.']},
 {s:'anna', t:'Hi! The design is almost ready. Is the client here?', ru:'Привет! Дизайн почти готов. Клиент здесь?'},
 {me:1, q:'Ответь: нет, клиент опаздывает.', ru:'Нет, клиент опаздывает.', acc:['No, the client is late.','No, he is late.',"No, he's late.",'The client is late.']},
 {s:'max', t:'Is the task urgent?', ru:'Задача срочная?'},
 {me:1, q:'Скажи: нет, дедлайн в пятницу.', ru:'Нет, дедлайн в пятницу.', acc:['No, the deadline is Friday.',"No, it's not urgent. The deadline is Friday.",'No, it is not urgent. The deadline is Friday.',"It's not urgent. The deadline is Friday.",'No, it is not urgent.',"No, it's not urgent."]},
 {s:'ivan', t:'Good. Thanks, everyone!', ru:'Хорошо. Всем спасибо!', nw:[['everyone','«все» (каждый)']]},
];
const CALLQ = [
 {q:'Кто сказал, что дизайн почти готов?', o:['Anna','Max','Ivan'], a:0},
 {q:'Что спросил Max?', o:['Срочная ли задача','Где клиент','Готов ли дизайн'], a:0},
 {q:"Let's start — это…", o:['Давайте начнём','Давайте закончим','Давайте позвоним'], a:0},
];
const RECS = [
 {id:'r1', t:'Утро', who:['ivan','max'], lines:[['ivan','Hi Max! Are you on a call?','Привет, Макс! Ты на созвоне?'],['max',"No, I'm free.",'Нет, я свободен.'],['ivan','Is the design ready?','Дизайн готов?'],['max','Almost. Anna is busy. The client is here.','Почти. Анна занята. Клиент здесь.'],['ivan','Here? In the office?','Здесь? В офисе?'],['max','Yes. And the deadline is Friday.','Да. И дедлайн в пятницу.']],
  qs:[['Max на созвоне?',['Нет, он свободен','Да','Он на встрече']],['Дизайн готов?',['Почти','Да','Нет, и не скоро']],['Кто занят?',['Anna','Max','Клиент']],['Где клиент?',['В офисе','На удалёнке','Опаздывает']],['Когда дедлайн?',['В пятницу','Сегодня','В понедельник']]]},
 {id:'r2', t:'Новенькая', who:['ivan','kate'], nw:[['Nice to meet you','«приятно познакомиться»']], lines:[['ivan','Hi! Are you the new designer?','Привет! Ты новый дизайнер?'],['kate',"No, I'm a QA engineer. The designer is Anna.",'Нет, я QA-инженер. Дизайнер — Анна.'],['ivan',"Oh, sorry! I'm Ivan, the team lead.",'Ой, извини! Я Иван, тимлид.'],['kate','Nice to meet you. Is the team big?','Приятно познакомиться. Команда большая?'],['ivan',"No, it's small. We are a team of five. Three developers are remote.",'Нет, маленькая. Нас пятеро. Три разработчика на удалёнке.']],
  qs:[['Кто по профессии новенькая?',['QA-инженер','Дизайнер','Разработчица']],['Кто дизайнер?',['Anna','Kate','Ivan']],['Кто Ivan?',['Тимлид','Клиент','QA-инженер']],['Большая ли команда?',['Нет, их пятеро','Да, большая','Их трое']],['Где разработчики?',['На удалёнке','В офисе','На созвоне']]]},
 {id:'r3', t:'Дедлайн', who:['anna','max'], nw:[['Not yet','«ещё нет»']], lines:[['anna','Is the task done?','Задача готова?'],['max',"Not yet. It's almost ready.",'Ещё нет. Почти готова.'],['anna','The deadline is today!','Дедлайн сегодня!'],['max',"Today? No, it's Friday.",'Сегодня? Нет, в пятницу.'],['anna','Today is Friday.','Сегодня пятница.'],['max',"Oh. I'm on it.",'Ой. Уже делаю.']],
  qs:[['Готова ли задача?',['Почти','Да','Нет, даже не начата']],['Когда, по словам Max, дедлайн?',['В пятницу','Сегодня','Завтра']],['Какой сегодня день?',['Пятница','Четверг','Понедельник']],['Знал ли Max, что сегодня пятница?',['Нет','Да']],["Что значит I'm on it?",['Уже делаю','Я на ней','Я против']]]},
 {id:'r4', t:'Созвон', who:['max','ivan'], nw:[['too','«тоже»'],['Everything','«всё»']], lines:[['max',"Hi everyone, sorry, I'm late.",'Всем привет, извините, опоздал.'],['ivan',"It's OK. The boss is late too.",'Ничего. Босс тоже опаздывает.'],['max','Is the client on the call?','Клиент на созвоне?'],['ivan','No, the client is in a meeting. He is busy.','Нет, клиент на встрече. Он занят.'],['max','OK. Is the project urgent?','Ок. Проект срочный?'],['ivan','Everything is urgent.','Всё срочное.']],
  qs:[['Кто опоздал?',['Max','Ivan','Клиент']],['Кто ещё опаздывает?',['Босс','Клиент','Anna']],['Где клиент?',['На встрече','На созвоне','В офисе']],['Срочный ли проект?',['Всё срочное, говорит Ivan','Нет','Непонятно']],['Последняя фраза — серьёзно или шутка?',['Скорее шутка','Серьёзно']]]},
];
const TIX0 = [
 {k:'PRJ-100', t:'Client call at ten', a:'ivan', p:'Medium', s:'Done', d:'The call is at ten. The client is Mark. The call is done.', ru:'Созвон в десять. Клиент — Марк. Созвон прошёл.'},
 {k:'PRJ-101', t:'New design for the client', a:'anna', p:'Urgent', s:'In progress', d:'The client is not happy with the old design. The new design is almost ready. It is urgent.', ru:'Клиент недоволен старым дизайном. Новый дизайн почти готов. Это срочно.'},
 {k:'PRJ-102', t:'Login page is slow', a:'max', p:'Medium', s:'To do', d:'The login page is slow. The client is not happy. It is not urgent, but it is important.', ru:'Страница входа медленная. Клиент недоволен. Это не срочно, но важно.'},
];
const BRIEF = [
 {ru:'После созвона: дизайн не готов. Делает Anna. Дедлайн — пятница. Срочно.', kw:/design/i, kwHint:'В заголовке должно быть слово про дизайн.', a:'anna', p:'Urgent', lines:[
   {ru:'Дизайн не готов.', acc:['The design is not ready.',"The design isn't ready."]},
   {ru:'Дедлайн в пятницу.', acc:['The deadline is Friday.']},
   {ru:'Это срочно.', acc:['It is urgent.',"It's urgent.",'This is urgent.']}]},
 {ru:'В команде новый QA-инженер. Встречает его Max. Не срочно.', kw:/\bqa\b|tester/i, kwHint:'В заголовке должно быть слово QA.', a:'max', p:'Low', lines:[
   {ru:'Новый QA-инженер здесь.', acc:['The new QA engineer is here.','A new QA engineer is here.','The new QA is here.','A new QA is here.']},
   {ru:'Он на удалёнке.', acc:['He is remote.',"He's remote."]},
   {ru:'Это не срочно.', acc:['It is not urgent.',"It's not urgent.","It isn't urgent.",'This is not urgent.']}]},
];

/* ---------- state ---------- */
function W(){ const s = st(); if (!s.wk) s.wk = {name:'', app:'chat', done:{}, seg:{}, log:{}, tix:[], peek:{}, picked:[], call:{ph:'lobby', i:0, qi:0}, recs:{}, chatOpen:'', bank:false}; return s.wk; }
const isDone = id => !!W().done[id];
const unlocked = id => ORDER.filter(x => CH[x].wave < CH[id].wave).every(isDone);
const curTask = () => ORDER.find(id => !isDone(id));
const segOf = chat => ORDER.find(id => CH[id].chat === chat && !isDone(id) && unlocked(id));
const startedSeg = chat => ORDER.find(id => CH[id].chat === chat && !isDone(id) && W().seg[id] !== undefined);
function finish(id){ const w = W(); w.done[id] = true; A.addMin(2); A.save(); const nx = curTask(); if (nx) { const c = CH[nx]; toast(c.app === 'call' ? 'Созвон начинается: открой «Созвоны»' : c.app === 'trk' ? 'Новая задача в трекере' : `Новое сообщение от ${P[c.chat].n}`); } }
const clock = (id, n) => { const [h, m] = CH[id].at; const t = h*60 + m + n; return `${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`; };
function pushMsg(chat, m){ const w = W(); (w.log[chat] = w.log[chat] || []).push(m); }

/* ---------- chat engine ---------- */
let typingChat = '', typingTimer = null, ui = {fb:null, chips:null, wrong:{}};
function advance(id){
  const w = W(), seg = CH[id]; if (w.seg[id] === undefined) w.seg[id] = 0;
  const it = seg.items[w.seg[id]];
  if (!it) { finish(id); A.save(); refresh(); return; }
  if (it.me) { A.save(); refresh(); return; }
  typingChat = seg.chat; refresh();
  clearTimeout(typingTimer);
  typingTimer = setTimeout(() => {
    typingChat = '';
    pushMsg(seg.chat, {who:seg.chat, t:it.f, ru:it.ru, nw:it.nw, pick:it.pick, err:it.err, at:clock(id, w.seg[id])});
    if (it.pick && !w.picked.includes(it.pick[0])) { w.picked.push(it.pick[0]); A.st.custom.push({id:'p'+Date.now(), t:'tr', ru:it.pick[1], a:[it.pick[0]]}); }
    w.seg[id]++; A.save(); advance(id);
  }, Math.min(2200, 700 + sub(it.f).length * 28));
}
function openChat(chat){
  const w = W(); w.chatOpen = chat; ui = {fb:null, chips:null, wrong:{}};
  const id = segOf(chat); if (id && w.seg[id] === undefined) advance(id); else refresh();
}
function answerMe(id, text, kind){
  const w = W(), seg = CH[id];
  pushMsg(seg.chat, {who:'me', t:text, kind, at:clock(id, w.seg[id])});
  w.seg[id]++; ui = {fb:null, chips:null, wrong:{}}; A.save(); advance(id);
}
function checkFree(ans, acc){
  const nm = me(), q = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const names = Object.values(P).map(p => p.n).concat(['team', 'all', 'everyone']);
  const norm = s => s.replace(new RegExp('\\b' + q(nm) + '\\b', 'gi'), 'NAMEX')
    .replace(/\b(I'm|I’m|I am)\s+([A-Z][a-z]+)\b/g, (m, a, w) => A.DICT[w.toLowerCase()] ? m : a + ' NAMEX')
    .replace(new RegExp('(^|[,!.?]\\s*|\\b(?:hi|hello|thanks|thank you|sorry),?\\s+)(' + names.map(q).join('|') + ')\\b[,!]?', 'gi'), '$1')
    .replace(/\s+/g, ' ').trim();
  const cnt = x => (x.trim().replace(/[.!?]+$/, '').match(/[.!?]/g) || []).length, same = acc.filter(a => cnt(a) === cnt(ans));
  const r = A.check(norm(ans), (same.length ? same : acc).map(a => norm(sub(a))));
  const un = t => String(t).replace(/namex/gi, nm);
  if (r.a) r.a = un(r.a); if (r.diff) r.diff = un(r.diff); if (r.errs) r.errs = r.errs.map(e => [e[0], un(e[1])]);
  return r;
}
/* ---------- answer checking: Claude accepts any correct variant ---------- */
const TOPIC = 'неделя 1: связка am / is / are, a перед профессией или предметом, not, вопросы (Are you…? Is it…?), слова про работу менеджера';
async function judge(ans, task, ctx){
  const acc = task.acc.map(sub), loc = checkFree(ans, task.acc);
  if (loc.ok) return {ok:true};
  const S = A.SAMPLE();
  if (S && S.json) {
    try {
      const r = await S.json(`Ты проверяешь ответ человека, который учит английский с нуля (${TOPIC}). Он работает менеджером проектов, ответ пишет коллеге в рабочей переписке.
Контекст: ${ctx || '—'}
Задание (по-русски): ${sub(task.q)}
Смысл, который нужно передать: ${sub(task.ru || '')}
Примеры хороших ответов: ${acc.join(' | ')}
Ответ ученика: «${ans}»

Правила оценки:
- Принимай ЛЮБОЙ грамматически правильный и естественный английский, который передаёт смысл задания, даже если он сложнее темы недели или сказан другими словами. Синонимы, лишние вежливые слова, другой порядок предложений — это нормально.
- Не придирайся к заглавным буквам, пунктуации, эмодзи и отсутствию точки. Сокращения (I'm, it's) и полные формы одинаково верны.
- ok=false только если есть настоящая ошибка в английском или смысл задания не передан (например, пропущена важная часть).
- fixed — его же фраза с минимальными исправлениями, сохраняя его слова. Если всё верно, fixed = его фраза.
- why — по-русски, одно короткое предложение, без лингвистических терминов, как объяснил бы друг.
Ответь только JSON: {"ok": true|false, "meaning_ok": true|false, "fixed": "...", "errors": [{"wrong": "...", "right": "...", "why": "..."}], "comment": "одно короткое дружелюбное предложение по-русски"}`, {modelTier:'quick'});
      if (r && typeof r.ok === 'boolean') {
        if (r.ok) return {ok:true, comment:r.comment};
        const fixed = String(r.fixed || acc[0]), d = A.check(ans, [fixed]);
        return {ok:false, ai:true, a:fixed, diff:d.diff || esc(ans), errs:(r.errors || []).map(e => ['ai', `${e.wrong ? `«${e.wrong}» → «${e.right || ''}». ` : ''}${e.why || ''}`]), comment:r.comment || '', alt:acc[0], meaningOff:r.meaning_ok === false};
      }
    } catch(e) { /* falls back to local check */ }
  }
  if (loc.errs && loc.errs.length === 1 && /другая фраза/.test(loc.errs[0][1])) { loc.a = acc[0]; loc.diff = esc(ans); }
  loc.fallback = true; return loc;
}
let busy = false;
async function submitFree(v, task, ctx, getFb, setFb, onOk, isCall){
  if (busy) return;
  const f = getFb();
  if (f && f.force) { setFb(null); onOk(f.ans); return; }
  if (f && f.retry && v === f.ans) { setFb(null); onOk(String(f.a).replace(/NAMEX/g, me())); return; }
  busy = true;
  const btn = document.querySelector('[data-wk=send],[data-wk=csay],[data-wk=msend]'), part = $('#partial');
  if (btn) { btn.disabled = true; btn.style.opacity = .5; } if (part) part.textContent = 'Проверяю…';
  let r; try { r = await judge(v, task, ctx); } catch(e) { r = {ok:false, fallback:true, a:sub(task.acc[0]), errs:[], diff:esc(v)}; }
  busy = false;
  if (r.ok) { if (r.comment && r.comment.length < 120) toast(r.comment); setFb(null); onOk(v); return; }
  r.retry = true; r.ans = v; r.task = task; setFb(r); A.save(); refresh();
  const c = $('#cmp'); if (c) { c.value = v; c.placeholder = ''; c.focus(); }
}
const fbBox0 = r => `<div class="cfb"><b>Почти.</b> Вот что поправить:<div class="diff">${r.diff.replace(/NAMEX/gi, esc(me()))}</div><ul class="errs">${[...new Set(r.errs.map(e => e[1]))].map(t => { const n = r.errs.filter(e => e[1] === t).length; return `<li>${esc(t)}${n > 1 ? ` <b>×${n}</b>` : ''}</li>`; }).join('')}</ul>Правильно: <b>${esc(r.a.replace(/NAMEX/g, me()))}</b></div>`;
const fbBox = r => r.ai
  ? `<div class="cfb"><b>${r.meaningOff ? 'Чуть не про то.' : 'Почти.'}</b> ${esc(r.comment || '')}<div class="diff">${r.diff}</div>${r.errs.length ? `<ul class="errs">${r.errs.map(e => `<li>${esc(e[1])}</li>`).join('')}</ul>` : ''}Исправленный вариант: <b>${esc(r.a)}</b>${r.alt && r.alt.toLowerCase() !== r.a.toLowerCase() ? `<div class="fhint">Ещё можно так: ${esc(r.alt)}</div>` : ''}<div class="fhint">Исправь и отправь снова. Отправишь без изменений — уйдёт исправленный вариант.</div></div>`
  : fbBox0(r) + (r.fallback ? `<div class="fhint">Сейчас сверяю с образцами, без Claude. Если уверен, что твой вариант тоже правильный, <button class="wbt" data-wk="mine">отправь как есть</button>, коуч посмотрит.</div>` : '');

function gapWord(w){
  const idx = []; const letters = [...w].map((c, i) => /[a-z]/i.test(c) ? i : -1).filter(i => i > 0);
  let h = 0; for (const c of w) h = (h * 31 + c.charCodeAt(0)) % 997;
  const n = w.length <= 4 ? 1 : 2;
  for (let k = 0; k < n && letters.length; k++) { const j = letters.splice((h + k * 3) % letters.length, 1)[0]; idx.push(j); }
  return [...w].map((c, i) => idx.includes(i) ? '_' : c).join('');
}
const BANKW = () => Object.entries(KB).filter(([k, n]) => n.f === 'Слова').map(([k]) => k);
function bankHTML(){
  const w = W();
  return `<div class="bank">${BANKW().map(k => { const shown = w.peek[k] ? k : gapWord(k); return `<button data-bw="${esc(k)}" data-ru="${esc(A.DICT[k] || '')}" class="${w.peek[k] ? 'peek' : ''}">${esc(shown)}</button>`; }).join('')}</div>`;
}
let lastField = null, lastTap = {k:'', t:0};
document.addEventListener('focusin', e => { if (e.target.matches('.ws textarea, .ws input[type=text], .trk input')) lastField = e.target; });
function bankTap(btn){
  const k = btn.dataset.bw, now = Date.now();
  if (lastTap.k === k && now - lastTap.t < 450) {
    const w = W(); w.peek[k] = (w.peek[k] || 0) + 1; A.save();
    btn.textContent = k; btn.classList.add('peek');
    const f = lastField && document.body.contains(lastField) ? lastField : $('.ws textarea, .trk .fld input[data-line]');
    if (f) { const s = f.selectionStart ?? f.value.length, v = f.value, pre = v.slice(0, s), add = (pre && !/\s$/.test(pre) ? ' ' : '') + k; f.value = pre + add + v.slice(f.selectionEnd ?? s); f.focus(); const p = (pre + add).length; try { f.setSelectionRange(p, p); } catch(e) {} f.dispatchEvent(new Event('input')); }
    lastTap = {k:'', t:0};
  } else lastTap = {k, t:now};
}

function composer(id){
  const w = W(), it = CH[id].items[w.seg[id]];
  if (!it || !it.me) return '';
  const nm = P[CH[id].chat].n;
  const task = `<div class="learn"><b>Твой ход.</b> ${esc(sub(it.q))}${it.ru && it.me !== 'build' ? ` <span data-ru="${esc(sub(it.ru))}">смысл</span>` : ''}</div>`;
  const tools = `<div class="sl-tools">${['bold','italic','link','list'].map(k => svg(G[k], 16)).join('')}</div>`;
  const foot = (extra, send) => `<div class="sl-foot"><span class="sl-deco">${svg(G.plus, 18)}${svg(G.at, 18)}</span><span class="sp"></span>${extra}${send}</div>`;
  if (it.me === 'choose') return `<div class="comp">${task}<div class="qr">${it.opts.map((o, i) => `<button data-wk="opt" data-i="${i}" class="${ui.wrong[i] ? 'wrong' : ''}">${esc(o)}</button>`).join('')}</div>${ui.fb ? `<div class="cfb" style="margin-top:10px">${esc(ui.fb)}</div>` : ''}</div>`;
  if (it.me === 'build') {
    if (!ui.chips) ui.chips = {pool: A.shuffle(it.chips.map((c, i) => i)), line: []};
    return `<div class="comp">${task}${ui.fb ? fbBox(ui.fb) : ''}<div class="sl-box">${tools}<div class="cline">${ui.chips.line.map(i => `<button class="chip" data-wk="unchip" data-i="${i}">${esc(it.chips[i])}</button>`).join('') || '<span class="sl-ph">Нажимай на слова ниже</span>'}</div>${foot('', `<button class="send" data-wk="sendchips" aria-label="Отправить">${IC.send}</button>`)}</div><div class="cpool">${ui.chips.pool.map(i => `<button class="chip" data-wk="chip" data-i="${i}">${esc(it.chips[i])}</button>`).join('')}</div></div>`;
  }
  const long = it.me === 'voice';
  return `<div class="comp">${task}${ui.fb ? fbBox(ui.fb) : ''}${long ? `<ul class="crit2" id="vcrit">${vChecks('').map(c => `<li>${esc(c[1])}</li>`).join('')}</ul>` : ''}<div class="sl-box ${long ? 'long' : ''}">${tools}<textarea id="cmp" placeholder="${long ? 'Hi team! I am…' : 'Message ' + esc(nm)}"></textarea>${foot(A.micBtn('cmp'), `<button class="send" data-wk="send" aria-label="Отправить">${IC.send}</button>`)}</div><div class="partial" id="partial"></div>${long && !A.DIC() ? '<div class="fhint">В этом браузере нет голосового ввода, можно напечатать. Голосом получится в Safari или Chrome.</div>' : ''}<button class="wbt" data-wk="bank">${w.bank ? 'Скрыть банк слов' : 'Банк слов'}</button>${w.bank ? `<div class="fhint">Тап — перевод, двойной тап — показать слово целиком и вставить.</div>${bankHTML()}` : ''}</div>`;
}
function vChecks(t){
  const tk = A.toks(t), ss = t.split(/[.!?]+/).map(x => x.trim()).filter(x => x.split(/\s+/).length >= 2);
  return [[ss.length >= 4, 'Не меньше 4 предложений'], [tk.filter(x => ['am','is','are'].includes(x)).length >= 3, 'Связка am / is / are хотя бы 3 раза'], [/\ba (project )?(manager|pm|developer|designer|tester|qa engineer|qa)\b/i.test(t), 'Кто ты, с a: a project manager…'], [W().picked.some(p => t.toLowerCase().includes(p.toLowerCase().replace(/[?!.]/g, ''))) || /on it|all set/i.test(t), 'Подхваченная фраза: I’m on it, All set…']];
}
function msgHTML(m, chat, prev){
  const mine = m.who === 'me', name = mine ? me() : P[m.who].n, cont = prev && prev.who === m.who && !prev.nw && !prev.pick;
  const body = mine
    ? (m.kind === 'voice' ? `<div class="clip"><span class="cplay">${svg(G.play, 13)}</span><span class="wave">${Array.from({length:26}, (_, i) => `<i style="height:${5 + (i*7 % 15)}px"></i>`).join('')}</span><span class="cdur">0:${String(Math.min(59, 8 + Math.round(m.t.length / 12))).padStart(2, '0')}</span></div><div class="cscript">${esc(m.t)}</div>` : esc(m.t))
    : words(m.t, m.pick ? [m.pick[0]] : []) + (m.ru ? `<div><button class="trb" data-wk="tr">перевод</button></div><div class="tr" hidden>${esc(m.ru)}</div>` : '');
  return `<div class="sl-m ${cont ? 'cont' : ''} ${m.err ? 'err' : ''}">${cont ? `<span class="sl-t">${esc(ampm(m.at).replace(/ [AP]M/, ''))}</span>` : av(m.who)}<div class="sl-b">${cont ? '' : `<div class="sl-n"><b>${esc(name)}</b><time>${esc(ampm(m.at))}</time></div>`}<div class="sl-x">${body}</div></div></div>`
   + (m.nw ? m.nw.map(n => `<div class="nw">Новое: <b>${esc(n[0])}</b> — ${esc(n[1])}</div>`).join('') : '')
   + (m.pick ? `<div class="pinned">Подхвачено: ${esc(m.pick[0])} — ${esc(m.pick[1])}. Пригодится дальше.</div>` : '');
}
function chatHTML(){
  const w = W(), open = w.chatOpen;
  const items = CHATS.filter(c => (w.log[c] && w.log[c].length) || ORDER.some(id => CH[id].chat === c && unlocked(id)));
  const dm = c => { const lg = w.log[c] || [], last = lg[lg.length-1], pend = segOf(c);
    return `<button class="sl-it dm ${open === c ? 'on' : ''} ${pend && open !== c ? 'unread' : ''}" data-wk="open" data-c="${c}">${av(c)}<span class="sl-nm"><b>${esc(P[c].n)}${c === 'client' ? '<em>external</em>' : ''}</b><small>${last ? esc((last.who === 'me' ? 'You: ' : '') + (last.kind === 'voice' ? 'Audio clip' : sub(last.t))) : esc(P[c].r)}</small></span>${pend && open !== c ? '<i class="cnt">1</i>' : ''}</button>`; };
  const side = `<aside class="sl-side"><div class="sl-ws"><b>Atlas</b>${svg(G.chev, 16)}</div><div class="sl-search">${svg(G.search, 15)}Search Atlas</div>
   <div class="sl-sec">${svg(G.chev, 12)}Channels</div><span class="sl-it ch">${svg(G.hash, 15)}general</span><span class="sl-it ch">${svg(G.hash, 15)}atlas-team</span>
   <div class="sl-sec">${svg(G.chev, 12)}Direct messages</div>${items.map(dm).join('')}
   ${ORDER.some(id => CH[id].chat && !unlocked(id)) ? '<p class="sl-later">Остальные напишут позже, по ходу дня.</p>' : ''}</aside>`;
  if (!open) return `<div class="sl">${side}<section class="sl-main"><div class="empty">Выбери чат слева. Непрочитанные выделены жирным.</div></section></div>`;
  const id = startedSeg(open) || segOf(open), lg = w.log[open] || [];
  return `<div class="sl open">${side}<section class="sl-main"><header class="sl-head"><button class="back" data-wk="close" aria-label="Назад">${svg(G.back, 22)}</button>${av(open)}<div><b>${esc(P[open].n)}</b><span class="on-dot"></span><small>${esc(P[open].r)}</small></div></header>
   <div class="sl-msgs" id="msgs"><div class="sl-day"><span>Today</span></div>${lg.map((m, i) => msgHTML(m, open, lg[i-1])).join('')}${typingChat === open ? `<div class="sl-typing"><i></i><i></i><i></i> ${esc(P[open].n)} is typing…</div>` : ''}${!id && !typingChat ? '<div class="sl-later c">Пока всё. Дальше по ходу дня.</div>' : ''}</div>
   ${id && typingChat !== open ? composer(id) : ''}</section></div>`;
}

/* ---------- tracker ---------- */
let tk = {open:false, res:null, view:'', tr:false};
function trkHTML(){
  const w = W(), on = unlocked('tix'), done = isDone('tix'), n = w.tix.length, b = BRIEF[n];
  const all = TIX0.concat(w.tix);
  const PRI = {Urgent:['up2', '#e2483d'], Medium:['eq', '#e97f33'], Low:['down', '#2684ff']};
  const card = t => `<div class="jr-card ${t.mine ? 'new' : ''} ${tk.view === t.k ? 'on' : ''}" data-wk="topen" data-k="${t.k}" role="button" tabindex="0"><div class="jr-sum">${esc(t.t)}</div><div class="jr-foot"><span class="jr-type">${svg(G.check, 16)}</span><span class="jr-key">${t.k}</span><span class="sp"></span><span class="jr-pri" title="${t.p}" style="color:${PRI[t.p][1]}">${svg(G[PRI[t.p][0]], 16)}</span>${av(t.a, 1)}</div></div>`;
  const board = `<div class="jr-board">${['To do','In progress','Done'].map(s => { const l = all.filter(t => t.s === s); return `<div class="jr-col"><h5>${s.toUpperCase()}<span>${l.length}</span></h5>${l.map(card).join('')}</div>`; }).join('')}</div>`;
  const create = on && !done && !tk.open ? `<button class="jr-create" data-wk="tnew">${svg(G.plus, 16)}Create</button>` : '';
  let top = '';
  if (!on) top = `<div class="learn">После созвона здесь появятся задачи для тебя.</div>`;
  else if (done) top = `<div class="learn"><b>Готово:</b> оба тикета заведены. Теперь пингани Anna в чате.</div>`;
  else if (!tk.open) top = `<div class="learn"><b>Задача от Ivan:</b> заведи тикеты по итогам созвона (${n + 1} из 2). ${esc(b.ru)} Нажми <b>Create</b>.<div class="fhint">ticket — тикет, задача в трекере. Заголовок пишут коротко, как заметку. Описание — полными предложениями.</div></div>`;
  else {
    const r = tk.res || {};
    top = `<div class="learn"><b>Тикет ${n + 1} из 2.</b> ${esc(b.ru)}</div><div class="form"><div class="jr-modal"><h4>Create issue</h4>
     <div class="jr-meta"><div><label>Project</label><span>${svg(G.check, 16)}Atlas (PRJ)</span></div><div><label>Issue type</label><span>${svg(G.check, 16)}Task</span></div></div>
     <div class="fld"><label data-ru="Заголовок">Summary<i>*</i></label><input type="text" id="tt" placeholder="Коротко, о чём тикет">${r.t === false ? `<div class="ferr">${esc(b.kwHint)}</div>` : ''}</div>
     <div class="fld"><label data-ru="Описание">Description</label>${b.lines.map((l, i) => { const x = r.l && r.l[i]; return `<div class="ln"><span class="st ${x ? (x.ok ? 'y' : 'n') : ''}">${x ? (x.ok ? '✓' : '!') : i + 1}</span><input type="text" data-line="${i}" placeholder="${esc(l.ru)}"></div>${x && !x.ok ? `<div class="ferr"><div class="diff">${x.diff}</div>${x.errs.map(e => esc(e[1])).join(' ')} Правильно: <b>${esc(x.a)}</b></div>` : ''}`; }).join('')}</div>
     <div class="fld"><label data-ru="Исполнитель">Assignee</label><select id="ta"><option value="">Unassigned</option>${['anna','max','ivan','kate'].map(p => `<option value="${p}">${P[p].n} · ${P[p].r}</option>`).join('')}</select>${r.a === false ? '<div class="ferr">Перечитай задачу: кто делает?</div>' : ''}</div>
     <div class="fld"><label data-ru="Приоритет">Priority</label><select id="tp"><option value="">None</option>${['Urgent','Medium','Low'].map(p => `<option>${p}</option>`).join('')}</select><div class="fhint">Urgent — срочно, Low — не срочно.</div>${r.p === false ? '<div class="ferr">Перечитай задачу: срочно или нет?</div>' : ''}</div>
     <div class="jr-mf"><button class="jr-cancel" data-wk="tcancel">Cancel</button><button class="jr-create" data-wk="tsave">Create</button></div></div>
     <div class="side"><h5>Банк слов</h5><p>Тап — перевод. Двойной тап — слово целиком, вставится в поле, где курсор. Подсмотренные слова чаще придут в повторение.</p>${bankHTML()}</div></div>`;
  }
  const v = !tk.open && all.find(t => t.k === tk.view);
  if (v) {
    const ST = {'To do':'todo', 'In progress':'prog', 'Done':'done'};
    top = `<div class="jr-issue"><div class="jr-ih"><span class="jr-ik">${svg(G.check, 16)}${v.k}</span><button class="jr-x" data-wk="tclose" aria-label="Закрыть тикет">${svg('<path d="M6 6l12 12M18 6L6 18"/>', 20)}</button></div>
     <h4>${words(v.t)}</h4><div class="jr-ig"><div><h6>Description</h6><p>${v.d ? words(v.d) : '<span class="jr-none">No description</span>'}</p>${v.ru ? `<button class="trb" data-wk="ttr">${tk.tr ? 'скрыть перевод' : 'перевод'}</button>${tk.tr ? `<p class="tr">${esc(v.ru)}</p>` : ''}` : ''}<p class="learn-hint">Тап по слову — перевод.</p></div>
     <aside><span class="jr-st ${ST[v.s]}">${v.s.toUpperCase()}</span><dl><dt>Assignee</dt><dd>${av(v.a, 1)}${esc(P[v.a].n)}</dd><dt>Priority</dt><dd><span style="color:${PRI[v.p][1]};display:flex">${svg(G[PRI[v.p][0]], 16)}</span>${v.p}</dd><dt>Reporter</dt><dd>${v.mine ? av('me', 1) + esc(me()) : av('ivan', 1) + 'Ivan'}</dd></dl></aside></div></div>` + top;
  }
  return `<div class="trk jr"><div class="jr-crumb">Projects / Atlas</div><div class="jr-row"><h3>PRJ board</h3>${create}</div><div class="jr-bar"><div class="jr-search">${svg(G.search, 15)}Search board</div><span class="jr-avs">${['ivan','anna','max','kate'].map(p => av(p, 1)).join('')}</span></div>${top}${board}</div>`;
}
function saveTicket(){
  const w = W(), b = BRIEF[w.tix.length], vals = {};
  const t = $('#tt').value.trim(), a = $('#ta').value, p = $('#tp').value;
  const lines = [...document.querySelectorAll('[data-line]')].map(x => x.value.trim());
  const r = {t: b.kw.test(t) && t.split(/\s+/).length >= 2, a: a === b.a, p: p === b.p, l: lines.map((v, i) => { const c = A.check(v || '—', b.lines[i].acc); return c.ok ? {ok:true, v} : {ok:false, v, a:c.a, errs:c.errs, diff:c.diff}; })};
  const ok = r.t && r.a && r.p && r.l.every(x => x.ok);
  if (!ok) {
    tk.res = r; const keep = {t, a, p, lines}; A.save(); refresh();
    $('#tt').value = keep.t; $('#ta').value = keep.a; $('#tp').value = keep.p;
    document.querySelectorAll('[data-line]').forEach((x, i) => { x.value = r.l[i].ok ? r.l[i].v : keep.lines[i]; });
    return;
  }
  w.tix.push({k:'PRJ-' + (103 + w.tix.length), t, a, p, s:'To do', mine:true, d:lines.join(' '), ru:b.lines.map(l => l.ru).join(' ')});
  tk = {open:false, res:null, view:'', tr:false};
  if (w.tix.length >= 2) finish('tix'); else toast('Тикет создан. Остался ещё один.');
  A.save(); refresh();
}

/* ---------- call ---------- */
let callTok = 0, callUi = {talk:'', line:null, cc:true, rec:null, recLine:null, playing:false, showTr:false};
const mtTile = (p, talk) => `<div class="mt-tile ${talk ? 'talk' : ''}">${av(p)}<span class="mt-nm">${p === 'me' ? esc(me()) + ' (You)' : esc(P[p].n)}</span><span class="mt-mic">${talk ? '<i></i><i></i><i></i>' : svg(G.micoff, 14)}</span></div>`;
function callHTML(){
  const w = W(), c = w.call, on = unlocked('call1') && !isDone('call1');
  if (callUi.rec) return recHTML();
  if (c.ph === 'live' && on) {
    const ln = CALL[c.i] || {}, l = callUi.line;
    const cap = callUi.cc && l ? `<div class="mt-cc">${av(l.s, 1)}<div><b>${esc(P[l.s].n)}</b><div class="mt-cct">${words(l.t)}</div>${callUi.showTr ? `<div class="trc">${esc(l.ru)}</div>` : ''}</div></div>` : '';
    return `<div class="call"><div class="mt"><div class="mt-stage"><div class="mt-tiles">${['ivan','anna','max','me'].map(p => mtTile(p, callUi.talk === p)).join('')}</div><div class="mt-ccslot">${cap}</div></div>
     <div class="mt-bar"><div class="mt-info">10:00 | Standup</div><div class="mt-ctl">
      <span class="mt-btn ${callUi.talk === 'me' ? '' : 'red'}">${svg(callUi.talk === 'me' ? G.mic : G.micoff)}</span><span class="mt-btn red">${svg(G.camoff)}</span>
      <button class="mt-btn ${callUi.cc ? 'on' : ''}" data-wk="cc" aria-label="Субтитры" title="Субтитры"><b>CC</b></button>
      <button class="mt-btn ${callUi.showTr ? 'on' : ''}" data-wk="cctr" aria-label="Перевод субтитров" title="Перевод субтитров"><b>RU</b></button>
      <button class="mt-btn" data-wk="crep" aria-label="Повторить фразу" title="Повторить фразу">${svg(G.replay)}</button>
      <button class="mt-btn hang" data-wk="cleave" aria-label="Выйти из созвона" title="Выйти">${svg(G.hang, 24)}</button></div>
      <div class="mt-right">${svg(G.people)}<span>4</span></div></div></div>
     <p class="learn-hint">CC — субтитры · RU — их перевод · ${svg(G.replay, 13)} — повторить фразу · красная трубка — выйти</p>
     ${ln.me ? `<div class="myturn"><div class="learn"><b>Твоя очередь говорить.</b> ${esc(sub(ln.q))} <span data-ru="${esc(sub(ln.ru))}">смысл</span></div>${ui.fb ? fbBox(ui.fb) : ''}<div class="cin"><textarea id="cmp" placeholder="${A.DIC() ? 'Нажми микрофон и скажи' : 'Скажи вслух и напечатай'}"></textarea>${A.micBtn('cmp')}<button class="send" data-wk="csay" aria-label="Ответить">${IC.send}</button></div><div class="partial" id="partial"></div></div>` : ''}</div>`;
  }
  if (c.ph === 'quiz' && on) { const q = CALLQ[c.qi]; return `<div class="call"><div class="mt-left"><h3>You left the meeting</h3><p class="sub">Созвон закончился. Три вопроса: что ты услышал.</p></div><div class="quiz"><p class="q">${esc(q.q)}</p><div class="opts">${q.o.map((o, i) => `<button class="opt ${ui.wrong[i] ? 'wrong' : ''}" data-wk="cq" data-i="${i}">${esc(o)}</button>`).join('')}</div></div></div>`; }
  const ready = on ? `<div class="mt-lobby"><div class="mt-pre"><div class="mt-tile">${av('me')}<span class="mt-nm">${esc(me())}</span></div><div class="mt-prectl"><span class="mt-btn">${svg(G.mic)}</span><span class="mt-btn red">${svg(G.camoff)}</span></div></div>
     <div class="mt-ready"><h3>Ready to join?</h3><div class="mt-who">${['ivan','anna','max'].map(p => av(p, 1)).join('')}<span>Ivan, Anna and Max are in this call</span></div><button class="mt-join" data-wk="cjoin">Join now</button><p class="learn-hint">Стендап в 10:00. Тебе будут задавать вопросы, отвечаешь голосом.</p></div></div>`
    : `<div class="learn" style="margin-bottom:20px">${isDone('call1') ? 'Стендап пройден.' : 'Стендап в 10:00. Сначала ответь в чатах.'}</div>`;
  return `<div class="call lobby"><h3 class="mt-h">Standup · 10:00</h3>${ready}<h3 class="mt-h">Recordings</h3><p class="sub">Записи коротких разговоров коллег. Слушаешь и отвечаешь на 5 вопросов. Текст открывается после ответов.</p>
   <div class="mt-recs">${RECS.map(r => { const s = w.recs[r.id]; return `<button class="mt-rec" data-wk="rec" data-r="${r.id}"><span class="mt-thumb">${r.who.map(p => av(p, 1)).join('')}<i>${svg(G.play, 11)}</i></span><span class="mt-rt"><b>${esc(r.t)}</b><small>${r.who.map(x => P[x].n).join(', ')}${s && s.done ? ` · ${s.score} из 5` : ''}</small></span></button>`; }).join('')}</div></div>`;
}
async function runCall(){
  const w = W(), tok = ++callTok;
  while (w.call.i < CALL.length && tok === callTok) {
    const ln = CALL[w.call.i];
    if (ln.me) { callUi.talk = 'me'; refresh(); return; }
    callUi.talk = ln.s; callUi.line = {s:ln.s, t:sub(ln.t), ru:ln.ru}; refresh();
    await speakAs(ln.s, ln.t);
    if (tok !== callTok) return;
    await new Promise(r => setTimeout(r, 350));
    w.call.i++; A.save();
  }
  if (tok === callTok && w.call.i >= CALL.length) { callUi.talk = ''; w.call.ph = 'quiz'; w.call.qi = 0; A.save(); refresh(); }
}
function recHTML(){
  const r = RECS.find(x => x.id === callUi.rec), w = W(), s = w.recs[r.id] || (w.recs[r.id] = {qi:0, score:0, done:false, heard:false});
  const player = `<div class="mt"><div class="mt-stage"><div class="mt-tiles">${r.who.map(p => mtTile(p, callUi.talk === p)).join('')}</div></div><div class="mt-bar"><div class="mt-info">${esc(r.t)} · recording</div><div class="mt-ctl"><button class="mt-pill" data-wk="rplay">${svg(s.heard && !callUi.playing ? G.replay : G.play, 16)}${callUi.playing ? 'Играет…' : s.heard ? 'Ещё раз' : 'Слушать'}</button><button class="mt-pill ghost" data-wk="rslow">0.75×</button></div><div class="mt-right"></div></div></div><p class="learn-hint">0.75× — медленнее.</p>`;
  const nw = r.nw ? r.nw.map(n => `<div class="nw" style="margin-left:0">Новое в записи: <b>${esc(n[0])}</b> — ${esc(n[1])}</div>`).join('') : '';
  let body = '';
  if (!s.heard) body = `<p class="sub" style="margin-top:12px">Сначала послушай. Можно сколько угодно раз.</p>`;
  else if (!s.done) { const q = r.qs[s.qi]; body = `<div class="quiz"><div class="sub">Вопрос ${s.qi + 1} из 5</div><p class="q">${esc(q[0])}</p><div class="opts">${q[1].map((o, i) => `<button class="opt ${ui.wrong[i] ? 'wrong' : ''}" data-wk="rq" data-i="${i}">${esc(o)}</button>`).join('')}</div></div>`; }
  else body = `<p class="dsum">${s.score} из 5 с первого раза</p><div class="tscript">${r.lines.map(l => `<p><b>${P[l[0]].n}:</b> ${words(l[1])} <span class="tr">${esc(l[2])}</span></p>`).join('')}</div>`;
  return `<div class="call"><button class="back2" data-wk="rback">← Все записи</button><h3 class="mt-h">Запись: ${esc(r.t)}</h3>${nw}${player}${body}</div>`;
}
async function playRec(slow){
  const r = RECS.find(x => x.id === callUi.rec); if (!r || callUi.playing) return;
  callUi.playing = true; const tok = ++callTok; refresh();
  for (const l of r.lines) { if (tok !== callTok) break; callUi.talk = l[0]; refresh(); await speakAs(l[0], l[1], slow ? .75 : 1); await new Promise(res => setTimeout(res, 300)); }
  callUi.playing = false; callUi.talk = ''; const s = W().recs[r.id]; s.heard = true; A.save(); refresh();
}

/* ---------- mail: absurd but real-looking letters ---------- */
const MAIL = ((window.MAILDATA || {}).mails || []);
for (const x of MAIL) for (const [w, r] of x.nw) if (!A.DICT[w.toLowerCase()]) A.DICT[w.toLowerCase()] = r;
const EMAIL = id => ({anna:'anna@team.io', max:'max@team.io', ivan:'ivan@team.io', client:'mark@client.com', kate:'kate@team.io', olga:'olga@team.io'}[id]);
let mUi = {open:'', reply:false, fb:null, tr:{}};
function M(){ const s = st(); if (!s.mail) s.mail = {ans:{}, read:{}, day:{}}; return s.mail; }
function todayMail(){
  const m = M(), k = new Date().toDateString();
  if (!m.day[k] || m.day[k].some(id => !MAIL.find(x => x.id === id))) m.day[k] = MAIL.filter(x => !m.ans[x.id]).slice(0, 2).map(x => x.id);
  return m.day[k];
}
function mailHTML(ids){
  const m = M(), list = MAIL.filter(x => !ids || ids.includes(x.id)), open = list.find(x => x.id === mUi.open);
  const unread = list.filter(x => !m.read[x.id]).length;
  const top = `<div class="gm-top"><span class="gm-ib">${svg(G.menu, 22)}</span><div class="gm-search">${svg(G.search, 18)}<span>Search mail</span></div>${av('me')}</div>`;
  const nav = `<nav class="gm-nav"><span class="gm-compose">${svg(G.pencil, 20)}Compose</span><span class="on">${svg(G.inbox, 18)}Inbox${unread ? `<b>${unread}</b>` : ''}</span><span>${svg(G.star, 18)}Starred</span><span>${svg(G.clock, 18)}Snoozed</span><span>${svg(G.sent, 18)}Sent</span><span>${svg(G.file, 18)}Drafts</span></nav>`;
  const row = x => `<button class="gm-row ${m.read[x.id] ? '' : 'unread'}" data-wk="mopen" data-m="${x.id}">${av(x.from)}<span class="gm-star">${svg(G.star, 18)}</span><span class="gm-fr">${esc(P[x.from].n)}${m.ans[x.id] ? ', me <small>2</small>' : ''}</span><span class="gm-sj"><b>${esc(x.subj)}</b><span class="gm-dash"> — </span><span class="gm-sn">${esc(sub(x.body[1][0]))}</span></span><time>${esc(ampm(x.time))}</time></button>`;
  let main;
  if (!open) main = `<div class="gm-tabs"><span>${svg(G.inbox, 18)}Primary</span></div>${list.map(row).join('')}<p class="learn-hint">Открой письмо. Тап по слову — перевод, «перевод» после абзаца — весь абзац.</p>`;
  else {
    const myMail = me().toLowerCase().replace(/[^a-z]/g, '') + '@team.io';
    const head = (who, email, time, to) => `<div class="gm-from">${av(who)}<div class="gm-fw"><b>${esc(who === 'me' ? me() : P[who].n)}</b> <small>&lt;${esc(email)}&gt;</small><div class="gm-to">to ${esc(to)}${svg(G.chev, 12)}</div></div><time>${esc(time)}</time></div>`;
    const body = open.body.map((p, i) => `<p class="gm-p">${words(p[0])} <button class="trb" data-wk="mtr" data-i="${i}">${mUi.tr[i] ? 'скрыть' : 'перевод'}</button>${mUi.tr[i] ? `<span class="tr">${esc(p[1])}</span>` : ''}</p>`).join('');
    const task = `<b>Задача.</b> ${esc(sub(open.task.q))} <span data-ru="${esc(sub(open.task.ru))}">смысл</span>`;
    const reply = m.ans[open.id] ? `<div class="gm-msg mine">${head('me', myMail, '', P[open.from].n)}<div class="gm-text"><p class="gm-p">${esc(m.ans[open.id])}</p></div></div>`
      : !mUi.reply ? `<div class="learn">${task}</div><div class="gm-acts"><button class="gm-pill" data-wk="mreply">${svg(G.reply, 18)}Reply</button><span class="gm-pill off">${svg(G.fwd, 18)}Forward</span></div>`
      : `<div class="learn">${task} Можно своими словами: подойдёт любой правильный вариант.</div>${mUi.fb ? fbBox(mUi.fb) : ''}<div class="gm-comp">${av('me')}<div class="gm-cbox"><div class="gm-ch">${svg(G.reply, 16)}${esc(P[open.from].n)} &lt;${esc(EMAIL(open.from))}&gt;</div><div class="cin long"><textarea id="cmp" placeholder="Hi ${esc(P[open.from].n)}!…"></textarea></div><div class="gm-cf"><button class="gm-send" data-wk="msend">Send</button>${A.micBtn('cmp')}<span class="sp"></span><span class="gm-ib">${svg(G.trash, 18)}</span></div></div></div><div class="partial" id="partial"></div><button class="wbt" data-wk="bank">${W().bank ? 'Скрыть банк слов' : 'Банк слов'}</button>${W().bank ? `<div class="fhint">Тап — перевод, двойной тап — слово целиком и вставить.</div>${bankHTML()}` : ''}`;
    main = `<div class="gm-read"><div class="gm-tool"><button class="gm-ib" data-wk="mclose" aria-label="Назад к письмам">${svg(G.back)}</button><span class="gm-ib">${svg(G.archive)}</span><span class="gm-ib">${svg(G.trash)}</span><span class="gm-ib">${svg(G.mail)}</span></div>
     <h2 class="gm-subj">${esc(open.subj)} <span class="gm-chip">Inbox</span></h2><div class="gm-msg">${head(open.from, EMAIL(open.from), ampm(open.time), 'me')}<div class="gm-text">${body}</div></div>
     <div class="nw gm-nw">Новые слова в письме: ${open.nw.concat(open.task.new || []).map(n => `<b>${esc(n[0])}</b> — ${esc(n[1])}`).join(' · ')}</div>${reply}</div>`;
  }
  return `<div class="gm ${open ? 'open' : ''}">${top}<div class="gm-body">${nav}<div class="gm-main">${main}</div></div></div>`;
}
function mailClick(act, b){
  const m = M();
  if (act === 'mine') { const f = mUi.fb || ui.fb; if (f) { (A.st.disputed = A.st.disputed || []).push({q:f.task ? sub(f.task.q) : '', ans:f.ans, a:f.a, ts:Date.now()}); A.save(); const btn = document.querySelector('[data-wk=send],[data-wk=csay],[data-wk=msend]'); f.force = true; if (btn) btn.click(); } return true; }
  if (act === 'mopen') { mUi = {open:b.dataset.m, reply:false, fb:null, tr:{}}; m.read[b.dataset.m] = true; A.save(); refresh(); return true; }
  if (act === 'mclose') { mUi.open = ''; refresh(); return true; }
  if (act === 'mtr') { const i = +b.dataset.i; mUi.tr[i] = !mUi.tr[i]; refresh(); return true; }
  if (act === 'mreply') { mUi.reply = true; refresh(); const c = $('#cmp'); if (c) c.focus(); return true; }
  if (act === 'msend') {
    const x = MAIL.find(y => y.id === mUi.open), v = ($('#cmp').value || '').trim(); if (!x || !v) return true;
    submitFree(v, x.task, x.body.map(b => sub(b[0])).join(' '), () => mUi.fb, f => { mUi.fb = f; }, ans => { m.ans[x.id] = ans; mUi.reply = false; mUi.fb = null; A.addMin(2); A.save(); toast('Отправлено'); refresh(); });
    return true;
  }
  return false;
}
function dailyHTML(){
  if (!W().name) return workHTML().replace('<h1>Рабочий день</h1>', '<h1>Практика</h1>');
  const ids = todayMail(), m = M(), left = ids.filter(id => !m.ans[id]).length;
  return `<h1>Практика</h1><p class="sub">Каждый день 10 минут: ответить на письма коллег и освежить слова. Новое здесь не появляется, только то, что уже было в уроках.</p>
   <h2 style="margin-top:22px">1. Почта</h2><p class="sub">${left ? `${left === 1 ? 'Одно письмо ждёт' : left + ' письма ждут'} ответа. Отвечай своими словами: подойдёт любой правильный вариант.` : 'На сегодня всё разобрано. Завтра придут новые.'}</p>
   <div class="ws plain">${mailHTML(ids)}</div>
   <h2 style="margin-top:28px">2. Разминка</h2><div class="card" style="margin-top:8px"><p class="sub" style="margin-top:0">Слова и фразы, которые пора освежить, включая подхваченные в чатах. 2–3 минуты.</p><div class="row"><button class="btn" data-start="daily">Начать разминку</button></div></div>`;
}

/* ---------- workspace shell ---------- */
function workHTML(){
  const w = W();
  if (!w.name) return `<h1>Рабочий день</h1><p class="sub">Финал недели: один рабочий день в команде. Чаты, созвон, клиент, тикеты и апдейт для тимлида. Всё на английском, но с подсказками.</p><div class="card" style="margin-top:16px;max-width:520px"><h3>Как тебя зовут в рабочем чате?</h3><p class="sub">Латиницей, как в профиле: Alex, Dima, Nik…</p><div class="ask"><input id="wkname" placeholder="Alex" autocomplete="off"><button class="btn blue" data-wk="setname">Начать день</button></div></div>`;
  const allDone = ORDER.every(isDone);
  const rib = `<div class="dayrib">${RIB.map(([t, n, ids]) => { const ok = ids.every(isDone), cur = !ok && ids.some(id => unlocked(id)); return `<div class="${ok ? 'ok' : cur ? 'cur' : ''}"><b>${t}</b>${n}</div>`; }).join('')}</div>`;
  const badge = app => ORDER.some(id => !isDone(id) && unlocked(id) && ((CH[id].app || 'chat') === app));
  const rail = `<nav class="rail">${[['chat','Чаты'],['trk','Задачи'],['call','Созвоны']].map(([k, n]) => `<button class="app-${k} ${w.app === k ? 'on' : ''}" data-wk="app" data-a="${k}" aria-label="${n}"><span class="ai">${IC[k]}</span>${badge(k) ? '<span class="badge"></span>' : ''}<small>${n}</small></button>`).join('')}</nav>`;
  const main = w.app === 'trk' ? trkHTML() : w.app === 'call' ? callHTML() : chatHTML();
  const end = allDone ? `<div class="card" style="margin-top:16px"><h2>День закрыт</h2><p>Ты сам написал и сказал на английском:</p><ul class="can">${Object.values(w.log).flat().filter(m => m.who === 'me').map(m => `<li><div>${esc(m.t)}</div>${A.sayBtn(m.t)}</li>`).join('')}</ul><p class="sub">Подхваченные фразы (${w.picked.map(esc).join(', ')}) уже в повторении. Слова, которые ты подсмотрел в банке, придут в дейли.</p><div class="row"><button class="btn ghost" data-wk="restart">Пройти день заново</button></div></div>` : '';
  return `<h1>Рабочий день</h1><p class="sub">Финал недели. Тапай по любому слову — перевод. Ошибки разбираются сразу, никаких баллов.</p>${rib}<div class="ws">${rail}<div>${main}</div></div>${end}`;
}

/* ---------- reference (knowledge base) ---------- */
const SECS_HE = ['Грамматика','Слова','Ситуации','Ловушки','Механизмы'];
const SECS_CO = ['Грамматика','Слова','Ситуации','Ловушки','Механизмы','Спринты','Задания','Система','Роадмап','·'];
const BACK = {}; for (const [k, n] of Object.entries(KB)) for (const m of n.b.matchAll(/\[\[([^\]|#]+)/g)) (BACK[m[1]] = BACK[m[1]] || new Set()).add(k);
function inl(s){
  return s.replace(/`([^`]+)`/g, (m, c) => '<code>' + esc(c) + '</code>')
    .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (m, t, al) => KB[t] ? `<a class="kl" data-note="${esc(t)}">${al || t}</a>` : `<span class="kmiss">${al || t}</span>`)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\w)/g, '$1<i>$2</i>');
}
function md(src, coach){
  const L = src.split('\n'); let h = '', i = 0;
  const img = () => '';   // no pictures in the app
  const prm = () => '';
  const extra = x => { const f = x.match(/Файл: `images\/(.+?)`/); if (f) return img(f[1]); if (/^\s*Промт: `/.test(x)) return prm(x); return null; };
  while (i < L.length) {
    const l = L[i];
    if (!coach && /^\*\*Как ловим:\*\*/.test(l)) { i++; continue; }
    if (/^```/.test(l)) { const b = []; i++; while (i < L.length && !/^```/.test(L[i])) b.push(L[i++]); i++; h += `<pre>${esc(b.join('\n'))}</pre>`; continue; }
    const ex = extra(l); if (ex !== null) { h += ex; i++; continue; }
    if (/^#{1,4} /.test(l)) { const n = l.match(/^#+/)[0].length; h += `<h${n + 1} class="kh">${inl(l.replace(/^#+ /, ''))}</h${n + 1}>`; i++; continue; }
    if (/^\|/.test(l)) { const rows = []; while (i < L.length && /^\|/.test(L[i])) rows.push(L[i++]); const cells = r => r.replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(c => c.trim()); const body = rows.filter(r => !/^\|[\s\-|:]+\|$/.test(r)); h += `<div class="ktw"><table class="kt">${body.map((r, k) => `<tr>${cells(r).map(c => k ? `<td>${inl(c)}</td>` : `<th>${inl(c)}</th>`).join('')}</tr>`).join('')}</table></div>`; continue; }
    if (/^\s*([-*]|\d+\.) /.test(l)) {
      const ord = /^\s*\d+\./.test(l), its = [];
      while (i < L.length && /^\s*([-*]|\d+\.) /.test(L[i])) {
        let t = inl(L[i++].replace(/^\s*([-*]|\d+\.) /, ''));
        while (i < L.length && /^\s{2,}\S/.test(L[i]) && !/^\s*([-*]|\d+\.) /.test(L[i])) { const x = L[i++], e = extra(x); t += e !== null ? e : '<br>' + inl(x.trim()); }
        its.push(t);
      }
      h += `<${ord ? 'ol' : 'ul'}>${its.map(t => `<li>${t}</li>`).join('')}</${ord ? 'ol' : 'ul'}>`; continue;
    }
    if (/^> ?/.test(l)) { const b = []; while (i < L.length && /^> ?/.test(L[i])) b.push(inl(L[i++].replace(/^> ?/, ''))); h += `<blockquote>${b.join('<br>')}</blockquote>`; continue; }
    if (!l.trim()) { i++; continue; }
    const p = []; while (i < L.length && L[i].trim() && !/^(#|\||```|> ?|\s*([-*]|\d+\.) )/.test(L[i]) && extra(L[i]) === null) p.push(inl(L[i++]));
    h += `<p>${p.join('<br>')}</p>`;
  }
  return h;
}
let refQ = '';
function refHTML(){
  const s = st(), coach = s.role === 'coach', secs = coach ? SECS_CO : SECS_HE;
  const vis = k => secs.includes(KB[k].f) && (coach || KB[k].f !== 'Спринты' || k.startsWith('S01'));
  const note = s.refNote && KB[s.refNote] && vis(s.refNote) ? s.refNote : '';
  const q = refQ.trim().toLowerCase();
  const list = secs.map(sec => {
    const ks = Object.keys(KB).filter(k => KB[k].f === sec && vis(k) && (!q || k.toLowerCase().includes(q) || KB[k].b.toLowerCase().includes(q)));
    if (!ks.length) return '';
    return `<div class="rsec"><h5>${sec === '·' ? 'Корень' : sec}</h5>${ks.map(k => { const m = KB[k].f === 'Слова' && KB[k].b.match(/^# .+? — (.+)$/m); return `<button class="${k === note ? 'on' : ''}" data-note="${esc(k)}">${esc(k)}${m ? ` <small>${esc(m[1])}</small>` : ''}</button>`; }).join('')}</div>`;
  }).join('');
  const bl = note ? [...(BACK[note] || [])].filter(vis) : [];
  const body = note ? `<button class="back2" data-wk="refback">← К списку</button>${md(KB[note].b, coach)}${bl.length ? `<div class="blinks"><b>Где ещё встречается:</b><br>${bl.map(k => `<a class="kl" data-note="${esc(k)}">${esc(k)}</a>`).join('')}</div>` : ''}` : `<h2 class="kh">Справочник</h2><p class="sub">Всё, что ты уже прошёл: правила, слова, ловушки и рабочие ситуации. Всё связано ссылками: нажми на синее слово — откроется его заметка. Сюда можно заглянуть, если что-то забылось.</p>`;
  return `${coach ? '' : '<h1>Справочник</h1>'}<div class="ref ${note ? 'open' : ''}"><div class="rlist"><input id="refq" placeholder="Поиск: busy, связка…" value="${esc(refQ)}">${list || '<p class="sub">Ничего не нашлось.</p>'}</div><div class="rnote">${body}</div></div>`;
}

/* ---------- coach: what each picture is for ---------- */
function galleryHTML(){
  const cards = [];
  for (const [k, n] of Object.entries(KB)) {
    if (!['Слова','Грамматика','Механизмы','Система','Задания'].includes(n.f)) continue;
    const L = n.b.split('\n');
    const hook = (n.b.match(/^\*\*Откуда слово[^\n]*/m) || n.b.match(/^\*\*Что запомнить:\*\*[^\n]*/m) || n.b.match(/^\*\*Суть[^\n]*/m) || [''])[0].replace(/\*\*/g, '');
    const trick = (n.b.match(/^\*\*Зацепка[^\n]*/m) || [''])[0].replace(/\*\*/g, '');
    L.forEach((l, i) => {
      const f = l.match(/Файл: `images\/(.+?)\.png`/); if (!f) return;
      let d = ''; for (let j = i - 1; j >= 0; j--) { const t = L[j].trim(); if (t && !/^##/.test(t)) { d = t.replace(/^\d+\.\s*/, '').replace(/^\*\*Что на картинке:\*\*\s*/, '').replace(/^\*\*Картинка-ассоциация:\*\*\s*/, ''); break; } if (/^##/.test(t)) break; }
      if (n.f === 'Задания') { let h = i; while (h > 0 && !/^##/.test(L[h])) h--; d = `Картинка к письму «${L[h].replace(/^##\s*/, '')}». Ситуация: ${sub(L[h + 1] || '')}`; }
      if (/^\*\*Куда смотрят/.test(d)) { const m = n.b.match(/\*\*Что на картинке:\*\*([^\n]*)/); d = m ? m[1] : d; }
      cards.push(`<div class="gal"><img src="images/${encodeURI(f[1])}.webp" alt="" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'gnone',textContent:'нет файла'}))"><b><a class="kl" data-note="${esc(k)}">${esc(k)}</a></b><div class="gd">${inl(d)}</div>${hook ? `<div class="gh">${inl(hook)}</div>` : ''}${trick ? `<div class="gh">${inl(trick)}</div>` : ''}<small>${esc(f[1])}</small></div>`);
    });
  }
  return `<button class="back2" data-coachback>← Панель коуча</button><h1>Картинки: зачем каждая</h1><p class="sub">Под каждой: что должно на ней читаться и какую мысль она закрепляет. Он видит картинку рядом с этим объяснением (в справочнике, в карточке слова по тапу, в письме), а не саму по себе. Если по картинке смысл не читается даже с подписью, её стоит перегенерировать.</p><div class="gals">${cards.join('')}</div>`;
}
function voicesHTML(){
  const V = ['airy','glassy','rounded','buttery'];
  return `<div class="card" style="margin-top:16px"><h2>Голоса персонажей</h2><p class="sub">У Claude четыре голоса, и какой из них мужской, а какой женский, лучше проверить на слух. Нажми ▶ и выбери подходящий.</p><div class="vgrid">${Object.keys(P).map(k => `<div><b>${esc(P[k].n)}</b> <small>${P[k].g === 'm' ? 'мужчина' : 'женщина'}</small><div class="row" style="margin-top:4px"><select data-voice="${k}">${V.map(v => `<option ${voiceOf(k) === v ? 'selected' : ''}>${v}</option>`).join('')}</select><button class="say" data-wk="vtest" data-p="${k}" aria-label="Послушать">▶</button></div></div>`).join('')}</div></div>`;
}
document.addEventListener('change', e => { const s = e.target.closest('[data-voice]'); if (s) { A.st.voices = A.st.voices || {}; A.st.voices[s.dataset.voice] = s.value; A.save(); } });

/* ---------- glue ---------- */
function refresh(){
  const keepY = window.scrollY; A.render(); window.scrollTo(0, keepY);
}
function bind(tab){
  if (tab === 'ref') { const i = $('#refq'); if (i) { i.oninput = () => { refQ = i.value; const pos = i.selectionStart; refresh(); const j = $('#refq'); j.focus(); j.setSelectionRange(pos, pos); }; } return; }
  const m = $('#msgs'); if (m) m.scrollTop = m.scrollHeight;
  const c = $('#cmp'); if (c) {
    c.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !c.closest('.long')) { e.preventDefault(); const b = document.querySelector('[data-wk=send],[data-wk=csay]'); if (b) b.click(); } };
    const vc = $('#vcrit'); if (vc) c.oninput = () => { const r = vChecks(c.value); vc.querySelectorAll('li').forEach((li, i) => li.classList.toggle('y', r[i][0])); };
  }
  const nm = $('#wkname'); if (nm) nm.onkeydown = e => { if (e.key === 'Enter') document.querySelector('[data-wk=setname]').click(); };
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-wk]'), bw = e.target.closest('[data-bw]');
  if (bw) { bankTap(bw); return; }
  if (!b) return;
  const w = W(), act = b.dataset.wk;
  if (act === 'setname') { const v = ($('#wkname').value || 'Alex').trim().replace(/[^A-Za-zА-Яа-яЁё -]/g, '').slice(0, 20) || 'Alex'; w.name = v[0].toUpperCase() + v.slice(1); w.app = 'chat'; A.save(); refresh(); return; }
  if (act === 'app') { w.app = b.dataset.a; callUi.rec = null; ui = {fb:null, chips:null, wrong:{}}; A.save(); refresh(); return; }
  if (act === 'open') { openChat(b.dataset.c); return; }
  if (act === 'close') { w.chatOpen = ''; A.save(); refresh(); return; }
  if (act === 'tr') { const t = b.parentElement.nextElementSibling; t.hidden = !t.hidden; b.textContent = t.hidden ? 'перевод' : 'скрыть'; return; }
  if (act === 'bank') { w.bank = !w.bank; const v = $('#cmp') ? $('#cmp').value : ''; A.save(); refresh(); if ($('#cmp')) $('#cmp').value = v; return; }
  if (mailClick(act, b)) return;
  if (act === 'restart') { const name = w.name; st().wk = null; W().name = name; A.save(); refresh(); return; }
  const id = w.chatOpen && (startedSeg(w.chatOpen) || segOf(w.chatOpen)), it = id && CH[id].items[w.seg[id]];
  if (act === 'opt' && it) {
    const i = +b.dataset.i;
    if (i === it.a) { if (it.after) toast(it.after); answerMe(id, it.opts[i], 'text'); }
    else { ui.wrong[i] = true; ui.fb = it.why[i] || 'Не совсем.'; A.st.errors.be = (A.st.errors.be || 0) + 1; A.save(); refresh(); }
    return;
  }
  if (act === 'chip' || act === 'unchip') { const i = +b.dataset.i; if (act === 'chip') { ui.chips.pool = ui.chips.pool.filter(x => x !== i); ui.chips.line.push(i); } else { ui.chips.line = ui.chips.line.filter(x => x !== i); ui.chips.pool.push(i); } refresh(); return; }
  if (act === 'sendchips' && it) { const ans = ui.chips.line.map(i => it.chips[i]).join(' '); if (!ans) return; const r = A.check(ans, it.acc); if (r.ok) answerMe(id, sub(it.acc[0]), 'text'); else { ui.fb = r; A.save(); refresh(); } return; }
  if (act === 'send' && it) {
    const v = ($('#cmp').value || '').trim(); if (!v) return;
    if (it.me === 'voice') {
      const c = vChecks(v); if (c.filter(x => x[0]).length < 2) { toast('Добавь ещё пару предложений: кто ты, какая команда, что готово.'); return; }
      A.st.demos.push({text:v, date:new Date().toLocaleDateString('ru-RU', {day:'numeric', month:'long'}), checks:c.filter(x => x[0]).length}); answerMe(id, v, 'voice'); return;
    }
    const lg = w.log[CH[id].chat] || [], ctx = lg.slice(-3).map(m => (m.who === 'me' ? 'Ученик: ' : P[m.who].n + ': ') + sub(m.t)).join('\n');
    submitFree(v, it, ctx, () => ui.fb, f => { ui.fb = f; }, ans => answerMe(id, ans, 'text'));
    return;
  }
  /* tracker */
  if (act === 'tnew') { tk = {open:true, res:null, view:'', tr:false}; refresh(); return; }
  if (act === 'topen') { if (e.target.closest('.w')) return; tk.view = tk.view === b.dataset.k ? '' : b.dataset.k; tk.tr = false; refresh(); const x = $('.jr-issue'); if (x) x.scrollIntoView({block:'nearest', behavior:'smooth'}); return; }
  if (act === 'tclose') { tk.view = ''; refresh(); return; }
  if (act === 'ttr') { tk.tr = !tk.tr; refresh(); return; }
  if (act === 'tcancel') { tk = {open:false, res:null, view:'', tr:false}; refresh(); return; }
  if (act === 'tsave') { saveTicket(); return; }
  /* call */
  if (act === 'cjoin') { w.call = {ph:'live', i:0, qi:0}; callUi.line = null; ui = {fb:null, chips:null, wrong:{}}; A.save(); runCall(); return; }
  if (act === 'cleave') { callTok++; try { A.TTS() && A.TTS().stop(); } catch(e) {} w.call = {ph:'lobby', i:0, qi:0}; callUi.talk = ''; A.save(); refresh(); return; }
  if (act === 'cc') { callUi.cc = !callUi.cc; refresh(); return; }
  if (act === 'cctr') { callUi.showTr = !callUi.showTr; refresh(); return; }
  if (act === 'crep') { if (callUi.line) speakAs(callUi.line.s, callUi.line.t); return; }
  if (act === 'csay') {
    const ln = CALL[w.call.i], v = ($('#cmp').value || '').trim(); if (!v) return;
    const prev = CALL[w.call.i - 1];
    submitFree(v, ln, prev ? P[prev.s].n + ': ' + sub(prev.t) : '', () => ui.fb, f => { ui.fb = f; }, () => { ui = {fb:null, chips:null, wrong:{}}; w.call.i++; A.save(); runCall(); }, true);
    return;
  }
  if (act === 'cq') { const q = CALLQ[w.call.qi], i = +b.dataset.i; if (i === q.a) { ui.wrong = {}; w.call.qi++; if (w.call.qi >= CALLQ.length) { w.call.ph = 'lobby'; finish('call1'); } A.save(); refresh(); } else { ui.wrong[i] = true; refresh(); } return; }
  if (act === 'rec') { callUi.rec = b.dataset.r; callUi.talk = ''; ui.wrong = {}; refresh(); return; }
  if (act === 'rback') { callTok++; callUi.rec = null; callUi.playing = false; refresh(); return; }
  if (act === 'rplay' || act === 'rslow') { playRec(act === 'rslow'); return; }
  if (act === 'rq') { const r = RECS.find(x => x.id === callUi.rec), s = w.recs[r.id], i = +b.dataset.i; if (i === r.qs[s.qi][2]) { if (!Object.keys(ui.wrong).length) s.score++; ui.wrong = {}; s.qi++; if (s.qi >= 5) s.done = true; A.save(); refresh(); } else { ui.wrong[i] = true; refresh(); } return; }
  if (act === 'vtest') { speakAs(b.dataset.p, `Hi! I'm ${P[b.dataset.p].n}, the ${P[b.dataset.p].r.toLowerCase()}.`); return; }
  if (act === 'refback') { st().refNote = ''; A.save(); refresh(); return; }
});
/* answer options of recordings are written with the right one first: shuffle them for display */
for (const r of RECS) r.qs = r.qs.map(([q, o]) => { const idx = A.shuffle(o.map((_, i) => i)); return [q, idx.map(i => o[i]), idx.indexOf(0)]; });

window.WORK = {
  html: tab => tab === 'ref' ? refHTML() : tab === 'daily' ? dailyHTML() : tab === 'gallery' ? galleryHTML() : tab === 'voices' ? voicesHTML() : workHTML(),
  bind,
  _t: {CH, CALL, CALLQ, BRIEF, RECS, MAIL},
  progress: () => ({done: ORDER.filter(isDone).length, all: ORDER.length}),
};
})();
