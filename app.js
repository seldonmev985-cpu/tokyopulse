let izArea='All';
let frikiTag='All';
let freeTag='All';
let gaTag='All';
let seasonInterval=null;
let isHomeActive=false;
let glitchTimeout=null;
const REDUCED_MOTION=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const PLACES_COUNT=BARS.length+FRIKIS.length+FREE.length+TRIPS.length;
const PHRASES_COUNT=PHRASES_DATA.categories.reduce((s,c)=>s+c.phrases.length,0);
const CATEGORIES_COUNT=PHRASES_DATA.categories.length;
let audioCtx=null;

/* External apps linked from Tokyo Pulse */
const ROUTE_APP_URL='https://tokyo-route-travel.pages.dev/';
const STAMP_APP_URL='https://tokyostamp.pages.dev/';

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
/* I18N — interface language                                        */
/* Translates the app chrome (nav, home, search, AI, toasts).       */
/* Venue/content descriptions stay in English; the AI assistant     */
/* replies in the user's language automatically.                    */
/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const TP_LANGS=[
  {c:'en',n:'English',f:'🇬🇧'},
  {c:'es',n:'Español',f:'🇪🇸'},
  {c:'fr',n:'Français',f:'🇫🇷'},
  {c:'it',n:'Italiano',f:'🇮🇹'},
  {c:'ko',n:'한국어',f:'🇰🇷'},
  {c:'zh',n:'中文',f:'🇨🇳'}
];
/* A language picked by hand wins. Otherwise phones and tablets use their own language and computers English. */
let TP_LANG=(function(){
  const ok=c=>TP_LANGS.some(l=>l.c===c);
  try{const v=localStorage.getItem('tp_lang');if(ok(v))return v;}catch(e){}
  const phone=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
  if(!phone)return 'en';
  return [...(navigator.languages||[]),navigator.language||''].map(l=>l.slice(0,2).toLowerCase()).find(ok)||'en';
})();
const I18N={
en:{
 "nav.home":"Home","nav.search":"Search","nav.ai":"AI","nav.me":"Me",
 "h.explore":"Explore","h.explore.s":"Free · Trips · Islands",
 "h.learn":"Learn & Play","h.learn.s":"Quiz · Stories · Language",
 "h.getaround":"Get Around","h.getaround.s":"Metro · JR · Bike",
 "h.eat":"Eat & Drink","h.eat.s":"Frikis · Bars · Vegan",
 "h.manners":"Manners","h.manners.s":"Etiquette · Do's & Don'ts",
 "h.survival":"Survival Kit","h.survival.s":"Health · Disasters",
 "h.arts":"Arts & Culture","h.arts.s":"Museums · Gardens · Kabuki",
 "h.money":"Cash & Money","h.money.s":"ATMs · Exchange · Rates",
 "h.stamp":"Stamp Rally","h.stamp.s":"Collect digital stamps across Tokyo",
 "h.route":"Tokyo Route","h.route.s":"Metro & train directions across Tokyo",
 "g.stamp.d":"Collect digital stamps at spots all over Tokyo — how many can you get?",
 "search.ph":"Find bars, transport, free things...",
 "search.emptyT":"Search inside the app",
 "search.emptyS":"Bars, transport, free things, day trips…<br>Or tap a chip above to explore",
 "search.none":"No results for","search.try":"Try a shorter or different keyword","search.results":"Results",
 "ai.sub":"Your travel assistant","ai.ph":"Ask anything about Tokyo…",
 "ai.disc":"AI can make mistakes — double-check important details.",
 "ai.welcome":"Hey! I'm <b>TokyoPulse</b>, your guide to Tokyo 🗼 Food, trains, day trips, etiquette — fire away. Tokyo is the only city I know, but I know it <i>disturbingly</i> well 😏",
 "ai.s1":"Cheap beer in Shinjuku?","ai.s2":"How do I get to Mt Fuji?","ai.s3":"Plan me a 1-day itinerary","ai.s4":"Temple etiquette, quickly",
 "h.ai":"Tokyo AI","h.ai.s":"Ask me anything · Your 24/7 guide",
 "intro.replay":"Replay the opening","upd.msg":"New version available","upd.btn":"Update",
 "lang.choose":"Choose language"
},
es:{
 "nav.home":"Inicio","nav.search":"Buscar","nav.ai":"IA","nav.me":"Yo",
 "h.explore":"Explora","h.explore.s":"Gratis · Excursiones · Islas",
 "h.learn":"Aprende y juega","h.learn.s":"Quiz · Historias · Idioma",
 "h.getaround":"Muévete","h.getaround.s":"Metro · JR · Bici",
 "h.eat":"Come y bebe","h.eat.s":"Frikis · Bares · Vegano",
 "h.manners":"Modales","h.manners.s":"Etiqueta · Sí y no",
 "h.survival":"Kit de supervivencia","h.survival.s":"Salud · Emergencias",
 "h.arts":"Arte y cultura","h.arts.s":"Museos · Jardines · Kabuki",
 "h.money":"Dinero","h.money.s":"Cajeros · Cambio · Tasas",
 "h.stamp":"Stamp Rally","h.stamp.s":"Colecciona sellos digitales por Tokio",
 "h.route":"Tokyo Route","h.route.s":"Rutas en metro y tren por Tokio",
 "g.stamp.d":"Colecciona sellos digitales en sitios de todo Tokio. ¿Cuántos conseguirás?",
 "search.ph":"Busca bares, transporte, planes gratis…",
 "search.emptyT":"Busca dentro de la app",
 "search.emptyS":"Bares, transporte, planes gratis…<br>O toca un chip para explorar",
 "search.none":"Sin resultados para","search.try":"Prueba con otra palabra","search.results":"Resultados",
 "ai.sub":"Tu asistente de viaje","ai.ph":"Pregunta lo que quieras sobre Tokio…",
 "ai.disc":"La IA puede equivocarse — verifica los detalles importantes.",
 "ai.welcome":"¡Hola! Soy <b>TokyoPulse</b>, tu guía de Tokio 🗼 Comida, trenes, excursiones, modales… dispara. Tokio es lo único que sé, pero lo sé <i>preocupantemente</i> bien 😏",
 "ai.s1":"¿Cerveza barata en Shinjuku?","ai.s2":"¿Cómo llego al Monte Fuji?","ai.s3":"Planifícame un día","ai.s4":"Modales en los templos",
 "h.ai":"Tokyo AI","h.ai.s":"Pregúntame lo que sea · Tu guía 24/7",
 "intro.replay":"Repetir la intro","upd.msg":"Nueva versión disponible","upd.btn":"Actualizar",
 "lang.choose":"Elige idioma"
},
fr:{
 "nav.home":"Accueil","nav.search":"Recherche","nav.ai":"IA","nav.me":"Moi",
 "h.explore":"Explorer","h.explore.s":"Gratuit · Excursions · Îles",
 "h.learn":"Apprendre & jouer","h.learn.s":"Quiz · Histoires · Langue",
 "h.getaround":"Se déplacer","h.getaround.s":"Métro · JR · Vélo",
 "h.eat":"Manger & boire","h.eat.s":"Insolites · Bars · Vegan",
 "h.manners":"Étiquette","h.manners.s":"Codes · À faire ou non",
 "h.survival":"Kit de survie","h.survival.s":"Santé · Urgences",
 "h.arts":"Arts & culture","h.arts.s":"Musées · Jardins · Kabuki",
 "h.money":"Argent","h.money.s":"DAB · Change · Taux",
 "h.stamp":"Stamp Rally","h.stamp.s":"Collectionnez des tampons numériques à Tokyo",
 "h.route":"Tokyo Route","h.route.s":"Itinéraires en métro et train dans Tokyo",
 "g.stamp.d":"Collectionnez des tampons numériques partout dans Tokyo — combien en aurez-vous ?",
 "search.ph":"Bars, transports, plans gratuits…",
 "search.emptyT":"Recherchez dans l'app",
 "search.emptyS":"Bars, transports, plans gratuits…<br>Ou touchez une puce pour explorer",
 "search.none":"Aucun résultat pour","search.try":"Essayez un autre mot-clé","search.results":"Résultats",
 "ai.sub":"Votre assistant de voyage","ai.ph":"Demandez tout sur Tokyo…",
 "ai.disc":"L'IA peut se tromper — vérifiez les détails importants.",
 "ai.welcome":"Salut ! Je suis <b>TokyoPulse</b>, votre guide de Tokyo 🗼 Cuisine, trains, excursions, savoir-vivre — allez-y. Tokyo est tout ce que je connais, mais je la connais <i>beaucoup trop</i> bien 😏",
 "ai.s1":"Bière pas chère à Shinjuku ?","ai.s2":"Comment aller au Mont Fuji ?","ai.s3":"Planifie-moi une journée","ai.s4":"Étiquette dans les temples",
 "h.ai":"Tokyo AI","h.ai.s":"Posez vos questions · Guide 24h/24",
 "intro.replay":"Revoir l'intro","upd.msg":"Nouvelle version disponible","upd.btn":"Mettre à jour",
 "lang.choose":"Choisir la langue"
},
it:{
 "nav.home":"Home","nav.search":"Cerca","nav.ai":"IA","nav.me":"Io",
 "h.explore":"Esplora","h.explore.s":"Gratis · Gite · Isole",
 "h.learn":"Impara e gioca","h.learn.s":"Quiz · Storie · Lingua",
 "h.getaround":"Spostarsi","h.getaround.s":"Metro · JR · Bici",
 "h.eat":"Mangia e bevi","h.eat.s":"Friki · Bar · Vegano",
 "h.manners":"Galateo","h.manners.s":"Regole · Sì e no",
 "h.survival":"Kit di sopravvivenza","h.survival.s":"Salute · Emergenze",
 "h.arts":"Arte e cultura","h.arts.s":"Musei · Giardini · Kabuki",
 "h.money":"Soldi","h.money.s":"Bancomat · Cambio · Tassi",
 "h.stamp":"Stamp Rally","h.stamp.s":"Colleziona timbri digitali per Tokyo",
 "h.route":"Tokyo Route","h.route.s":"Percorsi in metro e treno per Tokyo",
 "g.stamp.d":"Colleziona timbri digitali in tutta Tokyo — quanti riuscirai a ottenerne?",
 "search.ph":"Cerca bar, trasporti, cose gratis…",
 "search.emptyT":"Cerca nell'app",
 "search.emptyS":"Bar, trasporti, cose gratis…<br>O tocca un chip per esplorare",
 "search.none":"Nessun risultato per","search.try":"Prova un'altra parola","search.results":"Risultati",
 "ai.sub":"Il tuo assistente di viaggio","ai.ph":"Chiedi qualsiasi cosa su Tokyo…",
 "ai.disc":"L'IA può sbagliare — verifica i dettagli importanti.",
 "ai.welcome":"Ciao! Sono <b>TokyoPulse</b>, la tua guida di Tokyo 🗼 Cibo, treni, gite, galateo — spara pure. Tokyo è l'unica cosa che so, ma la so <i>fin troppo</i> bene 😏",
 "ai.s1":"Birra economica a Shinjuku?","ai.s2":"Come arrivo al Monte Fuji?","ai.s3":"Pianificami una giornata","ai.s4":"Galateo nei templi",
 "h.ai":"Tokyo AI","h.ai.s":"Chiedimi qualsiasi cosa · Guida 24/7",
 "intro.replay":"Rivedi l'intro","upd.msg":"Nuova versione disponibile","upd.btn":"Aggiorna",
 "lang.choose":"Scegli la lingua"
},
ko:{
 "nav.home":"홈","nav.search":"검색","nav.ai":"AI","nav.me":"나",
 "h.explore":"둘러보기","h.explore.s":"무료 · 당일치기 · 섬",
 "h.learn":"배우고 놀기","h.learn.s":"퀴즈 · 이야기 · 언어",
 "h.getaround":"교통","h.getaround.s":"지하철 · JR · 자전거",
 "h.eat":"먹고 마시기","h.eat.s":"이색 · 바 · 비건",
 "h.manners":"매너","h.manners.s":"에티켓 · 주의사항",
 "h.survival":"서바이벌 키트","h.survival.s":"건강 · 재난",
 "h.arts":"예술과 문화","h.arts.s":"박물관 · 정원 · 가부키",
 "h.money":"현금과 돈","h.money.s":"ATM · 환전 · 환율",
 "h.stamp":"스탬프 랠리","h.stamp.s":"도쿄 곳곳에서 디지털 스탬프 수집",
 "h.route":"Tokyo Route","h.route.s":"도쿄 지하철·전철 경로 검색",
 "g.stamp.d":"도쿄 곳곳에서 디지털 스탬프를 모아 보세요 — 몇 개나 모을 수 있을까요?",
 "search.ph":"바, 교통, 무료 명소 검색…",
 "search.emptyT":"앱에서 검색하세요",
 "search.emptyS":"바, 교통, 무료 명소, 당일치기…<br>또는 위의 칩을 눌러 탐색",
 "search.none":"검색 결과 없음:","search.try":"다른 키워드를 시도해 보세요","search.results":"결과",
 "ai.sub":"당신의 여행 도우미","ai.ph":"도쿄에 대해 무엇이든 물어보세요…",
 "ai.disc":"AI는 실수할 수 있어요 — 중요한 내용은 꼭 확인하세요.",
 "ai.welcome":"안녕하세요! 도쿄 가이드 <b>TokyoPulse</b>입니다 🗼 맛집, 전철, 근교 여행, 예절 — 뭐든 물어보세요. 제가 아는 건 도쿄뿐이지만, <i>지나칠 정도로</i> 잘 압니다 😏",
 "ai.s1":"신주쿠 싼 맥주는?","ai.s2":"후지산에 어떻게 가나요?","ai.s3":"하루 일정 짜줘","ai.s4":"사원 예절 알려줘",
 "h.ai":"Tokyo AI","h.ai.s":"무엇이든 물어보세요 · 24시간 가이드",
 "intro.replay":"인트로 다시 보기","upd.msg":"새 버전이 있어요","upd.btn":"업데이트",
 "lang.choose":"언어 선택"
},
zh:{
 "nav.home":"首页","nav.search":"搜索","nav.ai":"AI","nav.me":"我的",
 "h.explore":"探索","h.explore.s":"免费 · 一日游 · 海岛",
 "h.learn":"学与玩","h.learn.s":"测验 · 故事 · 语言",
 "h.getaround":"交通出行","h.getaround.s":"地铁 · JR · 单车",
 "h.eat":"吃喝","h.eat.s":"主题 · 酒吧 · 素食",
 "h.manners":"礼仪","h.manners.s":"礼节 · 注意事项",
 "h.survival":"生存指南","h.survival.s":"健康 · 灾害",
 "h.arts":"艺术文化","h.arts.s":"博物馆 · 庭园 · 歌舞伎",
 "h.money":"现金货币","h.money.s":"ATM · 兑换 · 汇率",
 "h.stamp":"集章之旅","h.stamp.s":"在东京收集数字印章",
 "h.route":"Tokyo Route","h.route.s":"东京地铁和电车路线查询",
 "g.stamp.d":"在东京各地收集数字印章——你能集到多少个？",
 "search.ph":"搜索酒吧、交通、免费景点…",
 "search.emptyT":"在应用内搜索",
 "search.emptyS":"酒吧、交通、免费景点、一日游…<br>或点击上方标签探索",
 "search.none":"没有找到:","search.try":"换个关键词试试","search.results":"结果",
 "ai.sub":"你的旅行助手","ai.ph":"关于东京,随便问…",
 "ai.disc":"AI 可能会出错——重要信息请再核实。",
 "ai.welcome":"你好！我是你的东京向导 <b>TokyoPulse</b> 🗼 美食、电车、近郊一日游、礼仪——尽管问。我只懂东京，但懂得<i>有点过分</i> 😏",
 "ai.s1":"新宿哪里啤酒便宜？","ai.s2":"怎么去富士山？","ai.s3":"帮我规划一天","ai.s4":"寺庙礼仪速成",
 "h.ai":"Tokyo AI","h.ai.s":"随便问 · 24小时向导",
 "intro.replay":"重播开场动画","upd.msg":"有新版本","upd.btn":"更新",
 "lang.choose":"选择语言"
}
};
function t(k){const d=I18N[TP_LANG]||I18N.en;return (d&&d[k])||I18N.en[k]||k;}
function applyNavLabels(){
  const m={'n-home':'nav.home','n-search':'nav.search','n-ai':'nav.ai','n-me':'nav.me'};
  Object.keys(m).forEach(id=>{const el=document.querySelector('#'+id+' span');if(el)el.textContent=t(m[id]);});
}
/* The last screen the user opened, so switching language can repaint
   it in place. Set by the wrapper installed at the bottom of this file. */
let TP_LAST_VIEW=null;
function setLang(code){
  if(!TP_LANGS.some(l=>l.c===code))return;
  TP_LANG=code;
  try{localStorage.setItem('tp_lang',code);}catch(e){}
  // dictionaries are read live, nothing to invalidate
  SEARCH_INDEX=null;                    // rebuild so results match the new language
  tpApplyDataLang();                    // swap venue/trip/article text to the new language
  applyNavLabels();
  closeLangPop();
  if(typeof TP_LAST_VIEW==='function'){try{TP_LAST_VIEW();return;}catch(e){}}
  showHome();
}
function openLangPop(){
  closeLangPop();
  const wrap=document.createElement('div');
  wrap.id='langPop';
  wrap.className='lang-overlay';
  wrap.addEventListener('click',function(e){if(e.target===wrap)closeLangPop();});
  wrap.innerHTML=`<div class="lang-card"><div class="lang-title">${t('lang.choose')} <span class="lang-title-jp">言語</span></div>${TP_LANGS.map(l=>`<button class="lang-opt ${l.c===TP_LANG?'on':''}" onclick="setLang('${l.c}')"><span class="lang-flag">${l.f}</span><span>${l.n}</span>${l.c===TP_LANG?'<i class="ti ti-check"></i>':''}</button>`).join('')}</div>`;
  document.getElementById('app').appendChild(wrap);
}
function closeLangPop(){const e=document.getElementById('langPop');if(e)e.remove();}

/* Which season the home screen is dressed in. Tokyo's own calendar, not the
   astronomical one: cherry blossom when Tokyo blooms, red and yellow leaves
   through the whole of autumn, snow in deep winter, cranes over the warm
   months. (This used to make autumn November only, so the leaves — the best
   of the four — showed for 30 days a year and cranes flew the other 300.) */
function getSeason(){
  const d=new Date(), m=d.getMonth()+1, day=d.getDate();
  if((m===3&&day>=15)||(m===4&&day<=20))return 'sakura';   // 15 Mar - 20 Apr
  if(m>=10&&m<=11)return 'autumn';                          //  1 Oct -  5 Dec
  if(m===12&&day<=5)return 'autumn';
  if(m===12||m<=2)return 'snow';                            //  6 Dec - 28 Feb
  if(m===3&&day<15)return 'snow';
  return 'cranes';                                          // 21 Apr - 30 Sep
}
// "Late night" = the venue closes in the small hours. We read the CLOSING time of
// each range (the part after the dash) instead of substring-matching the whole
// string, which used to mislabel e.g. "11AM–11PM" (the "1AM" inside "11AM") and
// miss genuinely late closings like "6PM–1:30AM".
function isLate(t){
  if(!t)return false;
  return String(t).split(',').some(function(range){
    var parts=range.split(/[–—-]/);              // en/em dash or hyphen
    var close=parts[parts.length-1];             // last token = closing time
    var m=/(\d{1,2})(?::\d{2})?\s*AM/i.exec(close);
    if(!m)return false;
    var h=parseInt(m[1],10);
    return h===12||(h>=1&&h<=5);                 // closes between midnight and ~5AM
  });
}
function isClosed(t){return /closed/i.test(t);}
function escapeHtml(s){return String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}
function enhanceA11y(root){
  root.querySelectorAll('[onclick]').forEach(el=>{
    const t=el.tagName;
    if(t==='A'||t==='BUTTON'||t==='INPUT'||t==='TEXTAREA'||t==='SELECT')return;
    if(el.getAttribute('data-a11y')==='1')return;
    el.setAttribute('data-a11y','1');
    if(!el.hasAttribute('tabindex'))el.setAttribute('tabindex','0');
    if(!el.hasAttribute('role'))el.setAttribute('role','button');
  });
}
/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   CONTENT TRANSLATION LAYER
   Screens are built from English template literals and from the
   English data in data.js. Rather than threading a t() call through
   several hundred interpolations, we translate the DOM once it's
   painted: walk the text nodes and swap the ones whose full text
   matches an entry in i18n-content.js.

   Whole-node matching is what keeps it safe — a key like "Free" only
   fires when the node IS that label, never inside a sentence. Strings
   that share a node with something else (a badge like "Gothic · Ginza")
   go in `terms` instead, which does word-boundary replacement but only
   inside short nodes, so prose is never touched.
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const TP_SEP=/\s*·\s*/;
function tpNorm(x){return x.replace(/\s+/g,' ').trim();}

/* Resolve one standalone label: exact match first, then the regex patterns
   used for strings with numbers in them ("14 spots", "6 dos · 5 don'ts"). */
function tpLabel(str,d){
  const key=tpNorm(str);
  if(!key)return null;
  if(d.ui&&d.ui[key]!==undefined)return d.ui[key];
  // Tag words (filter chips, badges) live in `terms`; matching them here means
  // they only ever fire on a whole node, never spliced into a longer string.
  if(d.terms&&d.terms[key]!==undefined)return d.terms[key];
  if(d.patterns){
    for(let i=0;i<d.patterns.length;i++){
      const p=d.patterns[i];
      if(p[0].test(key))return key.replace(p[0],p[1]);
    }
  }
  return null;
}

function translateUI(root){
  if(typeof I18N_CONTENT==='undefined')return;
  const d=I18N_CONTENT[TP_LANG];
  if(!d||!root)return;

  /* PASS 1 — whole elements.
     Prose that contains inline <b> tags is shredded into a dozen text
     nodes, and translating those one by one would scramble the word
     order. So blocks like that are matched and replaced as complete
     HTML, which lets the translation put the bold bits wherever the
     target language needs them. */
  if(d.html){
    const els=root.querySelectorAll('p,li,div,span');
    for(let i=0;i<els.length;i++){
      const el=els[i];
      if(!el.children.length)continue;          // plain text handled in pass 2
      const key=tpNorm(el.innerHTML);
      if(key.length>600)continue;
      const hit=d.html[key];
      if(hit!==undefined)el.innerHTML=hit;
    }
  }

  /* PASS 2 — text nodes. */
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null);
  const nodes=[];
  let n;while(n=walker.nextNode())nodes.push(n);

  nodes.forEach(node=>{
    const raw=node.nodeValue;
    const key=tpNorm(raw);
    if(!key)return;

    // 2a. The node IS a label — the safe, primary path.
    const hit=tpLabel(key,d);
    if(hit!==null){node.nodeValue=raw.replace(key,hit);return;}

    // 2b. Meta lines like "Views · Shinjuku" or "Etiquette · Shrines · Onsen".
    //     Only nodes that actually contain "·" are eligible, and each segment
    //     must match a dictionary entry exactly. Anything unknown is left
    //     untouched, so place names inside a badge survive intact — and a
    //     name like "Ninja Experience Cafe" is never word-spliced, because
    //     it has no separator and so never reaches this branch at all.
    if(key.indexOf('·')<0||key.length>80)return;
    const parts=key.split(TP_SEP);
    if(parts.length<2)return;
    let changed=false;
    const out=parts.map(seg=>{
      const t=(d.terms&&d.terms[seg]!==undefined)?d.terms[seg]:tpLabel(seg,d);
      if(t!==null&&t!==undefined&&t!==seg){changed=true;return t;}
      return seg;
    });
    if(changed)node.nodeValue=raw.replace(key,out.join(' · '));
  });
}
function setScreen(html){if(window._ltTick){clearInterval(window._ltTick);window._ltTick=null;}const s=document.getElementById('screen');s.innerHTML=html;s.scrollTop=0;translateUI(s);enhanceA11y(s);}
function setNav(id){document.querySelectorAll('.ni').forEach(e=>e.classList.remove('active'));const el=document.getElementById(id);if(el)el.classList.add('active');}
// Activate any clickable (non-native) element with Enter / Space
document.addEventListener('keydown',function(e){
  if(e.key!=='Enter'&&e.key!==' '&&e.key!=='Spacebar')return;
  const el=document.activeElement;
  if(!el||!el.hasAttribute||!el.hasAttribute('onclick'))return;
  const t=el.tagName;
  if(t==='BUTTON'||t==='A'||t==='INPUT'||t==='TEXTAREA'||t==='SELECT')return;
  e.preventDefault();
  el.click();
});

function initAudio(){if(!audioCtx){try{audioCtx=new (window.AudioContext||window.webkitAudioContext)();}catch(e){return null;}}return audioCtx;}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
/* DIGITAL CORRUPT GLITCH SOUND */
/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function playGlitchSound(){
  const ctx=initAudio();
  if(!ctx)return;
  if(ctx.state==='suspended')ctx.resume();
  if(ctx.state!=='running')return;
  const now=ctx.currentTime;
  const dur=0.13;
  
  // Layer 1: BIT-CRUSHED noise (digital corruption)
  const bufSize=Math.floor(ctx.sampleRate*dur);
  const noiseBuf=ctx.createBuffer(1,bufSize,ctx.sampleRate);
  const data=noiseBuf.getChannelData(0);
  // Bit-crush: quantize values to simulate broken digital signal
  const bits=4; // very low resolution = "broken" sound
  const step=Math.pow(2,bits);
  for(let i=0;i<bufSize;i++){
    let v=(Math.random()*2-1)*0.5;
    // Sample-and-hold to simulate sample rate reduction
    if(i%6!==0)v=data[i-1]||v;
    // Quantize to bit-crush
    v=Math.round(v*step)/step;
    data[i]=v;
  }
  const noise=ctx.createBufferSource();
  noise.buffer=noiseBuf;
  
  // High-pass to add digital harshness
  const hpFilter=ctx.createBiquadFilter();
  hpFilter.type='highpass';
  hpFilter.frequency.value=400;
  hpFilter.Q.value=2;
  
  const noiseGain=ctx.createGain();
  noiseGain.gain.setValueAtTime(0,now);
  noiseGain.gain.linearRampToValueAtTime(0.18,now+0.003);
  noiseGain.gain.linearRampToValueAtTime(0.05,now+0.04);
  noiseGain.gain.linearRampToValueAtTime(0.15,now+0.07);
  noiseGain.gain.exponentialRampToValueAtTime(0.001,now+dur);
  
  noise.connect(hpFilter);
  hpFilter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  
  // Layer 2: Square wave with rapid frequency stutters (data error beeps)
  const osc=ctx.createOscillator();
  osc.type='square';
  const oscGain=ctx.createGain();
  
  // Rapid frequency jumps - like digital data being corrupted
  const freqs=[1800,440,2200,180,1600,520,2800,80,1400];
  freqs.forEach((f,i)=>{osc.frequency.setValueAtTime(f,now+i*(dur/freqs.length));});
  
  oscGain.gain.setValueAtTime(0,now);
  oscGain.gain.linearRampToValueAtTime(0.07,now+0.002);
  oscGain.gain.exponentialRampToValueAtTime(0.001,now+dur);
  
  osc.connect(oscGain);
  oscGain.connect(ctx.destination);
  
  // Layer 3: Sub-bass thud with sharp pitch drop (data corruption / system error)
  const subOsc=ctx.createOscillator();
  subOsc.type='sawtooth';
  subOsc.frequency.setValueAtTime(140,now);
  subOsc.frequency.exponentialRampToValueAtTime(35,now+dur);
  
  // Distortion via WaveShaper for "corrupted" sound
  const shaper=ctx.createWaveShaper();
  const curve=new Float32Array(256);
  for(let i=0;i<256;i++){
    const x=(i/128)-1;
    curve[i]=Math.tanh(x*4); // soft clipping
  }
  shaper.curve=curve;
  
  const subGain=ctx.createGain();
  subGain.gain.setValueAtTime(0,now);
  subGain.gain.linearRampToValueAtTime(0.1,now+0.005);
  subGain.gain.exponentialRampToValueAtTime(0.001,now+dur);
  
  subOsc.connect(shaper);
  shaper.connect(subGain);
  subGain.connect(ctx.destination);
  
  // Layer 4: High-pitched digital "screech" (broken signal)
  const screech=ctx.createOscillator();
  screech.type='sawtooth';
  screech.frequency.setValueAtTime(3200,now);
  screech.frequency.setValueAtTime(2400,now+0.025);
  screech.frequency.setValueAtTime(4500,now+0.05);
  screech.frequency.setValueAtTime(1800,now+0.08);
  screech.frequency.setValueAtTime(3800,now+0.105);
  
  const screechGain=ctx.createGain();
  screechGain.gain.setValueAtTime(0,now);
  screechGain.gain.linearRampToValueAtTime(0.04,now+0.003);
  screechGain.gain.exponentialRampToValueAtTime(0.001,now+dur);
  
  screech.connect(screechGain);
  screechGain.connect(ctx.destination);
  
  noise.start(now);noise.stop(now+dur);
  osc.start(now);osc.stop(now+dur);
  subOsc.start(now);subOsc.stop(now+dur);
  screech.start(now);screech.stop(now+dur);
}

function triggerGlitch(){
  const pulseEl=document.querySelector('.h-title em');
  if(!pulseEl)return;
  pulseEl.classList.add('glitching');
  // sound removed — the glitch is now visual-only
  setTimeout(()=>{pulseEl.classList.remove('glitching');},340);
}

function startGlitchLoop(){
  if(REDUCED_MOTION)return;
  if(glitchTimeout)return;
  function scheduleNext(){
    if(!isHomeActive)return;
    // FASTER: 1.5-3 seconds (was 4-6.5)
    const delay=1500+Math.random()*1500;
    glitchTimeout=setTimeout(()=>{if(!isHomeActive)return;triggerGlitch();scheduleNext();},delay);
  }
  scheduleNext();
}

function stopGlitchLoop(){if(glitchTimeout){clearTimeout(glitchTimeout);glitchTimeout=null;}}

document.addEventListener('click',function initAudioOnce(){initAudio();if(audioCtx&&audioCtx.state==='suspended'){audioCtx.resume();}document.removeEventListener('click',initAudioOnce);},{once:true});
document.addEventListener('touchstart',function initAudioOnce(){initAudio();if(audioCtx&&audioCtx.state==='suspended'){audioCtx.resume();}document.removeEventListener('touchstart',initAudioOnce);},{once:true});

// Stop audio + glitches when tab loses visibility (mobile/desktop)
document.addEventListener('visibilitychange',function(){
  if(document.hidden){
    stopGlitchLoop();
    if(window.stopBg)window.stopBg();
    if(audioCtx&&audioCtx.state==='running'){audioCtx.suspend();}
  }else{
    if(isHomeActive){
      startGlitchLoop();
      if(window.startBg)window.startBg();
      if(audioCtx&&audioCtx.state==='suspended'){audioCtx.resume();}
    }
  }
});
// Also stop on page unload
window.addEventListener('pagehide',function(){stopGlitchLoop();if(window.stopBg)window.stopBg();if(audioCtx){audioCtx.close();audioCtx=null;}});
window.addEventListener('beforeunload',function(){stopGlitchLoop();if(audioCtx){try{audioCtx.close();}catch(e){}audioCtx=null;}});
window.addEventListener('blur',function(){stopGlitchLoop();if(window.stopBg)window.stopBg();if(audioCtx&&audioCtx.state==='running'){audioCtx.suspend();}});
window.addEventListener('focus',function(){if(isHomeActive){startGlitchLoop();if(window.startBg)window.startBg();if(audioCtx&&audioCtx.state==='suspended'){audioCtx.resume();}}});

function startSeasonalAnimation(){
  if(seasonInterval)return;
  isHomeActive=true;
  if(REDUCED_MOTION)return;
  if(window.startBg)window.startBg();
  const season=getSeason();
  const layer=document.querySelector('.season-layer');
  if(!layer)return;
  function sakuraSVG(size){return `<svg width="${size}" height="${size}" viewBox="0 0 20 20"><g fill="#ffb3d1"><path d="M10 4 Q11 7 10 10 Q9 7 10 4z" transform="rotate(0 10 10)"/><path d="M10 4 Q11 7 10 10 Q9 7 10 4z" transform="rotate(72 10 10)"/><path d="M10 4 Q11 7 10 10 Q9 7 10 4z" transform="rotate(144 10 10)"/><path d="M10 4 Q11 7 10 10 Q9 7 10 4z" transform="rotate(216 10 10)"/><path d="M10 4 Q11 7 10 10 Q9 7 10 4z" transform="rotate(288 10 10)"/><circle cx="10" cy="10" r="1.5" fill="#ffd9e6"/></g></svg>`;}
  function momijiSVG(size){const cols=['#ff4d4d','#ff7733','#ff9933'];const c=cols[Math.floor(Math.random()*cols.length)];return `<svg width="${size}" height="${size}" viewBox="0 0 20 20"><path d="M10 2 L11 6 L14 4 L13 8 L17 7 L14 11 L17 13 L13 13 L14 17 L11 14 L10 18 L9 14 L6 17 L7 13 L3 13 L6 11 L3 7 L7 8 L6 4 L9 6 z" fill="${c}"/></svg>`;}
  function ginkgoSVG(size){return `<svg width="${size}" height="${size}" viewBox="0 0 20 20"><path d="M10 16 Q4 10 6 6 Q10 2 14 6 Q16 10 10 16z" fill="#ffcc33"/><line x1="10" y1="16" x2="10" y2="19" stroke="#aa7700" stroke-width="0.6"/></svg>`;}
  function snowSVG(size){const o=0.75+Math.random()*0.25;return `<svg width="${size}" height="${size}" viewBox="0 0 20 20"><g stroke="#dff1ff" stroke-width="1.1" stroke-linecap="round" opacity="${o}"><line x1="10" y1="3" x2="10" y2="17"/><line x1="4" y1="6.5" x2="16" y2="13.5"/><line x1="4" y1="13.5" x2="16" y2="6.5"/><line x1="10" y1="5.5" x2="7.8" y2="7.4"/><line x1="10" y1="5.5" x2="12.2" y2="7.4"/><line x1="10" y1="14.5" x2="7.8" y2="12.6"/><line x1="10" y1="14.5" x2="12.2" y2="12.6"/></g><circle cx="10" cy="10" r="1.3" fill="#ffffff" opacity="${o}"/></svg>`;}
  function craneSVG(size){const rid=Math.floor(Math.random()*100000);return `<svg width="${size}" height="${size*0.6}" viewBox="0 0 100 60">
    <defs>
      <linearGradient id="cB${rid}" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="100%" stop-color="#c8c8d8"/>
      </linearGradient>
      <linearGradient id="cW${rid}" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="100%" stop-color="#d5d5e0"/>
      </linearGradient>
    </defs>
    <g stroke="#5a5a6a" stroke-width="0.8" stroke-linejoin="round" stroke-linecap="round">
      <!-- TAIL (triangular, pointing back-right) -->
      <path d="M75 30 L98 22 L92 30 L98 38 Z" fill="url(#cB${rid})"/>
      <line x1="78" y1="28" x2="93" y2="25" stroke="#9090a0" stroke-width="0.4"/>
      <line x1="78" y1="32" x2="93" y2="35" stroke="#9090a0" stroke-width="0.4"/>
      
      <!-- BODY (diamond/folded paper shape) -->
      <path d="M30 30 L50 22 L75 30 L50 38 Z" fill="url(#cB${rid})"/>
      <!-- Body fold lines -->
      <line x1="30" y1="30" x2="75" y2="30" stroke="#a0a0b0" stroke-width="0.4" opacity="0.7"/>
      <line x1="50" y1="22" x2="50" y2="38" stroke="#a0a0b0" stroke-width="0.4" opacity="0.7"/>
      
      <!-- LONG NECK extending forward-left (curved up then down) -->
      <path d="M30 30 Q22 24 18 20 Q14 16 10 14" stroke="#5a5a6a" stroke-width="1.5" fill="none"/>
      <!-- Neck thickness (white outline) -->
      <path d="M30 30 Q22 24 18 20 Q14 16 10 14 L12 11 L8 16 Z" fill="#ffffff" stroke="#7a7a8a" stroke-width="0.5"/>
      
      <!-- HEAD - small round head at front -->
      <circle cx="9" cy="13" r="3" fill="#ffffff" stroke="#5a5a6a" stroke-width="0.7"/>
      
      <!-- BEAK - pointing forward (left) -->
      <path d="M6 13 L1 11 L4 14 L1 15 Z" fill="#ff9933" stroke="#cc6600" stroke-width="0.4"/>
      
      <!-- RED CROWN spot on head (typical of Japanese cranes!) -->
      <ellipse cx="10" cy="10" rx="1.5" ry="1" fill="#dd2244"/>
      
      <!-- EYE -->
      <circle cx="10" cy="13" r="0.7" fill="#222"/>
      <circle cx="10.3" cy="12.7" r="0.2" fill="#fff"/>
      
      <!-- LEFT WING - extended UP and back (the iconic flying pose) -->
      <g class="wing">
        <!-- Main wing shape -->
        <path d="M50 22 Q55 5 70 2 Q82 4 78 18 Q72 14 65 16 Q58 18 50 22 Z" fill="url(#cW${rid})" stroke="#6a6a7a" stroke-width="0.6"/>
        <!-- Feather lines on wing -->
        <line x1="58" y1="10" x2="60" y2="20" stroke="#909098" stroke-width="0.5"/>
        <line x1="64" y1="6" x2="65" y2="18" stroke="#909098" stroke-width="0.5"/>
        <line x1="70" y1="4" x2="70" y2="16" stroke="#909098" stroke-width="0.5"/>
        <line x1="75" y1="6" x2="74" y2="16" stroke="#909098" stroke-width="0.5"/>
        <!-- Wing tip highlights -->
        <path d="M70 2 L78 6 M65 4 L73 8" stroke="#ffffff" stroke-width="0.4" opacity="0.7"/>
      </g>
      
      <!-- RIGHT WING - extended DOWN (other wing visible from this angle, smaller) -->
      <g class="wing-bottom" style="opacity:0.7">
        <path d="M50 38 Q55 50 65 52 Q70 50 65 42 Q58 42 50 38 Z" fill="#e8e8f0" stroke="#7a7a8a" stroke-width="0.5"/>
        <line x1="56" y1="42" x2="58" y2="48" stroke="#a0a0b0" stroke-width="0.4"/>
        <line x1="60" y1="44" x2="62" y2="49" stroke="#a0a0b0" stroke-width="0.4"/>
      </g>
      
      <!-- Subtle paper highlights -->
      <line x1="40" y1="28" x2="65" y2="28" stroke="#ffffff" stroke-width="0.4" opacity="0.5"/>
      <line x1="20" y1="22" x2="28" y2="26" stroke="#ffffff" stroke-width="0.4" opacity="0.5"/>
    </g>
  </svg>`;}
  function spawn(){if(!isHomeActive)return;const el=document.createElement('div');el.className='fall-elem';if(season==='sakura'){el.classList.add('sakura');el.style.left=Math.random()*95+'%';const size=10+Math.random()*8;el.innerHTML=sakuraSVG(size);el.style.animationDuration=(8+Math.random()*7)+'s';el.style.opacity=0.55+Math.random()*0.35;}else if(season==='autumn'){el.classList.add('autumn');el.style.left=Math.random()*95+'%';const size=14+Math.random()*10;el.innerHTML=Math.random()<0.4?ginkgoSVG(size):momijiSVG(size);el.style.animationDuration=(7+Math.random()*6)+'s';el.style.opacity=0.55+Math.random()*0.35;}else if(season==='snow'){el.classList.add('snow');el.style.left=Math.random()*95+'%';const size=7+Math.random()*9;el.innerHTML=snowSVG(size);el.style.animationDuration=(10+Math.random()*9)+'s';el.style.opacity=0.45+Math.random()*0.4;}else{el.classList.add('crane');if(Math.random()<0.5)el.classList.add('alt');const size=44+Math.random()*18;el.innerHTML=craneSVG(size);el.style.left='100%';el.style.top=(5+Math.random()*45)+'%';el.style.animationDuration=(15+Math.random()*8)+'s';el.style.opacity=0.75+Math.random()*0.2;}layer.appendChild(el);setTimeout(()=>el.remove(),25000);}
  for(let i=0;i<3;i++)setTimeout(spawn,i*1400);
  const interval=season==='cranes'?5000:season==='snow'?1500:1900;
  seasonInterval=setInterval(spawn,interval);
}
function stopSeasonalAnimation(){isHomeActive=false;if(window.stopBg)window.stopBg();if(seasonInterval){clearInterval(seasonInterval);seasonInterval=null;}stopGlitchLoop();const layer=document.querySelector('.season-layer');if(layer){layer.querySelectorAll('.fall-elem').forEach(el=>{el.style.transition='opacity 0.4s';el.style.opacity='0';setTimeout(()=>el.remove(),400);});}}

const ICON_STAMP=`<svg viewBox="0 0 64 64" fill="none">
  <defs>
    <linearGradient id="gSTk1" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#aaccff"/><stop offset="100%" stop-color="#5599ee"/></linearGradient>
    <radialGradient id="gSTk2" cx="50%" cy="45%"><stop offset="0%" stop-color="#ffd6e0"/><stop offset="100%" stop-color="#ff3366"/></radialGradient>
  </defs>
  <!-- perforated stamp edge -->
  <rect x="11" y="11" width="42" height="42" rx="4" fill="none" stroke="#aaccff" stroke-width="2.2" stroke-dasharray="2 2.6"/>
  <!-- stamp face -->
  <rect x="16" y="16" width="32" height="32" rx="2" fill="url(#gSTk1)" fill-opacity="0.22" stroke="#cfe2ff" stroke-width="1" opacity="0.9"/>
  <!-- red seal (hanko) -->
  <circle cx="32" cy="31" r="9" fill="url(#gSTk2)" opacity="0.92"/>
  <circle cx="32" cy="31" r="9" fill="none" stroke="#ff8aa3" stroke-width="0.8"/>
  <text x="32" y="35.5" text-anchor="middle" font-family="serif" font-size="11" fill="#fff" font-weight="bold">印</text>
  <!-- postmark arcs -->
  <path d="M20 43 Q32 47 44 43" stroke="#aaccff" stroke-width="0.8" fill="none" opacity="0.55"/>
  <!-- sparkles -->
  <circle cx="49" cy="13" r="1.4" fill="#fff" opacity="0.9"/>
  <path d="M46.5 10.5 L51.5 15.5 M46.5 15.5 L51.5 10.5" stroke="#fff" stroke-width="0.5" opacity="0.6"/>
  <circle cx="14" cy="49" r="1" fill="#aaccff" opacity="0.7"/>
</svg>`;

// Tokyo Route app — a transit line with stations and a destination pin
const ICON_ROUTE=`<svg viewBox="0 0 64 64" fill="none">
  <defs>
    <linearGradient id="gRTk1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#aaccff"/><stop offset="100%" stop-color="#5599ee"/></linearGradient>
    <radialGradient id="gRTk2" cx="50%" cy="40%"><stop offset="0%" stop-color="#ffd6e0"/><stop offset="100%" stop-color="#ff3366"/></radialGradient>
  </defs>
  <path d="M10 22 H26 Q32 22 32 28 V36" stroke="#cfe2ff" stroke-width="2" stroke-dasharray="2.5 3" stroke-linecap="round" opacity="0.6"/>
  <path d="M10 50 Q10 36 22 36 H40 Q50 36 50 26" stroke="url(#gRTk1)" stroke-width="4.5" stroke-linecap="round" fill="none"/>
  <circle cx="10" cy="50" r="4" fill="#0a0a12" stroke="#aaccff" stroke-width="2.2"/>
  <circle cx="32" cy="36" r="4.4" fill="#0a0a12" stroke="#fff" stroke-width="2.4"/>
  <circle cx="32" cy="36" r="1.5" fill="#aaccff"/>
  <circle cx="10" cy="22" r="2.6" fill="#0a0a12" stroke="#cfe2ff" stroke-width="1.6" opacity="0.8"/>
  <path d="M50 26 C50 26 41 17.5 41 11.5 A9 9 0 0 1 59 11.5 C59 17.5 50 26 50 26 Z" fill="url(#gRTk2)" opacity="0.95"/>
  <circle cx="50" cy="11.5" r="3.4" fill="#fff"/>
  <circle cx="56" cy="48" r="1.3" fill="#fff" opacity="0.85"/>
  <path d="M53.5 45.5 L58.5 50.5 M53.5 50.5 L58.5 45.5" stroke="#fff" stroke-width="0.5" opacity="0.55"/>
</svg>`;

function showHome(){
  setNav('n-home');
  setScreen(`<div class="hokusai-bg" id="hokusaiBg">
    <div class="h-sky"></div>
    <div class="h-kanji-bg">大波</div>
    <div class="h-stars">${SVG_STARS}</div>
    <div class="h-moon">${SVG_MOON}</div>
    <div class="h-fuji">${SVG_FUJI}</div>
    <div class="h-grid">${SVG_GRID}</div>
    <div class="h-wave">${SVG_WAVE}</div>
    <div class="h-scan"></div>
  </div>
  <div class="season-layer"></div><div class="pg" style="position:relative;z-index:2">
    <div class="h-top-row">
      <div class="h-top-left">
        <div class="h-tag">Tokyo · 東京</div>
        <div class="h-title" data-tp-intro role="button" tabindex="0" aria-label="${escapeHtml(t('intro.replay'))}" title="${escapeHtml(t('intro.replay'))}">TOKYO<em>PULSE</em></div>
        <div class="h-kanji">あなたの東京ガイド</div>
      </div>
      <div class="h-top-right">
        <div class="weather-widget" id="weatherWidget" onclick="openWeather()">
          <div class="ww-loading">
            <svg viewBox="0 0 24 24" width="20" height="20"><circle cx="12" cy="12" r="9" stroke="rgba(255,255,255,0.2)" stroke-width="2" fill="none"/><path d="M21 12a9 9 0 0 1-9 9" stroke="#7ce0ff" stroke-width="2" fill="none" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="1s" repeatCount="indefinite"/></path></svg>
          </div>
        </div>
        <button class="lang-btn" onclick="openLangPop()" aria-label="Language"><i class="ti ti-world"></i>${TP_LANG.toUpperCase()}</button>
      </div>
    </div>
    <div class="hgrid">
      <div class="hcard cai wide" onclick="showAssistant()"><div class="hpulse"></div><div class="hcico-svg">${ICON_AI}</div><div class="wide-body"><div class="hctitle">${t('h.ai')}</div><div class="hcsub">${t('h.ai.s')}</div></div><div class="hcarr"><i class="ti ti-arrow-up-right"></i></div></div>
      <div class="hcard cc" onclick="showExplore()"><div class="hpulse"></div><div class="hcico-svg">${ICON_EXPLORE}</div><div class="hctitle">${t('h.explore')}</div><div class="hcsub">${t('h.explore.s')}</div><div class="hcarr"><i class="ti ti-arrow-up-right"></i></div></div>
      <div class="hcard cp" onclick="showLearnPlay()"><div class="hcico-svg">${ICON_PLAY}</div><div class="hctitle">${t('h.learn')}</div><div class="hcsub">${t('h.learn.s')}</div><div class="hcarr"><i class="ti ti-arrow-up-right"></i></div></div>
      <div class="hcard ca" onclick="showGetAroundList()"><div class="hpulse"></div><div class="hcico-svg">${ICON_TRAIN}</div><div class="hctitle">${t('h.getaround')}</div><div class="hcsub">${t('h.getaround.s')}</div><div class="hcarr"><i class="ti ti-arrow-up-right"></i></div></div>
      <div class="hcard cr" onclick="showEat()"><div class="hpulse"></div><div class="hcico-svg">${ICON_EAT}</div><div class="hctitle">${t('h.eat')}</div><div class="hcsub">${t('h.eat.s')}</div><div class="hcarr"><i class="ti ti-arrow-up-right"></i></div></div>
      <div class="hcard cs" onclick="showManners()"><div class="hpulse"></div><div class="hcico-svg">${ICON_MANNERS}</div><div class="hctitle">${t('h.manners')}</div><div class="hcsub">${t('h.manners.s')}</div><div class="hcarr"><i class="ti ti-arrow-up-right"></i></div></div>
      <div class="hcard cg" onclick="window.open('https://survivalkit.pages.dev/','_blank','noopener')"><div class="hpulse"></div><div class="hcico-svg">${ICON_SURVIVAL}</div><div class="hctitle">${t('h.survival')}</div><div class="hcsub">${t('h.survival.s')}</div><div class="hcarr"><i class="ti ti-arrow-up-right"></i></div></div>
      <div class="hcard cac" onclick="showArtsCulture()"><div class="hpulse"></div><div class="hcico-svg">${ICON_ARTS}</div><div class="hctitle">${t('h.arts')}</div><div class="hcsub">${t('h.arts.s')}</div><div class="hcarr"><i class="ti ti-arrow-up-right"></i></div></div>
      <div class="hcard cm" onclick="showMoney()"><div class="hpulse"></div><div class="hcico-svg">${ICON_MONEY}</div><div class="hctitle">${t('h.money')}</div><div class="hcsub">${t('h.money.s')}</div><div class="hcarr"><i class="ti ti-arrow-up-right"></i></div></div>
      <div class="hcard cb wide" onclick="window.open(ROUTE_APP_URL,'_blank','noopener')"><div class="hpulse"></div><div class="hcico-svg">${ICON_ROUTE}</div><div class="wide-body"><div class="hctitle">${t('h.route')}</div><div class="hcsub">${t('h.route.s')}</div></div><div class="hcarr"><i class="ti ti-arrow-up-right"></i></div></div>
    </div>
  </div>`);
  startSeasonalAnimation();
  startGlitchLoop();
  // Fade in Hokusai background
  setTimeout(()=>{const bg=document.getElementById('hokusaiBg');if(bg)bg.classList.add('on');},50);
  // Load weather
  loadWeatherWidget();
}

function leaveHome(){stopSeasonalAnimation();}
// MeteoNova, the companion weather app. The Cloudflare build is the current
// one — it has the 9-language interface, air quality, lunar phase and the
// typhoon/earthquake alerts that matter in Tokyo. (The old GitHub Pages build
// at /MeteoNova4/ is still up but hasn't kept pace.)
const WEATHER_APP_URL='https://meteonova.pages.dev/';
function openWeather(){window.open(WEATHER_APP_URL,'_blank','noopener');}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
/* WEATHER WIDGET - geolocation + Open-Meteo */
/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const TOKYO_FALLBACK={lat:35.6895,lon:139.6917,name:'Tokyo'};
// fetch() has no timeout of its own: on a flaky mobile connection a request can
// hang for minutes, which left the weather widget "thinking" forever. Give up
// after `ms` so the caller can show its fallback.
function fetchJSON(url,ms,opts){
  const ctl=typeof AbortController!=='undefined'?new AbortController():null;
  const timer=setTimeout(()=>{if(ctl)ctl.abort();},ms||8000);
  return Promise.race([
    fetch(url,Object.assign({},opts||{},ctl?{signal:ctl.signal}:{})).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json();}),
    new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),(ms||8000)+500))
  ]).finally(()=>clearTimeout(timer));
}

async function loadWeatherWidget(){
  const widget=document.getElementById('weatherWidget');
  if(!widget)return;
  
  // Default to Tokyo — no intrusive geolocation prompt on load.
  // (Tapping the widget opens the full weather app.)
  let coords={...TOKYO_FALLBACK,fromGeo:false};
  
  // Step 2: Fetch weather + place name in parallel
  try{
    const weatherUrl=`https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,weather_code,is_day&timezone=auto`;
    
    const reverseUrl=coords.fromGeo
      ?`https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords.lat}&lon=${coords.lon}&zoom=14&accept-language=en`
      :null;
    
    const promises=[fetchJSON(weatherUrl,8000)];
    if(reverseUrl){
      promises.push(fetchJSON(reverseUrl,6000,{headers:{'Accept':'application/json'}}).catch(()=>null));
    }
    
    const results=await Promise.all(promises);
    const weather=results[0];
    const place=results[1];
    
    if(!weather||!weather.current){throw new Error('No weather data');}
    
    const temp=Math.round(weather.current.temperature_2m);
    const code=weather.current.weather_code;
    const isDay=weather.current.is_day===1;
    const iconKey=wmoToIcon(code,isDay);
    
    // Build place name
    let placeName='Tokyo';
    if(coords.fromGeo&&place&&place.address){
      const a=place.address;
      // Try to get neighborhood/suburb first, then city
      placeName=a.suburb||a.neighbourhood||a.quarter||a.city_district||a.town||a.city||a.village||a.county||'Tokyo';
      // If very long, trim
      if(placeName.length>14)placeName=placeName.substring(0,14)+'…';
    }else if(!coords.fromGeo){
      placeName='Tokyo';
    }
    
    widget.innerHTML=`
      <div class="ww-content">
        <div class="ww-top">
          <div class="ww-icon">${WICON[iconKey]||WICON.cloudy}</div>
          <div class="ww-temp">${Number.isFinite(temp)?temp:'—'}°</div>
        </div>
        <div class="ww-place"><span class="ww-dot"></span>${escapeHtml(placeName)}</div>
      </div>`;
  }catch(err){
    // Offline / API failure: never show an invented temperature — show a dash.
    widget.innerHTML=`
      <div class="ww-content">
        <div class="ww-top">
          <div class="ww-icon">${WICON.partly}</div>
          <div class="ww-temp">—</div>
        </div>
        <div class="ww-place"><span class="ww-dot offline"></span>Tokyo</div>
      </div>`;
  }
}

function getLinkIcon(label){const l=label.toLowerCase();if(l.includes('map'))return 'ti-map-pin';if(l.includes('schedule')||l.includes('timetable')||l.includes('calendar')||l.includes('horario')||l.includes('calendario'))return 'ti-calendar';if(l.includes('book')||l.includes('reserv')||l.includes('entrada')||l.includes('ticket')||l.includes('pass'))return 'ti-ticket';if(l.includes('facebook'))return 'ti-brand-facebook';if(l.includes('tripadvisor'))return 'ti-star';if(l.includes('pdf')||l.includes('file'))return 'ti-file';return 'ti-world';}

function showGetAroundList(){leaveHome();setNav('n-home');renderGetAroundList();}
function setGaTag(t){gaTag=t;renderGetAroundList();}

function renderGetAroundList(){
  let filtered=GETAROUND;
  if(gaTag!=='All')filtered=GETAROUND.filter(g=>g.category===gaTag);
  const tabs=GA_TAGS.map(t=>`<button class="atab am ${t===gaTag?'on':''}" onclick="setGaTag('${t}')">${t}</button>`).join('');
  const cards=filtered.map(g=>`<div class="gacard" onclick="showGetAroundDetail('${g.id}')"><div class="ga-icon">${g.icon}</div><div class="ga-body"><div class="ga-name">${g.name} <span class="gk">${g.kanji}</span></div><div class="ga-short">${g.short}</div></div><div class="ga-arr"><i class="ti ti-arrow-up-right"></i></div></div>`).join('');
  setScreen(`<div class="pg"><button class="bk" onclick="showHome()"><i class="ti ti-arrow-left"></i> Home</button><div class="ptitle" style="color:#ffaa00">Get <span style="color:#fff">Around</span></div><div class="psub">Metro · JR · Shinkansen · Bike · Luggage</div><div class="atabs">${tabs}</div>${cards}</div>`);
}

function gaSubHtml(sub){
  let html='';
  if(sub.title)html+=`<div class="subsec-title">${sub.title}</div>`;
    if(sub.body)html+=`<div class="section-body" style="padding:0 4px 10px;color:#a0a0b0;font-size:12px;line-height:1.65">${sub.body}</div>`;
    if(sub.facts)html+=`<div class="facts-grid">${sub.facts.map(f=>`<div class="fact-row"><span class="fact-label">${f.label}</span><span class="fact-value">${f.value}</span></div>`).join('')}</div>`;
    if(sub.worth_it)html+=`<div class="section-block" style="background:rgba(255,170,0,0.08);border-color:rgba(255,170,0,0.25)"><div class="section-title">Is it worth it?</div><div class="section-body">${sub.worth_it}</div></div>`;
    if(sub.extra)html+=`<div class="section-block" style="background:rgba(255,51,102,0.08);border-color:rgba(255,51,102,0.22)"><div class="section-body" style="color:#d0a8b0">${sub.extra}</div></div>`;
    if(sub.buy)html+=`<div class="section-block"><div class="section-title">Where to buy</div><div class="section-body">${sub.buy}</div></div>`;
    if(sub.options){sub.options.forEach(opt=>{html+=`<div class="option-card"><div class="option-name">${opt.name}</div><div class="option-area">${opt.area}</div><div class="option-price">${opt.price}</div><div class="option-desc">${opt.desc}</div>`;if(opt.links)html+=`<div class="link-group">${opt.links.map(l=>`<a class="link-btn am" href="${l.url}" target="_blank" rel="noopener"><i class="ti ${getLinkIcon(l.label)}"></i><span class="link-btn-text">${l.label}</span><i class="ti ti-external-link link-btn-arr"></i></a>`).join('')}</div>`;html+=`</div>`;});}
    return html;
}
function gaTipsHtml(tips){
  if(!tips||!tips.length)return '';
  return `<div class="tips-block"><div class="tips-title"><i class="ti ti-bulb"></i> Pro tips</div><ul class="tips-list">${tips.map(t=>`<li>${t}</li>`).join('')}</ul></div>`;
}
function showGetAroundDetail(id){
  const g=GETAROUND.find(x=>x.id===id);
  let html=`<div class="gad"><button class="bk" onclick="showGetAroundList()"><i class="ti ti-arrow-left"></i> Get Around</button><div class="gad-hero"><div class="gad-icon-big">${g.icon}</div><div class="gad-titles"><div class="gad-kanji">${g.kanji}</div><div class="gad-name">${g.name}</div></div></div>`;
  if(g.sections){g.sections.forEach(s=>{html+=`<div class="section-block"><div class="section-title">${s.title}</div><div class="section-body">${s.body}</div></div>`;});}
  if(g.subsection)html+=gaSubHtml(g.subsection);
  if(g.parts&&g.parts.length){
    html+=`<div class="ga-jump">${g.parts.map((p,i)=>`<button class="ga-jump-btn am ${p.theme||''}" onclick="document.getElementById('ga-part-${i}').scrollIntoView({behavior:'smooth',block:'start'})"><span>${p.icon||''}</span>${p.name}</button>`).join('')}</div>`;
    g.parts.forEach((p,i)=>{
      html+=`<section class="ga-part ${p.theme||''}" id="ga-part-${i}"><div class="ga-part-head"><div class="ga-part-ic">${p.icon||''}</div><div><div class="ga-part-kanji">${p.kanji||''}</div><div class="ga-part-name">${p.name}</div></div></div>`;
      html+=gaSubHtml(p)+gaTipsHtml(p.tips)+`</section>`;
    });
  }
  html+=gaTipsHtml(g.tips);
  if(g.links&&g.links.length){html+=`<div class="link-group" style="margin-top:14px">${g.links.map(l=>`<a class="link-btn am" href="${l.url}" target="_blank" rel="noopener"><i class="ti ${getLinkIcon(l.label)}"></i><span class="link-btn-text">${l.label}</span><i class="ti ti-external-link link-btn-arr"></i></a>`).join('')}</div>`;}
  html+=`</div>`;
  setScreen(html);
}

function showEat(){
  leaveHome();setNav('n-home');
  setScreen(`<div class="pg">
    <button class="bk" onclick="showHome()"><i class="ti ti-arrow-left"></i> Home</button>
    <div class="ptitle" style="color:#ff3366">Eat & <span style="color:#fff">Drink</span></div>
    <div class="psub">Tokyo · Food & Nightlife</div>
    <div class="lt-banner" onclick="showLastTrain()">
      <div class="lt-banner-glow"></div>
      <div class="lt-banner-top">
        <span class="lt-banner-tag">${etT('lt_tag')}</span>
        <span class="ti ti-arrow-up-right lt-banner-arr"></span>
      </div>
      <div class="lt-banner-title">${etT('lt_banner')} <span class="gk">終電</span></div>
      <div class="lt-banner-sub">${etT('lt_banner_sub')}</div>
      <div class="lt-banner-status" id="ltMiniEat"></div>
    </div>
    <div class="ecard illus" style="border-color:rgba(255,170,0,0.4);background:rgba(255,170,0,0.1)" onclick="showEatTokyo()">
      <div class="ec-ico">${ICON_EAT}</div>
      <div class="ec-body">
        <div class="ecard-name" style="color:#ffd28f">${etT('et_t1')} ${etT('et_t2')}</div>
        <div class="ecard-desc">${etT('et_card_desc')}</div>
        <div class="ecard-meta"><div class="em" style="color:#ffd28f"><i class="ti ti-thumb-up" style="color:#ffaa00"></i>${etT('et_card_meta')}</div><div class="em"><i class="ti ti-list" style="color:#ffaa00"></i>${EAT_TOKYO.length} ${etT('spots')}</div></div>
      </div>
      <div class="ecarr" style="color:#ffaa00"><i class="ti ti-arrow-right"></i></div>
    </div>
    <div class="ecard illus ec-fr" style="border-color:rgba(255,51,102,0.4);background:rgba(255,51,102,0.1)" onclick="showFrikiList()">
      <div class="ec-ico">${ICON_FRIKI}</div>
      <div class="ec-body">
        <div class="ecard-name" style="color:#ffb3c4">Weird & friki restaurants</div>
        <div class="ecard-desc">Vampire cafes, ninja hideouts, fishing restaurants, Buddhist monk bars — Tokyo's wildest themed venues.</div>
        <div class="ecard-meta"><div class="em" style="color:#ffb3c4"><i class="ti ti-mood-crazy-happy" style="color:#ff3366"></i>${FRIKIS.length} spots</div></div>
      </div>
      <div class="ecarr" style="color:#ff3366"><i class="ti ti-arrow-up-right"></i></div>
    </div>
    <div class="ecard illus ec-iz" style="border-color:rgba(150,80,255,0.4);background:rgba(150,80,255,0.1)" onclick="showIzakayaList()">
      <div class="ec-ico">${ICON_IZAKAYA}</div>
      <div class="ec-body">
        <div class="ecard-name" style="color:#d8b8ff">Cheapest izakayas in Tokyo</div>
        <div class="ecard-desc">From ¥100 beers to legendary standing bars — drinking without breaking the bank.</div>
        <div class="ecard-meta"><div class="em" style="color:#d8b8ff"><i class="ti ti-coin" style="color:#9650ff"></i>From ¥100</div><div class="em"><i class="ti ti-map-pin"></i>${BARS.length} spots</div></div>
      </div>
      <div class="ecarr" style="color:#9650ff"><i class="ti ti-arrow-up-right"></i></div>
    </div>
    <div class="ecard illus ec-vg" style="border-color:rgba(0,255,140,0.3);background:rgba(0,255,140,0.08)" onclick="window.open('https://www.gotokyo.org/book/actibook/AO2_2603_vege_EN/?detailFlg=0&pNo=1','_blank','noopener')">
      <div class="ec-ico">${ICON_VEGAN}</div>
      <div class="ec-body">
        <div class="ecard-name" style="color:#7cffb3">Vegan & vegetarian guide</div>
        <div class="ecard-desc">Official Tokyo brochure with vegan & vegetarian-friendly restaurants across the city.</div>
        <div class="ecard-meta"><div class="em" style="color:#7cffb3"><i class="ti ti-leaf" style="color:#00c875"></i>Brochure</div><div class="em"><i class="ti ti-external-link" style="color:#00c875"></i>Open guide</div></div>
      </div>
      <div class="ecarr" style="color:#00c875"><i class="ti ti-external-link"></i></div>
    </div>
  </div>`);
  startLtMiniTick('ltMiniEat');   // live last-train status on the banner
}

const ET_ILLUS={ramen:`<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="fRa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd28f"/><stop offset="1" stop-color="#ff8a3d"/></linearGradient></defs><path d="M18 8q-2 3 0 6M24 7q-2 3 0 6M30 8q-2 3 0 6" stroke="#ffd28f" stroke-width="1.4" stroke-linecap="round" opacity="0.6"/><ellipse cx="24" cy="22" rx="16" ry="3.6" fill="url(#fRa)" fill-opacity="0.3" stroke="url(#fRa)" stroke-width="1.6"/><path d="M8.3 22a15.7 15.7 0 0 0 31.4 0Z" fill="url(#fRa)" fill-opacity="0.22" stroke="url(#fRa)" stroke-width="2" stroke-linejoin="round"/><circle cx="17" cy="22" r="3" fill="#fff6e0"/><circle cx="17" cy="22" r="1.3" fill="#ffb02e"/><rect x="27" y="17.5" width="5" height="6" rx="1" fill="#7c3aed" fill-opacity="0.75"/><path d="M30 7 40 25M33 6 43 24" stroke="#c89fff" stroke-width="1.5" stroke-linecap="round"/></svg>`,udon:`<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="fUd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b0"/><stop offset="1" stop-color="#e0b84d"/></linearGradient></defs><path d="M19 8q-2 3 0 6M25 7q-2 3 0 6" stroke="#fff0b0" stroke-width="1.4" stroke-linecap="round" opacity="0.6"/><ellipse cx="24" cy="23" rx="16" ry="3.6" fill="url(#fUd)" fill-opacity="0.3" stroke="url(#fUd)" stroke-width="1.6"/><path d="M8.3 23a15.7 15.7 0 0 0 31.4 0Z" fill="url(#fUd)" fill-opacity="0.22" stroke="url(#fUd)" stroke-width="2" stroke-linejoin="round"/><path d="M28 19c3 0 5 2 6 4" stroke="#ff8a3d" stroke-width="2.4" stroke-linecap="round"/><circle cx="18" cy="22.5" r="2.4" fill="#fff6e0"/></svg>`,aburasoba:`<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="fAb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb0a0"/><stop offset="1" stop-color="#e0502d"/></linearGradient></defs><ellipse cx="24" cy="22" rx="16" ry="3.6" fill="url(#fAb)" fill-opacity="0.3" stroke="url(#fAb)" stroke-width="1.6"/><path d="M8.3 22a15.7 15.7 0 0 0 31.4 0Z" fill="url(#fAb)" fill-opacity="0.22" stroke="url(#fAb)" stroke-width="2" stroke-linejoin="round"/><path d="M16 21c2-2 5-2 6 0s5 2 7 0" stroke="#ffd28f" stroke-width="1.6" stroke-linecap="round" fill="none"/><rect x="25" y="17.5" width="5" height="5.5" rx="1" fill="#7c3aed" fill-opacity="0.7"/></svg>`,tsukemen:`<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="fTs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcf9e"/><stop offset="1" stop-color="#cf4f2a"/></linearGradient></defs><ellipse cx="18" cy="24" rx="12" ry="3" fill="url(#fTs)" fill-opacity="0.28" stroke="url(#fTs)" stroke-width="1.5"/><path d="M6.3 24a11.7 11.7 0 0 0 23.4 0Z" fill="url(#fTs)" fill-opacity="0.2" stroke="url(#fTs)" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 23c2-1.5 4-1.5 6 0s4 1.5 6 0" stroke="#fff1d8" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M33 20h9v4a4.5 4.5 0 0 1-9 0Z" fill="url(#fTs)" fill-opacity="0.35" stroke="url(#fTs)" stroke-width="1.8" stroke-linejoin="round"/></svg>`,sushi:`<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="fSu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb59e"/><stop offset="1" stop-color="#ff6a3d"/></linearGradient></defs><rect x="10" y="24" width="28" height="9" rx="4.5" fill="#fff4e6" stroke="#e9d9c2" stroke-width="1.4"/><path d="M11 24c4-5 22-5 26 0Z" fill="url(#fSu)" fill-opacity="0.85" stroke="url(#fSu)" stroke-width="1.4"/><path d="M22 21.5c2-1 4-1 6 0" stroke="#fff" stroke-width="1" opacity="0.6"/><rect x="22" y="24" width="4" height="9" fill="#3a2f6e" fill-opacity="0.55"/></svg>`,tonkatsu:`<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="fTo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffdca8"/><stop offset="1" stop-color="#c77b35"/></linearGradient></defs><g stroke="url(#fTo)" stroke-width="1.8" stroke-linejoin="round"><path d="M12 18l5-2 3 10-5 2z" fill="url(#fTo)" fill-opacity="0.3"/><path d="M19 16l5-2 3 11-5 2z" fill="url(#fTo)" fill-opacity="0.3"/><path d="M26 15l5-2 3 11-5 2z" fill="url(#fTo)" fill-opacity="0.3"/></g><path d="M14 20l1 3M21 18l1 3M28 17l1 3" stroke="#fff1d8" stroke-width="1" stroke-linecap="round" opacity="0.7"/></svg>`,tempura:`<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="fTe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe0a8"/><stop offset="1" stop-color="#e08a30"/></linearGradient></defs><path d="M14 34c-4-4-3-12 3-15s14 0 16 5" stroke="url(#fTe)" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M14 34c-4-4-3-12 3-15s14 0 16 5" stroke="#fff1d8" stroke-width="1.2" stroke-linecap="round" fill="none" opacity="0.5"/><path d="M33 24l5-3 1 3-4 2z" fill="#ff7a6a" stroke="#ff5e3a" stroke-width="1.2" stroke-linejoin="round"/></svg>`,yakitori:`<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="fYa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcf9e"/><stop offset="1" stop-color="#b5642a"/></linearGradient></defs><path d="M9 39 39 9" stroke="#c9a06a" stroke-width="2" stroke-linecap="round"/><g fill="url(#fYa)" fill-opacity="0.85" stroke="url(#fYa)" stroke-width="1.4"><rect x="16" y="20" width="9" height="8" rx="2.5" transform="rotate(-45 20.5 24)"/><rect x="23" y="13" width="9" height="8" rx="2.5" transform="rotate(-45 27.5 17)"/></g></svg>`,yakiniku:`<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="fYn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8a6a"/><stop offset="1" stop-color="#c0341f"/></linearGradient></defs><path d="M16 12q3-4 6 0M22 11q3-4 6 0" stroke="#ff8a3d" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/><rect x="9" y="26" width="30" height="4" rx="2" fill="#888" fill-opacity="0.35" stroke="#aaa" stroke-width="1.2"/><path d="M12 30v5M18 30v5M24 30v5M30 30v5M36 30v5" stroke="#888" stroke-width="1.2"/><path d="M16 20l9-2 3 5-9 2z" fill="url(#fYn)" fill-opacity="0.85" stroke="url(#fYn)" stroke-width="1.4" stroke-linejoin="round"/></svg>`};

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   v23 — LAST TRAIN + EAT AT TOKYO
   Both ported from the K's House Oasis app and rewritten for any
   visitor: no fixed hostel. The Last Train counts down to the time the
   traveller saves (their own last train home, found in Google Maps or
   Jorudan), and Eat at Tokyo links to each chain's official site
   (English where one exists) plus "nearest branch" on the map.
   All copy lives in ET_TX below, in the app's six languages.
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const ET_TX={
en:{
  lt_t1:'Last',lt_t2:'Train',lt_sub:'終電 · Never get stranded',
  lt_tag:'☾ Before you head out',lt_banner:'Last Train',lt_banner_sub:'Going out tonight? Set your last train home and watch the countdown — plus a Plan B if you miss it.',
  lt_mini_unset:'Set your last train for a live countdown',lt_mini_day:'Live countdown · your last train ~{t}',lt_mini_left:'Last train home: <b>{c}</b> left',lt_mini_gone:'😴 Tonight’s last train is gone — first trains ~5AM · Plan B inside',
  lt_label:'Your last train · ~{t}',lt_label_default:'Typical Tokyo last train · ~{t}',
  lt_gone:'It’s gone 😴',lt_gone_sub:'Tonight’s last train already left. First trains run again around <b>5:00 AM</b> — see Plan B below, or grab a taxi.',
  lt_ok:'Relax — plenty of time',lt_warn:'Keep an eye on the clock',lt_danger:'RUN — head to the station NOW',
  lt_default_note:'This is a placeholder (most lines stop between 23:45 and 00:45). Set <b>your</b> train below for a real countdown.',
  lt_setup:'Your trip home',lt_home:'Where are you staying?',lt_home_ph:'Hotel name or nearest station',lt_time:'Your last train leaves at',lt_save:'Save',lt_saved:'Saved on this device ✓',lt_clear:'Reset',
  lt_find:'Find my last train in Google Maps',lt_find_hint:'In Google Maps tap <b>Options → Last</b> (or set the time to “Depart at 23:59”) to see tonight’s final connection, then enter its departure time above.',
  lt_jorudan:'Last-train search on Jorudan (English)',lt_need_home:'Type where you’re staying first.',
  lt_facts:'Good to know',lt_f1:'Most lines',lt_f1v:'last trains ~23:45–00:45',lt_f2:'First trains',lt_f2v:'~4:30–5:00 AM',lt_f3:'Be on the platform',lt_f3v:'15–20 min early',lt_f4:'Taxi night rate',lt_f4v:'+20% from 22:00 to 5:00',
  lt_tips:'Last-train tips',lt_t_a:'Check the <b>destination</b> on the board: the last train often stops short of the end of the line.',lt_t_b:'Transfers are the trap — your first line may run late, but the connection may not.',lt_t_c:'Weekends and holidays use a different timetable — check on the day.',lt_t_d:'Last trains are packed. That’s normal; squeeze in.',
  lt_planb:'Plan B — if you miss it',lt_p1:'<b>First trains</b> run again around <b>5:00 AM</b> — Tokyo nights are short!',lt_p2:'<b>Net/manga cafés</b> (Kaikatsu Club, Manboo!) have private booths, showers &amp; free drinks — a night package runs ~¥2,000–3,000.',lt_p3:'<b>All-night karaoke</b> “free time” packages are often cheaper than a taxi — sing until dawn.',lt_p4:'Taxi apps like <b>GO</b> or <b>Uber</b> work in English; 24h <b>family restaurants</b> are classic time-killers.',
  lt_note:'Times you save stay on your phone only. Timetables change every March — always confirm on the day.',
  et_t1:'Eat',et_t2:'at Tokyo',et_card_desc:'Ramen that never fails, conveyor-belt sushi, katsu, udon and grill — cheap, reliable picks with branches all over Tokyo.',et_card_meta:'Tried & trusted',
  et_sub_hub:'Pick what you’re craving',et_sub_list:'tap a card for the official site',et_all:'See all',spots:'spots',
  c_ramen:'Ramen',c_noodles:'Noodles',c_sushi:'Sushi',c_katsu:'Katsu & Tempura',c_grill:'Grill',
  g_ramen:'Ramen',g_abura:'Aburasoba & Tsukemen',
  site:'Official site',site_en:'Official site (EN)',site_jp:'Official site (JP)',nearest:'Nearest',find_near:'Find one near you',map:'Map',
  et_tip:'💡 Most of these are chains — tap <b>Nearest</b> to open Google Maps on the branch closest to you. Ticket machines are common: pay first, hand over the ticket.',
  bk_eat:'Eat & Drink'
},
es:{
  lt_t1:'Último',lt_t2:'tren',lt_sub:'終電 · Que no te quedes tirado',
  lt_tag:'☾ Antes de salir',lt_banner:'Último tren',lt_banner_sub:'¿Sales esta noche? Guarda tu último tren a casa y mira la cuenta atrás, con un plan B por si lo pierdes.',
  lt_mini_unset:'Guarda tu último tren para ver la cuenta atrás',lt_mini_day:'Cuenta atrás en directo · tu último tren ~{t}',lt_mini_left:'Último tren a casa: quedan <b>{c}</b>',lt_mini_gone:'😴 El último tren de hoy ya salió — primeros trenes ~5:00 · Plan B dentro',
  lt_label:'Tu último tren · ~{t}',lt_label_default:'Último tren típico en Tokio · ~{t}',
  lt_gone:'Ya se fue 😴',lt_gone_sub:'El último tren de esta noche ya salió. Los primeros vuelven hacia las <b>5:00</b>: mira el plan B o coge un taxi.',
  lt_ok:'Tranquilo, hay tiempo de sobra',lt_warn:'Vigila el reloj',lt_danger:'¡CORRE! Ve a la estación YA',
  lt_default_note:'Es una hora orientativa (casi todas las líneas acaban entre las 23:45 y las 00:45). Guarda <b>tu</b> tren abajo para una cuenta atrás real.',
  lt_setup:'Tu vuelta a casa',lt_home:'¿Dónde te alojas?',lt_home_ph:'Nombre del hotel o estación más cercana',lt_time:'Tu último tren sale a las',lt_save:'Guardar',lt_saved:'Guardado en este dispositivo ✓',lt_clear:'Borrar',
  lt_find:'Buscar mi último tren en Google Maps',lt_find_hint:'En Google Maps toca <b>Opciones → Último</b> (o pon «Salir a las 23:59») para ver la última conexión de la noche y escribe aquí su hora de salida.',
  lt_jorudan:'Buscador de último tren de Jorudan (inglés)',lt_need_home:'Escribe primero dónde te alojas.',
  lt_facts:'Conviene saber',lt_f1:'La mayoría de líneas',lt_f1v:'último tren ~23:45–00:45',lt_f2:'Primeros trenes',lt_f2v:'~4:30–5:00',lt_f3:'Estar en el andén',lt_f3v:'15–20 min antes',lt_f4:'Tarifa nocturna de taxi',lt_f4v:'+20% de 22:00 a 5:00',
  lt_tips:'Trucos del último tren',lt_t_a:'Mira el <b>destino</b> en el panel: el último tren a menudo no llega al final de la línea.',lt_t_b:'El peligro son los transbordos: tu primera línea puede ir hasta tarde, pero la conexión no.',lt_t_c:'Fines de semana y festivos tienen otro horario: compruébalo ese día.',lt_t_d:'Los últimos trenes van llenos. Es normal: apriétate.',
  lt_planb:'Plan B — si lo pierdes',lt_p1:'Los <b>primeros trenes</b> vuelven hacia las <b>5:00</b>. ¡Las noches en Tokio son cortas!',lt_p2:'Los <b>cibercafés/manga cafés</b> (Kaikatsu Club, Manboo!) tienen cabinas privadas, duchas y bebida gratis: el pack de noche cuesta ~¥2.000–3.000.',lt_p3:'El <b>karaoke toda la noche</b> («free time») suele salir más barato que un taxi: canta hasta el amanecer.',lt_p4:'Apps de taxi como <b>GO</b> o <b>Uber</b> funcionan en inglés; los <b>family restaurants</b> 24 h son el clásico para hacer tiempo.',
  lt_note:'Lo que guardas se queda solo en tu móvil. Los horarios cambian cada marzo: confírmalo siempre el mismo día.',
  et_t1:'Comer',et_t2:'en Tokio',et_card_desc:'Ramen que nunca falla, sushi en cinta, katsu, udon y parrilla: opciones baratas y fiables con locales por todo Tokio.',et_card_meta:'Probados y fiables',
  et_sub_hub:'Elige lo que te apetece',et_sub_list:'toca una tarjeta para ir a la web oficial',et_all:'Ver todos',spots:'sitios',
  c_ramen:'Ramen',c_noodles:'Fideos',c_sushi:'Sushi',c_katsu:'Katsu y tempura',c_grill:'Parrilla',
  g_ramen:'Ramen',g_abura:'Aburasoba y tsukemen',
  site:'Web oficial',site_en:'Web oficial (EN)',site_jp:'Web oficial (JP)',nearest:'El más cercano',find_near:'Busca uno cerca',map:'Mapa',
  et_tip:'💡 Casi todos son cadenas: toca <b>El más cercano</b> para abrir Google Maps en el local más próximo. Son habituales las máquinas de tickets: pagas primero y entregas el ticket.',
  bk_eat:'Comer y beber'
},
fr:{
  lt_t1:'Dernier',lt_t2:'train',lt_sub:'終電 · Ne restez jamais coincé',
  lt_tag:'☾ Avant de sortir',lt_banner:'Dernier train',lt_banner_sub:'Vous sortez ce soir ? Enregistrez votre dernier train et suivez le compte à rebours — avec un plan B si vous le ratez.',
  lt_mini_unset:'Enregistrez votre dernier train pour le compte à rebours',lt_mini_day:'Compte à rebours en direct · votre dernier train ~{t}',lt_mini_left:'Dernier train : encore <b>{c}</b>',lt_mini_gone:'😴 Le dernier train est parti — premiers trains ~5h · Plan B à l’intérieur',
  lt_label:'Votre dernier train · ~{t}',lt_label_default:'Dernier train typique à Tokyo · ~{t}',
  lt_gone:'Il est parti 😴',lt_gone_sub:'Le dernier train de ce soir est déjà parti. Les premiers repartent vers <b>5h00</b> — voyez le plan B ci-dessous ou prenez un taxi.',
  lt_ok:'Détendez-vous, vous avez le temps',lt_warn:'Surveillez l’heure',lt_danger:'COUREZ — direction la gare MAINTENANT',
  lt_default_note:'Heure indicative (la plupart des lignes s’arrêtent entre 23h45 et 0h45). Enregistrez <b>votre</b> train ci-dessous pour un vrai compte à rebours.',
  lt_setup:'Votre retour',lt_home:'Où logez-vous ?',lt_home_ph:'Nom de l’hôtel ou gare la plus proche',lt_time:'Votre dernier train part à',lt_save:'Enregistrer',lt_saved:'Enregistré sur cet appareil ✓',lt_clear:'Effacer',
  lt_find:'Trouver mon dernier train sur Google Maps',lt_find_hint:'Dans Google Maps, touchez <b>Options → Dernier</b> (ou « Départ à 23:59 ») pour voir la dernière correspondance, puis saisissez son heure ci-dessus.',
  lt_jorudan:'Recherche du dernier train sur Jorudan (anglais)',lt_need_home:'Indiquez d’abord où vous logez.',
  lt_facts:'Bon à savoir',lt_f1:'La plupart des lignes',lt_f1v:'dernier train ~23h45–0h45',lt_f2:'Premiers trains',lt_f2v:'~4h30–5h00',lt_f3:'Sur le quai',lt_f3v:'15–20 min avant',lt_f4:'Tarif de nuit taxi',lt_f4v:'+20 % de 22h à 5h',
  lt_tips:'Astuces dernier train',lt_t_a:'Vérifiez la <b>destination</b> affichée : le dernier train s’arrête souvent avant le terminus.',lt_t_b:'Le piège, ce sont les correspondances : votre première ligne roule tard, la suivante peut-être pas.',lt_t_c:'Week-ends et jours fériés : horaires différents — vérifiez le jour même.',lt_t_d:'Les derniers trains sont bondés. C’est normal, serrez-vous.',
  lt_planb:'Plan B — si vous le ratez',lt_p1:'Les <b>premiers trains</b> repartent vers <b>5h00</b> — les nuits sont courtes à Tokyo !',lt_p2:'Les <b>cybercafés/manga cafés</b> (Kaikatsu Club, Manboo!) ont des cabines privées, douches et boissons gratuites — forfait nuit ~2 000–3 000 ¥.',lt_p3:'Le <b>karaoké toute la nuit</b> (« free time ») coûte souvent moins cher qu’un taxi.',lt_p4:'Les applis taxi <b>GO</b> ou <b>Uber</b> sont en anglais ; les <b>family restaurants</b> ouverts 24 h sont un classique.',
  lt_note:'Ce que vous enregistrez reste sur votre téléphone. Les horaires changent chaque mois de mars — vérifiez toujours le jour même.',
  et_t1:'Manger',et_t2:'à Tokyo',et_card_desc:'Ramen qui ne déçoit jamais, sushi sur tapis roulant, katsu, udon et grillades — des valeurs sûres et pas chères partout à Tokyo.',et_card_meta:'Testés et approuvés',
  et_sub_hub:'Choisissez votre envie',et_sub_list:'touchez une carte pour le site officiel',et_all:'Tout voir',spots:'adresses',
  c_ramen:'Ramen',c_noodles:'Nouilles',c_sushi:'Sushi',c_katsu:'Katsu et tempura',c_grill:'Grillades',
  g_ramen:'Ramen',g_abura:'Aburasoba et tsukemen',
  site:'Site officiel',site_en:'Site officiel (EN)',site_jp:'Site officiel (JP)',nearest:'Le plus proche',find_near:'Trouver près de vous',map:'Carte',
  et_tip:'💡 Ce sont presque toutes des chaînes : touchez <b>Le plus proche</b> pour ouvrir Google Maps sur l’adresse la plus proche. Souvent, on paie d’abord au distributeur de tickets.',
  bk_eat:'Manger et boire'
},
it:{
  lt_t1:'Ultimo',lt_t2:'treno',lt_sub:'終電 · Mai più a piedi',
  lt_tag:'☾ Prima di uscire',lt_banner:'Ultimo treno',lt_banner_sub:'Esci stasera? Salva il tuo ultimo treno per tornare e guarda il conto alla rovescia — con un piano B se lo perdi.',
  lt_mini_unset:'Salva il tuo ultimo treno per il conto alla rovescia',lt_mini_day:'Conto alla rovescia · il tuo ultimo treno ~{t}',lt_mini_left:'Ultimo treno: mancano <b>{c}</b>',lt_mini_gone:'😴 L’ultimo treno è partito — primi treni ~5:00 · Piano B dentro',
  lt_label:'Il tuo ultimo treno · ~{t}',lt_label_default:'Ultimo treno tipico a Tokyo · ~{t}',
  lt_gone:'È partito 😴',lt_gone_sub:'L’ultimo treno di stanotte è già partito. I primi ripartono verso le <b>5:00</b> — guarda il piano B o prendi un taxi.',
  lt_ok:'Tranquillo, c’è tempo',lt_warn:'Tieni d’occhio l’orologio',lt_danger:'CORRI — vai in stazione ORA',
  lt_default_note:'Orario indicativo (quasi tutte le linee chiudono tra le 23:45 e le 00:45). Salva il <b>tuo</b> treno qui sotto per un conto alla rovescia vero.',
  lt_setup:'Il tuo rientro',lt_home:'Dove alloggi?',lt_home_ph:'Nome dell’hotel o stazione più vicina',lt_time:'Il tuo ultimo treno parte alle',lt_save:'Salva',lt_saved:'Salvato su questo dispositivo ✓',lt_clear:'Azzera',
  lt_find:'Trova il mio ultimo treno su Google Maps',lt_find_hint:'In Google Maps tocca <b>Opzioni → Ultimo</b> (o «Partenza alle 23:59») per vedere l’ultima coincidenza, poi inserisci qui l’orario.',
  lt_jorudan:'Ricerca ultimo treno su Jorudan (inglese)',lt_need_home:'Scrivi prima dove alloggi.',
  lt_facts:'Buono a sapersi',lt_f1:'Quasi tutte le linee',lt_f1v:'ultimo treno ~23:45–00:45',lt_f2:'Primi treni',lt_f2v:'~4:30–5:00',lt_f3:'Al binario',lt_f3v:'15–20 min prima',lt_f4:'Tariffa notturna taxi',lt_f4v:'+20% dalle 22:00 alle 5:00',
  lt_tips:'Consigli per l’ultimo treno',lt_t_a:'Controlla la <b>destinazione</b> sul tabellone: l’ultimo treno spesso non arriva al capolinea.',lt_t_b:'La trappola sono i cambi: la prima linea viaggia fino a tardi, la coincidenza forse no.',lt_t_c:'Weekend e festivi hanno un altro orario — controlla il giorno stesso.',lt_t_d:'Gli ultimi treni sono pieni. È normale: stringiti.',
  lt_planb:'Piano B — se lo perdi',lt_p1:'I <b>primi treni</b> ripartono verso le <b>5:00</b> — a Tokyo le notti sono brevi!',lt_p2:'Gli <b>internet/manga café</b> (Kaikatsu Club, Manboo!) hanno cabine private, docce e bevande gratis — pacchetto notte ~¥2.000–3.000.',lt_p3:'Il <b>karaoke tutta la notte</b> («free time») spesso costa meno di un taxi.',lt_p4:'Le app taxi <b>GO</b> o <b>Uber</b> sono in inglese; i <b>family restaurant</b> aperti 24 h sono un classico.',
  lt_note:'Ciò che salvi resta solo sul tuo telefono. Gli orari cambiano ogni marzo — verifica sempre il giorno stesso.',
  et_t1:'Mangiare',et_t2:'a Tokyo',et_card_desc:'Ramen che non delude mai, sushi sul nastro, katsu, udon e grigliate — scelte economiche e sicure in tutta Tokyo.',et_card_meta:'Provati e affidabili',
  et_sub_hub:'Scegli cosa ti va',et_sub_list:'tocca una scheda per il sito ufficiale',et_all:'Vedi tutti',spots:'posti',
  c_ramen:'Ramen',c_noodles:'Noodle',c_sushi:'Sushi',c_katsu:'Katsu e tempura',c_grill:'Griglia',
  g_ramen:'Ramen',g_abura:'Aburasoba e tsukemen',
  site:'Sito ufficiale',site_en:'Sito ufficiale (EN)',site_jp:'Sito ufficiale (JP)',nearest:'Il più vicino',find_near:'Trovane uno vicino',map:'Mappa',
  et_tip:'💡 Sono quasi tutte catene: tocca <b>Il più vicino</b> per aprire Google Maps sul locale più vicino. Spesso si paga prima al distributore di biglietti.',
  bk_eat:'Mangiare e bere'
},
ko:{
  lt_t1:'막차',lt_t2:'',lt_sub:'終電 · 귀가 걱정 끝',
  lt_tag:'☾ 나가기 전에',lt_banner:'막차',lt_banner_sub:'오늘 밤 나가시나요? 숙소행 막차 시간을 저장하고 카운트다운을 확인하세요 — 놓쳤을 때의 플랜 B까지.',
  lt_mini_unset:'막차 시간을 저장하면 실시간 카운트다운이 표시돼요',lt_mini_day:'실시간 카운트다운 · 내 막차 ~{t}',lt_mini_left:'막차까지 <b>{c}</b> 남음',lt_mini_gone:'😴 오늘 막차는 끊겼어요 — 첫차 ~5시 · 플랜 B 보기',
  lt_label:'내 막차 · ~{t}',lt_label_default:'도쿄의 일반적인 막차 · ~{t}',
  lt_gone:'끊겼어요 😴',lt_gone_sub:'오늘 밤 막차는 이미 떠났어요. 첫차는 <b>오전 5시</b>쯤 다시 다녀요 — 아래 플랜 B를 보거나 택시를 타세요.',
  lt_ok:'여유 있어요',lt_warn:'시간을 확인하세요',lt_danger:'뛰세요 — 지금 바로 역으로!',
  lt_default_note:'참고용 시간이에요(대부분의 노선은 23:45~00:45에 끝나요). 아래에 <b>내</b> 막차를 저장하면 정확한 카운트다운이 돼요.',
  lt_setup:'숙소로 돌아가기',lt_home:'어디에 묵으세요?',lt_home_ph:'호텔 이름 또는 가까운 역',lt_time:'내 막차 출발 시간',lt_save:'저장',lt_saved:'이 기기에 저장됨 ✓',lt_clear:'초기화',
  lt_find:'Google 지도에서 막차 찾기',lt_find_hint:'Google 지도에서 <b>옵션 → 막차</b>(또는 “23:59 출발”)를 선택해 마지막 연결편을 확인한 뒤, 출발 시간을 위에 입력하세요.',
  lt_jorudan:'Jorudan 막차 검색 (영어)',lt_need_home:'먼저 숙소를 입력하세요.',
  lt_facts:'알아두면 좋아요',lt_f1:'대부분의 노선',lt_f1v:'막차 ~23:45–00:45',lt_f2:'첫차',lt_f2v:'~오전 4:30–5:00',lt_f3:'승강장 도착',lt_f3v:'15–20분 전',lt_f4:'택시 심야 요금',lt_f4v:'22:00~5:00 +20%',
  lt_tips:'막차 팁',lt_t_a:'전광판의 <b>행선지</b>를 확인하세요: 막차는 종점까지 가지 않는 경우가 많아요.',lt_t_b:'환승이 함정이에요 — 첫 노선은 늦게까지 다녀도 연결편은 아닐 수 있어요.',lt_t_c:'주말과 공휴일은 시간표가 달라요 — 당일에 확인하세요.',lt_t_d:'막차는 붐벼요. 원래 그래요, 타세요.',
  lt_planb:'플랜 B — 놓쳤다면',lt_p1:'<b>첫차</b>는 <b>오전 5시</b>쯤 다시 다녀요 — 도쿄의 밤은 짧아요!',lt_p2:'<b>PC방/만화카페</b>(카이카츠 클럽, 만보!)에는 개인 부스, 샤워, 무료 음료가 있어요 — 야간 팩 ~¥2,000–3,000.',lt_p3:'<b>밤샘 노래방</b> “프리 타임”이 택시보다 싼 경우가 많아요.',lt_p4:'<b>GO</b>, <b>Uber</b> 같은 택시 앱은 영어로 쓸 수 있고, 24시간 <b>패밀리 레스토랑</b>도 좋아요.',
  lt_note:'저장한 정보는 내 휴대폰에만 남아요. 시간표는 매년 3월에 바뀌니 당일에 꼭 확인하세요.',
  et_t1:'도쿄에서',et_t2:'먹기',et_card_desc:'실패 없는 라멘, 회전초밥, 돈카츠, 우동, 고기구이 — 도쿄 곳곳에 지점이 있는 저렴하고 믿을 만한 곳.',et_card_meta:'검증된 맛집',
  et_sub_hub:'먹고 싶은 걸 고르세요',et_sub_list:'카드를 누르면 공식 사이트로',et_all:'전체 보기',spots:'곳',
  c_ramen:'라멘',c_noodles:'면 요리',c_sushi:'스시',c_katsu:'카츠와 덴푸라',c_grill:'구이',
  g_ramen:'라멘',g_abura:'아부라소바 & 츠케멘',
  site:'공식 사이트',site_en:'공식 사이트 (EN)',site_jp:'공식 사이트 (JP)',nearest:'가장 가까운 곳',find_near:'근처에서 찾기',map:'지도',
  et_tip:'💡 대부분 체인점이에요 — <b>가장 가까운 곳</b>을 누르면 Google 지도에서 가까운 지점이 열려요. 식권 자판기가 흔해요: 먼저 결제하고 식권을 건네세요.',
  bk_eat:'먹고 마시기'
},
zh:{
  lt_t1:'末班',lt_t2:'车',lt_sub:'終電 · 再也不会被困',
  lt_tag:'☾ 出门之前',lt_banner:'末班车',lt_banner_sub:'今晚要出去玩？保存你回住处的末班车，看着倒计时——错过了还有备用方案。',
  lt_mini_unset:'保存你的末班车即可显示实时倒计时',lt_mini_day:'实时倒计时 · 你的末班车 ~{t}',lt_mini_left:'末班车还剩 <b>{c}</b>',lt_mini_gone:'😴 今晚末班车已开走——首班车约5点 · 查看备用方案',
  lt_label:'你的末班车 · ~{t}',lt_label_default:'东京常见末班车 · ~{t}',
  lt_gone:'已经开走了 😴',lt_gone_sub:'今晚的末班车已经开走。首班车大约<b>早上5点</b>恢复——看看下面的备用方案，或者打车。',
  lt_ok:'放心，时间充裕',lt_warn:'注意时间',lt_danger:'快跑——马上去车站！',
  lt_default_note:'这是参考时间（大多数线路在23:45至00:45之间结束）。在下面保存<b>你的</b>末班车，倒计时才准确。',
  lt_setup:'回住处',lt_home:'你住在哪里？',lt_home_ph:'酒店名称或最近的车站',lt_time:'你的末班车出发时间',lt_save:'保存',lt_saved:'已保存在本设备 ✓',lt_clear:'重置',
  lt_find:'在 Google 地图查找我的末班车',lt_find_hint:'在 Google 地图点 <b>选项 → 末班</b>（或设为“23:59 出发”）查看今晚最后的换乘，然后在上面输入出发时间。',
  lt_jorudan:'Jorudan 末班车查询（英文）',lt_need_home:'请先填写你住在哪里。',
  lt_facts:'须知',lt_f1:'大多数线路',lt_f1v:'末班车约 23:45–00:45',lt_f2:'首班车',lt_f2v:'约 4:30–5:00',lt_f3:'到站台',lt_f3v:'提前 15–20 分钟',lt_f4:'出租车夜间费',lt_f4v:'22:00–5:00 加收 20%',
  lt_tips:'末班车小贴士',lt_t_a:'看清显示屏上的<b>终点站</b>：末班车经常不开到线路终点。',lt_t_b:'换乘才是陷阱——第一条线开得晚，换乘的线未必。',lt_t_c:'周末和节假日时刻表不同——请当天确认。',lt_t_d:'末班车很挤，这很正常，挤上去就好。',
  lt_planb:'备用方案——如果错过了',lt_p1:'<b>首班车</b>大约<b>早上5点</b>就有了——东京的夜很短！',lt_p2:'<b>网吧/漫画咖啡</b>（快活CLUB、Manboo!）有独立包间、淋浴和免费饮料——过夜套餐约 ¥2,000–3,000。',lt_p3:'<b>通宵KTV</b>的“自由时间”套餐往往比打车便宜。',lt_p4:'<b>GO</b>、<b>Uber</b> 等打车应用有英文界面；24小时<b>家庭餐厅</b>也是打发时间的好去处。',
  lt_note:'你保存的信息只留在你的手机上。时刻表每年三月调整——请务必当天确认。',
  et_t1:'吃在',et_t2:'东京',et_card_desc:'从不失手的拉面、回转寿司、炸猪排、乌冬和烤肉——东京到处都有分店的平价可靠之选。',et_card_meta:'亲测可靠',
  et_sub_hub:'想吃什么就选什么',et_sub_list:'点卡片打开官网',et_all:'查看全部',spots:'家',
  c_ramen:'拉面',c_noodles:'面食',c_sushi:'寿司',c_katsu:'炸猪排与天妇罗',c_grill:'烤肉',
  g_ramen:'拉面',g_abura:'油面与蘸面',
  site:'官网',site_en:'官网（英文）',site_jp:'官网（日文）',nearest:'最近的店',find_near:'查找附近',map:'地图',
  et_tip:'💡 大多是连锁店——点<b>最近的店</b>即可在 Google 地图打开离你最近的分店。很多店用售票机：先付款，再把餐券交给店员。',
  bk_eat:'吃喝'
}};
function etT(k,vars){
  const L=ET_TX[TP_LANG]||ET_TX.en;
  let s=(L[k]!==undefined?L[k]:ET_TX.en[k]);
  if(s===undefined)return k;
  if(vars)for(const v in vars)s=s.split('{'+v+'}').join(vars[v]);
  return s;
}

/* ── LAST TRAIN ───────────────────────────────────────────────────── */
const LT_KEY='tp_lasttrain_v1';
const LT_DEFAULT_MIN=24*60;          // 00:00 placeholder until the traveller sets theirs
let ltSavedFlash=false;
function ltLoad(){
  try{
    const v=JSON.parse(localStorage.getItem(LT_KEY)||'null');
    if(!v||typeof v!=='object')return {home:'',time:''};
    return {home:typeof v.home==='string'?v.home.slice(0,120):'',time:/^([01]\d|2[0-3]):[0-5]\d$/.test(v.time)?v.time:''};
  }catch(e){return {home:'',time:''};}
}
function ltStore(o){try{localStorage.setItem(LT_KEY,JSON.stringify(o));}catch(e){}}
/* Service-day minutes: 00:00–02:59 belong to tonight, so a 00:20 train still
   counts down at 23:50 and at 00:10. */
function ltDepMin(){
  const s=ltLoad();if(!s.time)return null;
  const p=s.time.split(':');let m=(+p[0])*60+(+p[1]);
  if(m<180)m+=1440;
  return m;
}
function ltSvcNowSec(){const d=new Date();let s=d.getHours()*3600+d.getMinutes()*60+d.getSeconds();if(s<180*60)s+=86400;return s;}
function ltFmt(min){const h=Math.floor(min/60)%24,mm=min%60;return String(h).padStart(2,'0')+':'+String(mm).padStart(2,'0');}
function ltTarget(){const m=ltDepMin();return {min:m===null?LT_DEFAULT_MIN:m,set:m!==null};}

function ltHeroHtml(){
  const tg=ltTarget();
  const remS=tg.min*60-ltSvcNowSec();
  const label=etT(tg.set?'lt_label':'lt_label_default',{t:ltFmt(tg.min)});
  const note=tg.set?'':`<div class="lt-hero-sub" style="margin-top:10px">${etT('lt_default_note')}</div>`;
  if(remS<0)return `<div class="lt-hero gone"><div class="lt-hero-label">${label}</div><div class="lt-count">${etT('lt_gone')}</div><div class="lt-hero-sub">${etT('lt_gone_sub')}</div>${note}</div>`;
  const h=Math.floor(remS/3600),m=Math.floor((remS%3600)/60),s=remS%60;
  const cls=remS>7200?'ok':(remS>1800?'warn':'danger');
  const msg=etT(remS>7200?'lt_ok':(remS>1800?'lt_warn':'lt_danger'));
  const count=(h?h+'h ':'')+m+'m '+`<span class="lt-count-sec">${String(s).padStart(2,'0')}s</span>`;
  return `<div class="lt-hero ${cls}"><div class="lt-hero-label">${label}</div><div class="lt-count">${count}</div><div class="lt-hero-sub">${msg}</div>${note}</div>`;
}
function ltMiniHtml(){
  const tg=ltTarget();
  if(!tg.set)return `<span class="ltm"><i class="ti ti-clock"></i>${etT('lt_mini_unset')}</span>`;
  const remS=tg.min*60-ltSvcNowSec();
  if(remS<0)return `<span class="ltm gone">${etT('lt_mini_gone')}</span>`;
  if(remS>4*3600)return `<span class="ltm"><i class="ti ti-clock"></i>${etT('lt_mini_day',{t:ltFmt(tg.min)})}</span>`;
  const h=Math.floor(remS/3600),m=Math.floor((remS%3600)/60);
  const cls=remS>7200?'ok':(remS>1800?'warn':'danger');
  return `<span class="ltm ${cls}"><span class="ozdot"></span>${etT('lt_mini_left',{c:(h?h+'h ':'')+m+'m'})}</span>`;
}
function ltStopTick(){if(window._ltTick){clearInterval(window._ltTick);window._ltTick=null;}}
function startLtMiniTick(id){
  ltStopTick();
  const paint=()=>{const e=document.getElementById(id);if(!e)return false;e.innerHTML=ltMiniHtml();return true;};
  if(!paint())return;
  window._ltTick=setInterval(()=>{if(!paint())ltStopTick();},15000);
}

function showLastTrain(){leaveHome();setNav('n-home');renderLastTrain();}
function ltSave(){
  const home=(document.getElementById('ltHome')||{}).value||'';
  const time=(document.getElementById('ltTime')||{}).value||'';
  ltStore({home:home.trim().slice(0,120),time:/^([01]\d|2[0-3]):[0-5]\d$/.test(time)?time:''});
  ltSavedFlash=true;renderLastTrain();
}
function ltReset(){ltStore({home:'',time:''});renderLastTrain();}
function ltOpenMaps(){
  const inp=document.getElementById('ltHome');
  const home=((inp&&inp.value)||ltLoad().home||'').trim();
  if(!home){const n=document.getElementById('ltMsg');if(n){n.textContent=etT('lt_need_home');n.style.color='#ff8092';}if(inp)inp.focus();return;}
  // Directions from "here" (Maps uses the phone's location) to where they sleep, by transit.
  window.open('https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(home+', Tokyo')+'&travelmode=transit','_blank','noopener');
}
function renderLastTrain(){
  const s=ltLoad();
  const flash=ltSavedFlash;ltSavedFlash=false;
  setScreen(`<div class="pg">
    <button class="bk" onclick="showEat()"><i class="ti ti-arrow-left"></i> ${etT('bk_eat')}</button>
    <div class="ptitle" style="color:#c89fff">${etT('lt_t1')} <span style="color:#fff">${etT('lt_t2')}</span></div>
    <div class="psub">${etT('lt_sub')}</div>
    <div id="ltHeroWrap">${ltHeroHtml()}</div>
    <div class="section-block lt-form">
      <div class="section-title"><i class="ti ti-home-2"></i> ${etT('lt_setup')}</div>
      <label class="lt-lbl" for="ltHome">${etT('lt_home')}</label>
      <input id="ltHome" class="lt-in" type="text" maxlength="120" autocomplete="off" placeholder="${escapeHtml(etT('lt_home_ph'))}" value="${escapeHtml(s.home)}">
      <label class="lt-lbl" for="ltTime">${etT('lt_time')}</label>
      <div class="lt-row">
        <input id="ltTime" class="lt-in lt-time" type="time" value="${escapeHtml(s.time)}">
        <button class="lt-btn" onclick="ltSave()"><i class="ti ti-device-floppy"></i> ${etT('lt_save')}</button>
        ${s.home||s.time?`<button class="lt-btn ghost" onclick="ltReset()">${etT('lt_clear')}</button>`:''}
      </div>
      <div id="ltMsg" class="lt-msg">${flash?etT('lt_saved'):''}</div>
      <button class="lt-live" onclick="ltOpenMaps()"><i class="ti ti-route"></i> ${etT('lt_find')}</button>
      <div class="lt-hint">${etT('lt_find_hint')}</div>
      <a class="lt-link" href="https://world.jorudan.co.jp/mln/en/" target="_blank" rel="noopener"><i class="ti ti-external-link"></i> ${etT('lt_jorudan')}</a>
    </div>
    <div class="facts-grid">
      <div class="fact-row"><span class="fact-label">${etT('lt_f1')}</span><span class="fact-value">${etT('lt_f1v')}</span></div>
      <div class="fact-row"><span class="fact-label">${etT('lt_f2')}</span><span class="fact-value">${etT('lt_f2v')}</span></div>
      <div class="fact-row"><span class="fact-label">${etT('lt_f3')}</span><span class="fact-value">${etT('lt_f3v')}</span></div>
      <div class="fact-row"><span class="fact-label">${etT('lt_f4')}</span><span class="fact-value">${etT('lt_f4v')}</span></div>
    </div>
    <div class="tips-block"><div class="tips-title"><i class="ti ti-bulb"></i> ${etT('lt_tips')}</div><ul class="tips-list">
      <li>${etT('lt_t_a')}</li><li>${etT('lt_t_b')}</li><li>${etT('lt_t_c')}</li><li>${etT('lt_t_d')}</li>
    </ul></div>
    <div class="tips-block"><div class="tips-title"><i class="ti ti-moon"></i> ${etT('lt_planb')}</div><ul class="tips-list">
      <li>${etT('lt_p1')}</li><li>${etT('lt_p2')}</li><li>${etT('lt_p3')}</li><li>${etT('lt_p4')}</li>
    </ul></div>
    <div class="lt-note">⚠️ ${etT('lt_note')}</div>
  </div>`);
  // Refresh only the countdown, once a second
  ltStopTick();
  window._ltTick=setInterval(()=>{
    const w=document.getElementById('ltHeroWrap');
    if(!w){ltStopTick();return;}
    w.innerHTML=ltHeroHtml();
  },1000);
}

/* ── EAT AT TOKYO ─────────────────────────────────────────────────── */
/* site: official page (English when the chain has one).
   near: Google Maps search that lands on the closest branch.
   map:  a specific address, for single-shop places.            */
const EAT_TOKYO=[
  {id:'ichiran',n:'Ichiran',jp:'一蘭',k:'ramen',g:'ramen',type:'Tonkotsu ramen',area:'Many branches · some 24h',
   site:'https://en.ichiran.com/',lang:'en',near:'Ichiran ramen',
   d:{en:'Famous Hakata tonkotsu ramen, eaten in your own solo booth. Fill in a sheet to choose richness, garlic, spice and noodle firmness.',
      es:'Famoso ramen tonkotsu de Hakata que se come en tu propia cabina individual. Rellenas una hoja para elegir intensidad, ajo, picante y dureza del fideo.',
      fr:'Célèbre ramen tonkotsu de Hakata, dégusté dans votre propre box individuel. Une fiche permet de choisir richesse, ail, piment et fermeté des nouilles.',
      it:'Il famoso ramen tonkotsu di Hakata, da mangiare nel tuo box individuale. Compili un foglio per scegliere intensità, aglio, piccante e consistenza.',
      ko:'1인 칸막이 좌석에서 먹는 유명한 하카타 돈코츠 라멘. 주문표로 국물 농도, 마늘, 매운맛, 면 익힘을 고를 수 있어요.',
      zh:'著名的博多豚骨拉面，在独立隔间里享用。填写点餐单选择浓度、蒜、辣度和面的软硬。'}},
  {id:'mutekiya',n:'Mutekiya',jp:'麺創房 無敵家',k:'ramen',g:'ramen',type:'Tonkotsu ramen',area:'Ikebukuro · open till 4 AM',
   site:'https://www.mutekiya.com/en/index.html',lang:'en',map:'麺創房 無敵家 東京都豊島区南池袋1-17-1',
   d:{en:'Ikebukuro legend: creamy pork-bone broth with rich back fat and melt-in-your-mouth chashu. 3 min from the station’s east exit, open until 4 AM — there’s usually a queue.',
      es:'Leyenda de Ikebukuro: caldo cremoso de hueso de cerdo con grasa de lomo y un chashu que se deshace en la boca. A 3 min de la salida este, abierto hasta las 4:00; suele haber cola.',
      fr:'Légende d’Ikebukuro : bouillon crémeux d’os de porc, gras de dos et chashu fondant. À 3 min de la sortie est, ouvert jusqu’à 4h — il y a souvent la queue.',
      it:'Leggenda di Ikebukuro: brodo cremoso di ossa di maiale con lardo e chashu che si scioglie in bocca. A 3 min dall’uscita est, aperto fino alle 4:00 — di solito c’è la fila.',
      ko:'이케부쿠로의 전설: 진한 돼지뼈 크림 국물에 등지방, 입에서 녹는 차슈. 동쪽 출구에서 3분, 새벽 4시까지 영업 — 보통 줄이 있어요.',
      zh:'池袋传奇：浓郁奶白的猪骨汤加背脂，叉烧入口即化。离车站东口3分钟，营业到凌晨4点——通常要排队。'}},
  {id:'iekei',n:'Yokohama Iekei ramen',jp:'横浜家系ラーメン',k:'ramen',g:'ramen',type:'Iekei · tonkotsu-shoyu',area:'Shops all over Tokyo',
   site:'',near:'家系ラーメン',
   d:{en:'A ramen that never fails. Thick pork-and-soy broth, chewy thick noodles, spinach, nori and chashu — choose noodle firmness, richness and oil, and grab the free rice where it’s offered.',
      es:'Un ramen que nunca falla. Caldo espeso de cerdo y soja, fideos gruesos y firmes, espinacas, alga nori y chashu: elige dureza, intensidad y grasa, y pide el arroz gratis donde lo ofrezcan.',
      fr:'Un ramen qui ne déçoit jamais. Bouillon épais porc-soja, grosses nouilles fermes, épinards, nori et chashu — choisissez fermeté, richesse et gras, et profitez du riz offert quand il y en a.',
      it:'Un ramen che non delude mai. Brodo denso di maiale e soia, noodle spessi e sodi, spinaci, nori e chashu — scegli consistenza, intensità e grasso, e approfitta del riso gratis dove c’è.',
      ko:'실패 없는 라멘. 진한 돼지뼈 간장 국물, 쫄깃한 굵은 면, 시금치, 김, 차슈 — 면 익힘, 농도, 기름 양을 고르고 무료 밥이 있으면 꼭 드세요.',
      zh:'从不失手的拉面。浓厚的猪骨酱油汤、筋道粗面、菠菜、海苔和叉烧——可选面的软硬、浓度和油量，有免费米饭的店一定要配上。'}},
  {id:'aburarakucho',n:'Aburarakucho',jp:'油らく町',k:'aburasoba',g:'abura',type:'Aburasoba',area:'Higashi-Ueno',
   site:'',map:'油らく町 東京都台東区東上野5-1-9',
   d:{en:'Cozy aburasoba (brothless ramen): noodles tossed in a savoury soy-oil sauce. Add vinegar and chilli oil to taste — same price for any size.',
      es:'Aburasoba (ramen sin caldo) en un local acogedor: fideos con una salsa sabrosa de soja y aceite. Añade vinagre y aceite picante al gusto; el mismo precio para cualquier tamaño.',
      fr:'Aburasoba (ramen sans bouillon) dans un petit local : nouilles nappées d’une sauce soja-huile. Ajoutez vinaigre et huile pimentée — même prix quelle que soit la taille.',
      it:'Aburasoba (ramen senza brodo) in un locale accogliente: noodle conditi con salsa di soia e olio. Aggiungi aceto e olio piccante — stesso prezzo per ogni porzione.',
      ko:'아늑한 아부라소바(국물 없는 라멘) 가게: 간장 기름 소스에 버무린 면. 식초와 라유를 취향껏 — 양에 상관없이 같은 가격.',
      zh:'温馨的油面（无汤拉面）小店：面条拌上咸香的酱油油汁，可按口味加醋和辣油——大小份同价。'}},
  {id:'tantan',n:'Tantan Tsukemen Asakusa Seimenjo',jp:'担々つけ麺 浅草製麺所',k:'tsukemen',g:'abura',type:'Tsukemen · tantan',area:'Asakusa',
   site:'',map:'担々つけ麺 浅草製麺所 東京都台東区浅草6-9-4',
   d:{en:'Handmade noodles with a spicy sesame dipping broth. Rich and moreish.',
      es:'Fideos hechos a mano con un caldo para mojar de sésamo picante. Intenso y adictivo.',
      fr:'Nouilles maison avec un bouillon à tremper au sésame pimenté. Riche et addictif.',
      it:'Noodle fatti a mano con un brodo piccante al sesamo in cui intingerli. Ricco e irresistibile.',
      ko:'수타면을 매콤한 참깨 츠케지루에 찍어 먹어요. 진하고 자꾸 생각나는 맛.',
      zh:'手工面配香辣芝麻蘸汁，浓郁又上瘾。'}},
  {id:'kura',n:'Kura Sushi',jp:'くら寿司',k:'sushi',g:'',type:'Kaiten sushi',area:'Branches all over Tokyo',
   site:'https://www.kurasushi.co.jp/en/',lang:'en',near:'くら寿司',
   d:{en:'Fun, cheap conveyor-belt sushi. Order on the touch screen; every 5 empty plates you drop in the slot spin the Bikkura-pon prize game.',
      es:'Sushi en cinta divertido y barato. Pides en la pantalla táctil y cada 5 platos que metes en la ranura activan el juego de premios Bikkura-pon.',
      fr:'Sushi sur tapis roulant ludique et pas cher. Commande sur écran tactile ; toutes les 5 assiettes glissées dans la fente lancent le jeu Bikkura-pon.',
      it:'Sushi sul nastro divertente ed economico. Ordini dal touch screen; ogni 5 piatti infilati nella fessura parte il gioco a premi Bikkura-pon.',
      ko:'재미있고 저렴한 회전초밥. 터치스크린으로 주문하고, 빈 접시 5장을 넣을 때마다 경품 게임 빗쿠라퐁이 돌아가요.',
      zh:'好玩又便宜的回转寿司。用触摸屏点餐，每投入5个空盘就能玩一次 Bikkura-pon 抽奖游戏。'}},
  {id:'sushiro',n:'Sushiro',jp:'スシロー',k:'sushi',g:'',type:'Kaiten sushi',area:'Branches all over Tokyo',
   site:'https://www.akindo-sushiro.co.jp/en/',lang:'en',near:'スシロー',
   d:{en:'Japan’s biggest conveyor-belt sushi chain: fresh toppings and well-made rice, 100+ items, plates from ¥120. Touch-panel ordering in English.',
      es:'La mayor cadena de sushi en cinta de Japón: ingredientes frescos y arroz bien hecho, más de 100 platos, desde ¥120 el plato. Se pide en una pantalla táctil en inglés.',
      fr:'La plus grande chaîne de sushi sur tapis roulant du Japon : produits frais, riz soigné, plus de 100 plats, assiettes dès 120 ¥. Commande sur écran tactile en anglais.',
      it:'La più grande catena di sushi sul nastro del Giappone: ingredienti freschi, riso curato, oltre 100 piatti, da ¥120 a piatto. Ordini dal touch screen in inglese.',
      ko:'일본 최대 회전초밥 체인: 신선한 네타와 정성스러운 밥, 100가지 이상의 메뉴, 한 접시 ¥120부터. 영어 터치패널로 주문.',
      zh:'日本最大的回转寿司连锁：食材新鲜、米饭讲究，100多种菜品，每盘¥120起，触摸屏可用英文点餐。'}},
  {id:'katsuya',n:'Katsuya',jp:'かつや',k:'tonkatsu',g:'',type:'Tonkatsu · katsudon',area:'Branches all over Tokyo',
   site:'https://www.arclandservice.co.jp/katsuya/',lang:'jp',near:'かつや',
   d:{en:'Crispy tonkatsu and katsudon with great value for money — a quick, filling meal.',
      es:'Tonkatsu crujiente y katsudon con una relación calidad-precio genial: una comida rápida y contundente.',
      fr:'Tonkatsu croustillant et katsudon à petit prix — un repas rapide et copieux.',
      it:'Tonkatsu croccante e katsudon a ottimo prezzo — un pasto veloce e sostanzioso.',
      ko:'바삭한 돈카츠와 가츠동, 가성비 최고 — 빠르고 든든한 한 끼.',
      zh:'酥脆炸猪排和猪排饭，性价比超高——快速又管饱。'}},
  {id:'tenya',n:'Tendon Tenya',jp:'天丼てんや',k:'tempura',g:'',type:'Tempura · tendon',area:'Branches all over Tokyo',
   site:'https://www.tenya.co.jp/english/',lang:'en',near:'天丼てんや',
   d:{en:'Tasty, affordable tendon (tempura over rice). A reliable quick meal, with an English menu.',
      es:'Tendon (tempura sobre arroz) rico y asequible. Una comida rápida y fiable, con menú en inglés.',
      fr:'Tendon (tempura sur riz) savoureux et abordable. Un repas rapide et fiable, menu en anglais.',
      it:'Tendon (tempura sul riso) gustoso ed economico. Un pasto veloce e affidabile, con menu in inglese.',
      ko:'맛있고 저렴한 텐동(튀김덮밥). 영어 메뉴가 있는 믿을 만한 한 끼.',
      zh:'美味实惠的天丼（天妇罗盖饭），有英文菜单，快速可靠。'}},
  {id:'marugame',n:'Marugame Seimen',jp:'丸亀製麺',k:'udon',g:'',type:'Udon',area:'Branches all over Tokyo',
   site:'https://www.marugame.com/',lang:'jp',near:'丸亀製麺',
   d:{en:'Udon made fresh in front of you, great quality for the price. Grab a tray, pick your udon, then add tempura from the counter.',
      es:'Udon hecho al momento delante de ti, gran calidad por su precio. Coge una bandeja, elige tu udon y añade tempura del mostrador.',
      fr:'Udon faits devant vous, excellent rapport qualité-prix. Prenez un plateau, choisissez vos udon, puis ajoutez des tempuras au comptoir.',
      it:'Udon fatti al momento davanti a te, ottima qualità per il prezzo. Prendi un vassoio, scegli l’udon e aggiungi tempura dal bancone.',
      ko:'눈앞에서 바로 뽑는 우동, 가격 대비 품질 최고. 쟁반을 들고 우동을 고른 뒤 카운터에서 튀김을 추가하세요.',
      zh:'现场现做的乌冬，物美价廉。拿托盘、选乌冬，再从柜台加天妇罗。'}},
  {id:'torikizoku',n:'Torikizoku',jp:'鳥貴族',k:'yakitori',g:'',type:'Yakitori · izakaya',area:'Branches all over Tokyo',
   site:'https://www.torikizoku.co.jp/',lang:'jp',near:'鳥貴族',
   d:{en:'Lively yakitori izakaya with one single price for every item on the menu. Cheap, tasty skewers — great for a casual night.',
      es:'Izakaya de yakitori animado con un precio único para todo el menú. Brochetas baratas y ricas: ideal para una noche tranquila.',
      fr:'Izakaya yakitori animé avec un prix unique pour toute la carte. Brochettes pas chères et savoureuses — parfait pour une soirée détendue.',
      it:'Izakaya di yakitori vivace con un prezzo unico per tutto il menu. Spiedini economici e gustosi — perfetto per una serata informale.',
      ko:'모든 메뉴가 같은 가격인 활기찬 야키토리 이자카야. 싸고 맛있는 꼬치 — 편한 저녁에 딱.',
      zh:'热闹的烤鸡串居酒屋，全菜单统一价格。便宜好吃的串烧——适合轻松的夜晚。'}},
  {id:'anan',n:'Shichirin Yakiniku Anan',jp:'七輪焼肉 安安',k:'yakiniku',g:'',type:'Yakiniku',area:'Branches across Tokyo',
   site:'https://anan.fuji-tatsu.co.jp/',lang:'jp',near:'七輪焼肉 安安',
   d:{en:'Grill-your-own yakiniku over a charcoal shichirin, with cheap meat and very cheap drinks.',
      es:'Yakiniku que te haces tú mismo en un shichirin de carbón, con carne barata y bebidas muy baratas.',
      fr:'Yakiniku à griller soi-même sur un shichirin au charbon, viande pas chère et boissons très bon marché.',
      it:'Yakiniku da grigliare da sé su uno shichirin a carbone, con carne economica e bevande a prezzi bassissimi.',
      ko:'숯불 시치린에서 직접 구워 먹는 야키니쿠. 고기도 싸고 술은 더 싸요.',
      zh:'在炭火七轮上自己烤的烤肉，肉便宜，饮料更便宜。'}}
];
const ET_CATS=[
  {tag:'ramen',emo:'🍜',kinds:['ramen','aburasoba','tsukemen']},
  {tag:'noodles',emo:'🥢',kinds:['udon','aburasoba','tsukemen']},
  {tag:'sushi',emo:'🍣',kinds:['sushi']},
  {tag:'katsu',emo:'🍤',kinds:['tonkatsu','tempura']},
  {tag:'grill',emo:'🍢',kinds:['yakitori','yakiniku']}
];
let etTag='all';
function etList(tag){const c=ET_CATS.find(x=>x.tag===tag);return c?EAT_TOKYO.filter(r=>c.kinds.includes(r.k)):EAT_TOKYO;}
function etMapUrl(r){return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(r.map||r.near);}
function etOpen(id,mode){
  const r=EAT_TOKYO.find(x=>x.id===id);if(!r)return;
  const url=(mode!=='map'&&r.site)?r.site:etMapUrl(r);
  window.open(url,'_blank','noopener');
}
function showEatTokyo(){
  leaveHome();setNav('n-home');
  const cards=ET_CATS.map(c=>`<div class="hcard am-h" onclick="showEatTokyoCat('${c.tag}')"><div class="hpulse"></div><div class="hcico-emo">${c.emo}</div><div class="hctitle">${etT('c_'+c.tag)}</div><div class="hcsub">${etList(c.tag).length} ${etT('spots')}</div><div class="hcarr"><i class="ti ti-arrow-up-right"></i></div></div>`).join('');
  setScreen(`<div class="pg">
    <button class="bk" onclick="showEat()"><i class="ti ti-arrow-left"></i> ${etT('bk_eat')}</button>
    <div class="ptitle" style="color:#ffaa00">${etT('et_t1')} <span style="color:#fff">${etT('et_t2')}</span></div>
    <div class="psub">${etT('et_sub_hub')}</div>
    <div class="hgrid">${cards}</div>
    <button class="hub-all am" onclick="showEatTokyoCat('all')">🍽️ ${etT('et_all')} · ${EAT_TOKYO.length} ${etT('spots')}</button>
    <div class="section-block" style="margin-top:14px"><div class="section-body">${etT('et_tip')}</div></div>
  </div>`);
}
function showEatTokyoCat(tag){leaveHome();setNav('n-home');etTag=ET_CATS.some(c=>c.tag===tag)?tag:'all';renderEatTokyo();}
function etCard(r){
  const desc=r.d[TP_LANG]||r.d.en;
  const siteLbl=r.site?etT(r.lang==='en'?'site_en':'site_jp'):etT('find_near');
  const second=r.site?`<button class="et-btn" onclick="event.stopPropagation();etOpen('${r.id}','map')"><i class="ti ti-map-pin"></i>${etT(r.map?'map':'nearest')}</button>`:'';
  return `<div class="ecard illus et-card" onclick="etOpen('${r.id}')">`+
    `<div class="ec-ico">${ET_ILLUS[r.k]||''}</div>`+
    `<div class="ec-body"><div class="ecard-name">${r.n} <span class="et-jp">${r.jp}</span></div><div class="ecard-desc">${desc}</div>`+
    `<div class="ecard-meta"><div class="em"><i class="ti ti-tools-kitchen-2" style="color:#ffaa00"></i>${r.type}</div><div class="em"><i class="ti ti-map-pin" style="color:#ffaa00"></i>${r.area}</div></div>`+
    `<div class="et-acts"><button class="et-btn main" onclick="event.stopPropagation();etOpen('${r.id}')"><i class="ti ${r.site?'ti-world':'ti-map-search'}"></i>${siteLbl}</button>${second}</div></div></div>`;
}
function renderEatTokyo(){
  const list=etList(etTag);
  const cat=ET_CATS.find(c=>c.tag===etTag);
  const label=cat?`${cat.emo} ${etT('c_'+cat.tag)}`:`🍽️ ${etT('et_all')}`;
  let cards;
  if(etTag==='ramen'){
    // Two groups only: every ramen together, then the brothless/dipping styles.
    cards=[['ramen','🍜','g_ramen'],['abura','🍥','g_abura']].map(([g,emo,key])=>{
      const items=list.filter(r=>r.g===g);
      return items.length?`<div class="sos-h" style="color:#ffd28f;margin-top:14px">${emo} ${etT(key)}</div>`+items.map(etCard).join(''):'';
    }).join('');
  }else cards=list.map(etCard).join('');
  setScreen(`<div class="pg">
    <button class="bk" onclick="showEatTokyo()"><i class="ti ti-arrow-left"></i> ${etT('et_t1')} ${etT('et_t2')}</button>
    <div class="ptitle" style="color:#ffaa00">${etT('et_t1')} <span style="color:#fff">${etT('et_t2')}</span></div>
    <div class="psub">${label} · ${list.length} ${etT('spots')} · ${etT('et_sub_list')}</div>
    ${cards}
  </div>`);
}
/* Short meta labels on the Eat at Tokyo cards ("Kaiten sushi · Branches all
   over Tokyo"), registered as `terms` so translateUI() swaps each segment. */
(function(){
  const M={
    es:{'Tonkotsu ramen':'Ramen tonkotsu','Many branches':'Muchos locales','some 24h':'algunos 24 h','open till 4 AM':'abierto hasta las 4:00','Iekei':'Iekei','tonkotsu-shoyu':'tonkotsu-soja','Shops all over Tokyo':'Locales por todo Tokio','Kaiten sushi':'Sushi en cinta','Branches all over Tokyo':'Locales por todo Tokio','Branches across Tokyo':'Varios locales en Tokio','Tonkatsu':'Tonkatsu','katsudon':'katsudon','Tempura':'Tempura','tendon':'tendon','Udon':'Udon','Yakitori':'Yakitori','izakaya':'izakaya','Yakiniku':'Yakiniku','Aburasoba':'Aburasoba','Tsukemen':'Tsukemen','tantan':'tantan'},
    fr:{'Tonkotsu ramen':'Ramen tonkotsu','Many branches':'Nombreuses adresses','some 24h':'certaines 24 h/24','open till 4 AM':'ouvert jusqu’à 4h','tonkotsu-shoyu':'tonkotsu-soja','Shops all over Tokyo':'Partout à Tokyo','Kaiten sushi':'Sushi sur tapis','Branches all over Tokyo':'Partout à Tokyo','Branches across Tokyo':'Plusieurs adresses à Tokyo'},
    it:{'Tonkotsu ramen':'Ramen tonkotsu','Many branches':'Molti locali','some 24h':'alcuni 24 h','open till 4 AM':'aperto fino alle 4:00','tonkotsu-shoyu':'tonkotsu-soia','Shops all over Tokyo':'Locali in tutta Tokyo','Kaiten sushi':'Sushi sul nastro','Branches all over Tokyo':'Locali in tutta Tokyo','Branches across Tokyo':'Diversi locali a Tokyo'},
    ko:{'Tonkotsu ramen':'돈코츠 라멘','Many branches':'지점 다수','some 24h':'일부 24시간','Ikebukuro':'이케부쿠로','open till 4 AM':'새벽 4시까지','Iekei':'이에케이','tonkotsu-shoyu':'돈코츠 쇼유','Shops all over Tokyo':'도쿄 곳곳','Kaiten sushi':'회전초밥','Branches all over Tokyo':'도쿄 곳곳에 지점','Branches across Tokyo':'도쿄 여러 지점','Tonkatsu':'돈카츠','katsudon':'가츠동','Tempura':'덴푸라','tendon':'텐동','Udon':'우동','Yakitori':'야키토리','izakaya':'이자카야','Yakiniku':'야키니쿠','Aburasoba':'아부라소바','Tsukemen':'츠케멘','tantan':'탄탄','Higashi-Ueno':'히가시우에노','Asakusa':'아사쿠사'},
    zh:{'Tonkotsu ramen':'豚骨拉面','Many branches':'分店众多','some 24h':'部分24小时','Ikebukuro':'池袋','open till 4 AM':'营业至凌晨4点','Iekei':'家系','tonkotsu-shoyu':'豚骨酱油','Shops all over Tokyo':'东京随处可见','Kaiten sushi':'回转寿司','Branches all over Tokyo':'东京各地有分店','Branches across Tokyo':'东京多家分店','Tonkatsu':'炸猪排','katsudon':'猪排饭','Tempura':'天妇罗','tendon':'天丼','Udon':'乌冬','Yakitori':'烤鸡串','izakaya':'居酒屋','Yakiniku':'烤肉','Aburasoba':'油面','Tsukemen':'蘸面','tantan':'担担','Higashi-Ueno':'东上野','Asakusa':'浅草'}
  };
  if(typeof I18N_CONTENT==='undefined')return;
  for(const l in M){const d=I18N_CONTENT[l];if(!d)continue;d.terms=d.terms||{};for(const k in M[l])if(d.terms[k]===undefined)d.terms[k]=M[l][k];}
})();

function showExplore(){
  leaveHome();setNav('n-home');
  setScreen(`<div class="pg">
    <button class="bk" onclick="showHome()"><i class="ti ti-arrow-left"></i> Home</button>
    <div class="ptitle" style="color:#00d2ff">Explore <span style="color:#fff">Tokyo</span></div>
    <div class="psub">Free · Day trips · Islands · Events</div>
    <div class="ecard illus ec-gd" style="border-color:rgba(62,230,193,0.45);background:rgba(62,230,193,0.1);cursor:pointer" onclick="showGuides()">
      <div class="ec-ico">${ICON_GUIDE}</div>
      <div class="ec-body">
        <div class="ecard-name" style="color:#aef5e4">${gT('card')}</div>
        <div class="ecard-desc">${gT('cardD')}</div>
        <div class="ecard-meta"><div class="em" style="color:#aef5e4"><i class="ti ti-language" style="color:#3ee6c1"></i>${gT('cardM1')}</div><div class="em"><i class="ti ti-world" style="color:#3ee6c1"></i>${gT('cardM2')}</div></div>
      </div>
      <div class="ecarr" style="color:#3ee6c1"><i class="ti ti-arrow-up-right"></i></div>
    </div>
    <div class="ecard illus ec-cy" style="border-color:rgba(0,210,255,0.4);background:rgba(0,210,255,0.1)" onclick="showFreeList()">
      <div class="ec-ico">${ICON_FREE}</div>
      <div class="ec-body">
        <div class="ecard-name" style="color:#a8e9ff">Free things to do</div>
        <div class="ecard-desc">Hidden viewpoints, sumo training, brewery tours, projection mapping, free walking tours.</div>
        <div class="ecard-meta"><div class="em" style="color:#a8e9ff"><i class="ti ti-coin-off" style="color:#00d2ff"></i>Mostly free</div><div class="em"><i class="ti ti-map-pin"></i>${FREE.length} spots</div></div>
      </div>
      <div class="ecarr" style="color:#00d2ff"><i class="ti ti-arrow-up-right"></i></div>
    </div>
    <div class="ecard illus ec-cy" style="border-color:rgba(0,210,255,0.4);background:rgba(0,210,255,0.1);cursor:pointer" onclick="showTripsList()">
      <div class="ec-ico">${ICON_TRIP}</div>
      <div class="ec-body">
        <div class="ecard-name" style="color:#a8e9ff">One day trips</div>
        <div class="ecard-desc">Kamakura, Mt Fuji, Hakone, Nikko, Kawagoe, Mt Takao — escapes within 2 hours.</div>
        <div class="ecard-meta"><div class="em" style="color:#a8e9ff"><i class="ti ti-train" style="color:#00d2ff"></i>${TRIPS.length} destinations</div><div class="em"><i class="ti ti-map-pin"></i>By train</div></div>
      </div>
      <div class="ecarr" style="color:#00d2ff"><i class="ti ti-arrow-up-right"></i></div>
    </div>
    <div class="ecard illus ec-cy" style="border-color:rgba(0,210,255,0.4);background:rgba(0,210,255,0.1)" onclick="window.open('https://www.gotokyo.org/book/actibook/2101_tokyoislands_EN/HTML5/pc.html#/page/1','_blank','noopener')">
      <div class="ec-ico">${ICON_ISLAND}</div>
      <div class="ec-body">
        <div class="ecard-name" style="color:#a8e9ff">Tokyo islands</div>
        <div class="ecard-desc">Oshima, Niijima, Hachijojima and more — volcanic, wild, reachable by ferry or plane. Official island guide.</div>
        <div class="ecard-meta"><div class="em" style="color:#a8e9ff"><i class="ti ti-ship" style="color:#00d2ff"></i>Ferry · Plane</div><div class="em"><i class="ti ti-external-link" style="color:#00d2ff"></i>Open guide</div></div>
      </div>
      <div class="ecarr" style="color:#00d2ff"><i class="ti ti-external-link"></i></div>
    </div>
    <div class="ecard illus ec-am" style="border-color:rgba(255,170,0,0.4);background:rgba(255,170,0,0.1);cursor:pointer" onclick="nav('events')">
      <div class="ec-ico">${ICON_EVENTS}</div>
      <div class="ec-body">
        <div class="ecard-name" style="color:#ffd28f">Events this week</div>
        <div class="ecard-desc">Festivals, exhibitions and seasonal events curated by Tokyo's official tourism board.</div>
        <div class="ecard-meta"><div class="em" style="color:#ffd28f"><i class="ti ti-calendar" style="color:#ffaa00"></i>Go Tokyo · Official</div></div>
      </div>
      <div class="ecarr" style="color:#ffaa00"><i class="ti ti-arrow-up-right"></i></div>
    </div>
  </div>`);
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   OFFICIAL TRAVEL GUIDE
   Tokyo Convention & Visitors Bureau guidebook, hosted by Go Tokyo.
   Nothing is stored in the app: "Read" opens the official online viewer
   (loads page by page) and "Download PDF" opens the official PDF.
   Only the small cover thumbnails live in /guides/.
   When a new edition comes out, update GUIDE_EDITION (and the covers).
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const GUIDE_EDITION='AO2_2603';
const GUIDE_BASE='https://www.gotokyo.org/book/';
const GUIDE_LANGS=[
  {c:'en',f:'🇬🇧',n:'English', code:'EN',mb:94,page:'en/list/1116/'},
  {c:'es',f:'🇪🇸',n:'Español', code:'ES',mb:93,page:'et/list/1156/'},
  {c:'fr',f:'🇫🇷',n:'Français',code:'FR',mb:92,page:'et/list/1154/'},
  {c:'it',f:'🇮🇹',n:'Italiano',code:'IT',mb:91,page:'et/list/1157/'},
  {c:'de',f:'🇩🇪',n:'Deutsch', code:'DE',mb:92,page:'et/list/1155/'}
];
function guideViewerUrl(g){return GUIDE_BASE+'actibook/'+GUIDE_EDITION+'_tg_'+g.code+'/?detailFlg=0';}
function guidePdfUrl(g){return GUIDE_BASE+'wp-content/uploads/2026/03/'+GUIDE_EDITION+'_tg_low_'+g.code+'.pdf';}
function guidePageUrl(g){return GUIDE_BASE+g.page;}
function guideCover(g){return 'guides/cover-'+g.c+'.jpg';}

const GUIDE_TXT={
en:{
  title1:'Travel',title2:'Guide',sub:'Official guidebook · Tokyo Convention & Visitors Bureau',
  lang:'Guide language',pages:'88 pages',online:'Online viewer · Go Tokyo',coverAlt:'Cover of the Tokyo travel guide in {lang}',
  disc:'Show it for discounts',discUntil:'Valid until Mar 31, 2027',
  read:'Read the guide',pdf:'Download PDF · {n} MB',
  note:'The viewer loads page by page. The PDF is about {n} MB, so better on Wi‑Fi — once downloaded, it stays on your phone.',
  howT:'How the discounts work',how:'Places marked with the %OFF symbol give visitors from overseas a discount when you show this guidebook. Conditions vary, so ask at the counter.',
  more:'Guide page on Go Tokyo',moreS:'gotokyo.org · the guide in 9 languages',
  aboutT:'About this guide',about:'Published by the Tokyo Convention & Visitors Bureau and hosted on Go Tokyo, its official site. The content is not produced by Tokyo Pulse.',
  card:'Official travel guide',cardD:'Tokyo’s official guidebook: neighbourhoods, maps, transport and discount spots.',cardM1:'5 languages',cardM2:'Go Tokyo · Official'
},
es:{
  title1:'Guía',title2:'turística',sub:'Guía oficial · Tokyo Convention & Visitors Bureau',
  lang:'Idioma de la guía',pages:'88 páginas',online:'Visor online · Go Tokyo',coverAlt:'Portada de la guía turística de Tokio en {lang}',
  disc:'Enséñala para tener descuentos',discUntil:'Válido hasta el 31 mar 2027',
  read:'Leer la guía',pdf:'Descargar PDF · {n} MB',
  note:'El visor carga página a página. El PDF pesa unos {n} MB, mejor con wifi; una vez descargado, se queda en tu móvil.',
  howT:'Cómo funcionan los descuentos',how:'Los sitios con el símbolo %OFF hacen descuento a los visitantes extranjeros que enseñan esta guía. Las condiciones cambian según el sitio, así que pregunta al llegar.',
  more:'Página de la guía en Go Tokyo',moreS:'gotokyo.org · la guía en 9 idiomas',
  aboutT:'Sobre esta guía',about:'Publicada por la Tokyo Convention & Visitors Bureau y alojada en Go Tokyo, su web oficial. El contenido no lo ha elaborado Tokyo Pulse.',
  card:'Guía turística oficial',cardD:'La guía oficial de Tokio: barrios, mapas, transporte y sitios con descuento.',cardM1:'5 idiomas',cardM2:'Go Tokyo · Oficial'
},
fr:{
  title1:'Guide',title2:'touristique',sub:'Guide officiel · Tokyo Convention & Visitors Bureau',
  lang:'Langue du guide',pages:'88 pages',online:'Lecteur en ligne · Go Tokyo',coverAlt:'Couverture du guide touristique de Tokyo en {lang}',
  disc:'Montrez-le pour des réductions',discUntil:'Valable jusqu’au 31 mars 2027',
  read:'Lire le guide',pdf:'Télécharger le PDF · {n} Mo',
  note:'Le lecteur charge page par page. Le PDF fait environ {n} Mo, de préférence en Wi‑Fi ; une fois téléchargé, il reste sur votre téléphone.',
  howT:'Comment fonctionnent les réductions',how:'Les lieux marqués du symbole %OFF accordent une réduction aux visiteurs étrangers qui présentent ce guide. Les conditions varient : renseignez-vous sur place.',
  more:'Page du guide sur Go Tokyo',moreS:'gotokyo.org · le guide en 9 langues',
  aboutT:'À propos de ce guide',about:'Publié par le Tokyo Convention & Visitors Bureau et hébergé sur Go Tokyo, son site officiel. Le contenu n’est pas produit par Tokyo Pulse.',
  card:'Guide touristique officiel',cardD:'Le guide officiel de Tokyo : quartiers, plans, transports et adresses à prix réduit.',cardM1:'5 langues',cardM2:'Go Tokyo · Officiel'
},
it:{
  title1:'Guida',title2:'turistica',sub:'Guida ufficiale · Tokyo Convention & Visitors Bureau',
  lang:'Lingua della guida',pages:'88 pagine',online:'Visualizzatore online · Go Tokyo',coverAlt:'Copertina della guida turistica di Tokyo in {lang}',
  disc:'Mostrala per avere sconti',discUntil:'Valido fino al 31 mar 2027',
  read:'Leggi la guida',pdf:'Scarica il PDF · {n} MB',
  note:'Il visualizzatore carica una pagina alla volta. Il PDF pesa circa {n} MB, meglio con il Wi‑Fi; una volta scaricato, resta sul telefono.',
  howT:'Come funzionano gli sconti',how:'I luoghi con il simbolo %OFF fanno uno sconto ai visitatori stranieri che mostrano questa guida. Le condizioni variano, quindi chiedi alla cassa.',
  more:'Pagina della guida su Go Tokyo',moreS:'gotokyo.org · la guida in 9 lingue',
  aboutT:'Informazioni sulla guida',about:'Pubblicata dal Tokyo Convention & Visitors Bureau e ospitata su Go Tokyo, il suo sito ufficiale. I contenuti non sono prodotti da Tokyo Pulse.',
  card:'Guida turistica ufficiale',cardD:'La guida ufficiale di Tokyo: quartieri, mappe, trasporti e posti con sconto.',cardM1:'5 lingue',cardM2:'Go Tokyo · Ufficiale'
}
};
function gT(k,vars){
  const d=GUIDE_TXT[TP_LANG]||GUIDE_TXT.en;
  let s=(d[k]!==undefined?d[k]:GUIDE_TXT.en[k]);
  if(s===undefined)s=k;
  if(vars)Object.keys(vars).forEach(v=>{s=s.split('{'+v+'}').join(vars[v]);});
  return s;
}
const ICON_GUIDE=`<svg viewBox="0 0 64 64" fill="none">
  <defs><linearGradient id="icGdL" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#6ff2d6"/><stop offset="100%" stop-color="#16a594"/></linearGradient></defs>
  <path d="M9 18c7.5-3.2 15-2.6 23 2.2V52c-8-4.6-15.5-5.2-23-2.2z" fill="url(#icGdL)" fill-opacity="0.9"/>
  <path d="M55 18c-7.5-3.2-15-2.6-23 2.2V52c8-4.6 15.5-5.2 23-2.2z" fill="#0e5f58" stroke="#3ee6c1" stroke-width="1.4" stroke-linejoin="round"/>
  <path d="M32 20.2V52" stroke="#04221f" stroke-width="1.6"/>
  <g fill="#bff9ec"><circle cx="38" cy="28" r="1.4"/><circle cx="43" cy="27" r="1.4"/><circle cx="48" cy="26.4" r="1.4"/><circle cx="38" cy="33" r="1.4"/><circle cx="43" cy="32" r="1.4" fill="#ffd27f"/><circle cx="48" cy="31.4" r="1.4"/><circle cx="38" cy="38" r="1.4" fill="#ff7aa2"/><circle cx="43" cy="37" r="1.4"/><circle cx="48" cy="36.4" r="1.4"/></g>
  <path d="M14 28h12M14 33h10M14 38h12" stroke="#04221f" stroke-width="1.6" stroke-linecap="round" opacity="0.55"/>
  <g transform="rotate(14 47 12)"><rect x="39" y="4" width="16" height="16" rx="5" fill="#ff3366"/><text x="47" y="16.4" text-anchor="middle" font-family="DM Sans,Arial,sans-serif" font-size="12" font-weight="700" fill="#fff">%</text></g>
</svg>`;

let GUIDE_LANG=null;
function guideCurrent(){
  if(!GUIDE_LANG){
    let v=null;try{v=localStorage.getItem('tp_guide_lang');}catch(e){}
    if(!GUIDE_LANGS.some(g=>g.c===v))v=GUIDE_LANGS.some(g=>g.c===TP_LANG)?TP_LANG:'en';
    GUIDE_LANG=v;
  }
  return GUIDE_LANGS.find(g=>g.c===GUIDE_LANG)||GUIDE_LANGS[0];
}

function showGuides(){
  leaveHome();setNav('n-home');
  const cur=guideCurrent();
  setScreen(`<div class="pg gd">
    <button class="bk" onclick="showExplore()"><i class="ti ti-arrow-left"></i> Explore</button>
    <div class="ptitle" style="color:#3ee6c1">${gT('title1')} <span style="color:#fff">${gT('title2')}</span></div>
    <div class="psub">${gT('sub')}</div>
    <div class="gd-langs" role="radiogroup" aria-label="${escapeHtml(gT('lang'))}">
      ${GUIDE_LANGS.map(g=>`<button class="gd-lang${g.c===cur.c?' on':''}" data-c="${g.c}" role="radio" aria-checked="${g.c===cur.c}" aria-label="${g.n}" onclick="guidePick('${g.c}')"><span class="gd-flag" aria-hidden="true">${g.f}</span>${g.code}</button>`).join('')}
    </div>
    <div id="gdBody"></div>
    <div class="gd-how">
      <div class="gd-how-t"><span class="gd-pct" aria-hidden="true">%OFF</span>${gT('howT')}</div>
      <div class="gd-how-d">${gT('how')}</div>
    </div>
    <div class="gd-about"><div class="gd-about-t">${gT('aboutT')}</div><div class="gd-about-d">${gT('about')}</div></div>
  </div>`);
  renderGuideBody(false);
}

function guidePick(c){
  if(!GUIDE_LANGS.some(g=>g.c===c)||c===GUIDE_LANG)return;
  GUIDE_LANG=c;
  try{localStorage.setItem('tp_guide_lang',c);}catch(e){}
  document.querySelectorAll('.gd-lang').forEach(b=>{const on=b.dataset.c===c;b.classList.toggle('on',on);b.setAttribute('aria-checked',on);});
  renderGuideBody(true);
}

function renderGuideBody(animate){
  const el=document.getElementById('gdBody');if(!el)return;
  const g=guideCurrent();
  el.innerHTML=`<div class="gd-book${animate&&!REDUCED_MOTION?' swap':''}">
      <a class="gd-cover" href="${guideViewerUrl(g)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="${guideCover(g)}" alt="" width="320" height="460" decoding="async"></a>
      <div class="gd-info">
        <div class="gd-lname">${g.n}</div>
        <div class="gd-facts"><span><i class="ti ti-book-2"></i>${gT('pages')}</span><span><i class="ti ti-world"></i>${gT('online')}</span></div>
        <div class="gd-off"><b aria-hidden="true">%OFF</b><span>${gT('disc')}<small>${gT('discUntil')}</small></span></div>
      </div>
    </div>
    <a class="gd-read" href="${guideViewerUrl(g)}" target="_blank" rel="noopener"><i class="ti ti-book"></i>${gT('read')}<i class="ti ti-external-link gd-read-x"></i></a>
    <a class="gd-save" href="${guidePdfUrl(g)}" target="_blank" rel="noopener" type="application/pdf"><i class="ti ti-file-download"></i>${gT('pdf',{n:g.mb})}</a>
    <div class="gd-note">${gT('note',{n:g.mb})}</div>
    <a class="gd-more" href="${guidePageUrl(g)}" target="_blank" rel="noopener">
      <i class="ti ti-world"></i>
      <span class="gd-more-b"><span class="gd-more-t">${gT('more')}</span><span class="gd-more-s">${gT('moreS')}</span></span>
      <i class="ti ti-external-link gd-more-x"></i>
    </a>`;
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
/* CASH & MONEY — live FX rates + guidance */
/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const FX_CURRENCIES=[
  {c:'USD',f:'🇺🇸'},{c:'EUR',f:'🇪🇺'},{c:'GBP',f:'🇬🇧'},{c:'AUD',f:'🇦🇺'},
  {c:'CAD',f:'🇨🇦'},{c:'CHF',f:'🇨🇭'},{c:'CNY',f:'🇨🇳'},{c:'KRW',f:'🇰🇷'},
  {c:'SGD',f:'🇸🇬'},{c:'HKD',f:'🇭🇰'},{c:'TWD',f:'🇹🇼'},{c:'THB',f:'🇹🇭'}
];
let FX_RATES=null;      // rates relative to USD (incl JPY)
let FX_UPDATED=null;
let fxDir='toJPY';      // 'toJPY' = foreign→yen, 'toFX' = yen→foreign
let fxCur='USD';

// Keep only real positive numbers from a third-party rates payload, so a
// bad or hostile response can never inject text into the converter's HTML.
function fxClean(r){const o={};if(r&&typeof r==='object')for(const k in r){const v=r[k];if(/^[A-Z]{3}$/.test(k)&&typeof v==='number'&&isFinite(v)&&v>0)o[k]=v;}return o;}
async function fetchFX(force){
  if(FX_RATES&&!force)return FX_RATES;
  // Primary: ExchangeRate-API open endpoint (no key, ~daily, CORS)
  try{
    const d=await fetchJSON('https://open.er-api.com/v6/latest/USD',6000);
    if(d&&d.result==='success'&&d.rates&&typeof d.rates.JPY==='number'){
      FX_RATES=fxClean(d.rates);
      FX_UPDATED=(d.time_last_update_utc||'').replace(/\s*\+0000.*/,' UTC')||new Date().toUTCString();
      return FX_RATES;
    }
    throw new Error('bad payload');
  }catch(e){
    // Fallback: Frankfurter (ECB reference rates, no key, CORS)
    try{
      const d2=await fetchJSON('https://api.frankfurter.app/latest?from=USD',6000);
      if(d2&&d2.rates&&typeof d2.rates.JPY==='number'){
        FX_RATES=Object.assign({USD:1},fxClean(d2.rates));
        FX_UPDATED=d2.date?(d2.date+' (ECB)'):'';
        return FX_RATES;
      }
    }catch(e2){}
    return null;
  }
}

function fxRateToJPY(cur){ // 1 unit of cur = ? JPY
  if(!FX_RATES||!FX_RATES.JPY)return null;
  if(cur==='JPY')return 1;
  if(!FX_RATES[cur])return null;
  return FX_RATES.JPY/FX_RATES[cur];
}
function fxFmt(n){return n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});}
function fxYen(n){return '¥'+Math.round(n).toLocaleString('en-US');}

function convertFX(){
  const amtEl=document.getElementById('fxAmt'),curEl=document.getElementById('fxCur');
  if(!amtEl||!curEl)return;
  fxCur=curEl.value;
  const amt=parseFloat(amtEl.value);
  const rate=fxRateToJPY(fxCur);
  const out=document.getElementById('fxOut'),sub=document.getElementById('fxOutSub');
  if(rate==null||isNaN(amt)){if(out)out.textContent='—';if(sub)sub.textContent='';return;}
  if(fxDir==='toJPY'){
    out.textContent=fxYen(amt*rate);
    sub.textContent=`${fxFmt(amt)} ${fxCur} · 1 ${fxCur} = ¥${fxFmt(rate)}`;
  }else{
    out.textContent=fxFmt(amt/rate)+' '+fxCur;
    sub.textContent=`¥${Math.round(amt).toLocaleString('en-US')} · ¥1,000 = ${fxFmt(1000/rate)} ${fxCur}`;
  }
}

function fxFlip(){fxDir=(fxDir==='toJPY')?'toFX':'toJPY';renderFX();}

async function fxRefresh(){
  const box=document.getElementById('fxBox');
  if(box)box.innerHTML='<div class="fx-loading">Updating…</div>';if(box)translateUI(box);
  await fetchFX(true);
  renderFX();
}

function renderFX(){
  const box=document.getElementById('fxBox');
  if(!box)return;
  if(!FX_RATES){
    box.innerHTML='<div class="fx-err">Couldn\'t load live rates — check your connection.<br><button class="fx-refresh" onclick="fxRefresh()"><i class="ti ti-refresh"></i> Retry</button></div>';
    translateUI(box);
    return;
  }
  // Only offer currencies the current rates source actually covers
  // (the ECB fallback doesn't publish e.g. TWD).
  const avail=FX_CURRENCIES.filter(o=>FX_RATES[o.c]!=null);
  if(!avail.some(o=>o.c===fxCur))fxCur='USD';
  const opts=avail.map(o=>`<option value="${o.c}" ${o.c===fxCur?'selected':''}>${o.f} ${o.c}</option>`).join('');
  const quick=['USD','EUR','GBP','AUD'].map(c=>{const r=fxRateToJPY(c);return `<div class="fx-chip"><div class="fx-chip-cur">1 ${c}</div><div class="fx-chip-val">¥${r?fxFmt(r):'—'}</div></div>`;}).join('');
  const yen=fxDir==='toFX';
  box.innerHTML=`
    <div class="fx-conv">
      <div class="fx-field">
        <div class="fx-flabel">${yen?'Amount in ¥':'Amount'}</div>
        <input id="fxAmt" class="fx-input" type="number" inputmode="decimal" value="${yen?'10000':'100'}" oninput="convertFX()">
      </div>
      <button class="fx-flip" onclick="fxFlip()" aria-label="Swap direction"><i class="ti ti-arrows-exchange"></i></button>
      <div class="fx-field">
        <div class="fx-flabel">Currency</div>
        <select id="fxCur" class="fx-select" onchange="convertFX()">${opts}</select>
      </div>
    </div>
    <div class="fx-out"><div class="fx-outval" id="fxOut">—</div><div class="fx-outsub" id="fxOutSub"></div></div>
    <div class="fx-quick">${quick}</div>
    <div class="fx-foot">Updated ${escapeHtml(FX_UPDATED||'—')} · <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener">Rates by ExchangeRate-API</a></div>`;
  translateUI(box);
  convertFX();
}

function showArtsCulture(){
  leaveHome();setNav('n-home');
  setScreen(`<div class="pg">
    <button class="bk" onclick="showHome()"><i class="ti ti-arrow-left"></i> Home</button>
    <div class="ptitle" style="color:#d56ce0">Arts & <span style="color:#fff">Culture</span></div>
    <div class="psub">Museums · Gardens · Kabuki</div>
    <div class="ecard illus ec-ac" style="border-color:rgba(206,92,224,0.4);background:rgba(206,92,224,0.1)" onclick="window.open('https://www.gotokyo.org/book/actibook/2204_ttg_EN/HTML5/pc.html#/page/1','_blank','noopener')">
      <div class="ec-ico">${ICON_MUSEUM}</div>
      <div class="ec-body">
        <div class="ecard-name" style="color:#eab8f2">Museums</div>
        <div class="ecard-desc">From teamLab to the National Museum — Tokyo's best art, history and science museums in one official guide.</div>
        <div class="ecard-meta"><div class="em" style="color:#eab8f2"><i class="ti ti-building-bank" style="color:#d56ce0"></i>Guide</div><div class="em"><i class="ti ti-external-link" style="color:#d56ce0"></i>Open</div></div>
      </div>
      <div class="ecarr" style="color:#d56ce0"><i class="ti ti-external-link"></i></div>
    </div>
    <div class="ecard illus ec-vg" style="border-color:rgba(0,255,140,0.3);background:rgba(0,255,140,0.08)" onclick="showGardens()">
      <div class="ec-ico">${ICON_GARDEN}</div>
      <div class="ec-body">
        <div class="ecard-name" style="color:#7cffb3">Gardens</div>
        <div class="ecard-desc">Tokyo's serene escapes — classic strolling gardens downtown and the green spaces of Kodaira & Ome.</div>
        <div class="ecard-meta"><div class="em" style="color:#7cffb3"><i class="ti ti-plant-2" style="color:#00c875"></i>2 guides</div></div>
      </div>
      <div class="ecarr" style="color:#00c875"><i class="ti ti-arrow-up-right"></i></div>
    </div>
    <div class="ecard illus ec-fr" style="border-color:rgba(255,51,102,0.4);background:rgba(255,51,102,0.1)" onclick="showKabuki()">
      <div class="ec-ico">${ICON_KABUKI}</div>
      <div class="ec-body">
        <div class="ecard-name" style="color:#ffb3c4">Kabuki</div>
        <div class="ecard-desc">Japan's dazzling classic theatre — and the cheap "single-act" ticket made for short-on-time travelers.</div>
        <div class="ecard-meta"><div class="em" style="color:#ffb3c4"><i class="ti ti-masks-theater" style="color:#ff3366"></i>From ¥500</div></div>
      </div>
      <div class="ecarr" style="color:#ff3366"><i class="ti ti-arrow-up-right"></i></div>
    </div>
  </div>`);
}

function showGardens(){
  leaveHome();setNav('n-home');
  setScreen(`<div class="pg">
    <button class="bk" onclick="showArtsCulture()"><i class="ti ti-arrow-left"></i> Arts & Culture</button>
    <div class="ptitle" style="color:#7cffb3">Tokyo <span style="color:#fff">Gardens</span></div>
    <div class="psub">Two official guides</div>
    <div class="ecard illus ec-vg" style="border-color:rgba(0,255,140,0.3);background:rgba(0,255,140,0.08)" onclick="window.open('https://www.kensetsu.metro.tokyo.lg.jp/documents/d/kensetsu/000067939','_blank','noopener')">
      <div class="ec-ico">${ICON_GARDEN}</div>
      <div class="ec-body">
        <div class="ecard-name" style="color:#7cffb3">Tokyo Metropolitan Gardens</div>
        <div class="ecard-desc">The classic downtown gardens — Hamarikyu, Rikugien, Kyu-Shiba-rikyu and more. Official Tokyo guide (PDF).</div>
        <div class="ecard-meta"><div class="em" style="color:#7cffb3"><i class="ti ti-plant-2" style="color:#00c875"></i>Central Tokyo</div><div class="em"><i class="ti ti-external-link" style="color:#00c875"></i>Open</div></div>
      </div>
      <div class="ecarr" style="color:#00c875"><i class="ti ti-external-link"></i></div>
    </div>
    <div class="ecard illus ec-vg" style="border-color:rgba(0,255,140,0.3);background:rgba(0,255,140,0.08)" onclick="window.open('https://www.gotokyo.org/book/actibook/2103_kodaira-gr-ogm_EN/HTML5/pc.html#/page/1','_blank','noopener')">
      <div class="ec-ico">${ICON_GARDEN}</div>
      <div class="ec-body">
        <div class="ecard-name" style="color:#7cffb3">Kodaira & Ome Gardens</div>
        <div class="ecard-desc">Greener, quieter western Tokyo — gardens, parks and nature away from the crowds. Official guide.</div>
        <div class="ecard-meta"><div class="em" style="color:#7cffb3"><i class="ti ti-tree" style="color:#00c875"></i>West Tokyo</div><div class="em"><i class="ti ti-external-link" style="color:#00c875"></i>Open</div></div>
      </div>
      <div class="ecarr" style="color:#00c875"><i class="ti ti-external-link"></i></div>
    </div>
  </div>`);
}

function showKabuki(){
  leaveHome();setNav('n-home');
  setScreen(`<div class="pg">
    <button class="bk" onclick="showArtsCulture()"><i class="ti ti-arrow-left"></i> Arts & Culture</button>
    <div class="ptitle" style="color:#ffb3c4">Kabuki <span style="color:#fff">Theatre</span></div>
    <div class="psub">Tokyo's dazzling classic stage</div>
    <div class="money-card" style="border-color:rgba(255,51,102,0.25)">
      <h3 style="color:#fff"><i class="ti ti-masks-theater" style="color:#ff3366"></i> A must-see Japanese art</h3>
      <p>If you want to experience Japanese culture at its finest, Kabuki is a must-see. With extravagant costumes, bold makeup and powerful performances, this centuries-old art form is truly mesmerizing. 🎭</p>
      <p style="margin-top:9px">Not sure about sitting through a full show (they can last hours)? No worries — there are also <strong>shorter, cheaper performances</strong>: a perfect way to enjoy the magic of Kabuki without spending too much time or money. 😉</p>
    </div>
    <div class="money-card">
      <h3><i class="ti ti-ticket"></i> The "single-act" ticket (hitomaku-mi)</h3>
      <p>At the <strong>Kabuki-za Theatre in Ginza</strong> (right by Higashi-Ginza station) you can watch just <strong>one act</strong> instead of the whole program.</p>
      <div class="money-li"><i class="ti ti-coin"></i><div>Roughly <strong>¥500–2,000</strong> depending on the act — cheaper than a movie ticket.</div></div>
      <div class="money-li"><i class="ti ti-clock"></i><div>Same-day <strong>4th-floor seats</strong> are sold only on the day, <strong>cash only</strong>, from a few hours before the act. Seats are limited, so popular acts sell out — arrive early.</div></div>
      <div class="money-li"><i class="ti ti-device-mobile"></i><div>Prefer to plan ahead? The <strong>2nd-floor "upgrade" single-act seats</strong> can be reserved online in advance.</div></div>
      <div class="money-li"><i class="ti ti-language"></i><div>English captioning guides are available to rent — handy for following the story.</div></div>
    </div>
    <div class="ecard illus ec-fr" style="border-color:rgba(255,51,102,0.4);background:rgba(255,51,102,0.1)" onclick="window.open('https://www.kabukiweb.net/about/ticket/single-act-tickets/','_blank','noopener')">
      <div class="ec-ico">${ICON_KABUKI}</div>
      <div class="ec-body">
        <div class="ecard-name" style="color:#ffb3c4">Single-act tickets</div>
        <div class="ecard-desc">Official details, prices and schedule for the short hitomaku-mi tickets.</div>
        <div class="ecard-meta"><div class="em" style="color:#ffb3c4"><i class="ti ti-external-link" style="color:#ff3366"></i>kabukiweb.net</div></div>
      </div>
      <div class="ecarr" style="color:#ff3366"><i class="ti ti-external-link"></i></div>
    </div>
    <div class="ecard illus ec-fr" style="border-color:rgba(255,51,102,0.4);background:rgba(255,51,102,0.1)" onclick="window.open('https://www.kabukiweb.net/','_blank','noopener')">
      <div class="ec-ico">${ICON_ARTS}</div>
      <div class="ec-body">
        <div class="ecard-name" style="color:#ffb3c4">Kabuki Web (full guide)</div>
        <div class="ecard-desc">Everything about kabuki: theatres, full programs, how to buy regular tickets.</div>
        <div class="ecard-meta"><div class="em" style="color:#ffb3c4"><i class="ti ti-external-link" style="color:#ff3366"></i>kabukiweb.net</div></div>
      </div>
      <div class="ecarr" style="color:#ff3366"><i class="ti ti-external-link"></i></div>
    </div>
    <div class="ai-disc" style="margin-top:12px">Prices, schedules and ticket rules can change — always double-check on the official site.</div>
  </div>`);
}

function showMoney(){
  leaveHome();setNav('n-home');
  setScreen(`<div class="pg">
    <button class="bk" onclick="showHome()"><i class="ti ti-arrow-left"></i> Home</button>
    <div class="ptitle" style="color:#ffcd46">Cash & <span style="color:#fff">Money</span></div>
    <div class="psub">ATMs · Exchange · Live rates</div>
    <div class="fx-box">
      <div class="fx-head">
        <div class="fx-title"><span class="fx-live"><span class="fx-livedot"></span>Live exchange rate</span></div>
        <button class="fx-refresh" onclick="fxRefresh()"><i class="ti ti-refresh"></i> Refresh</button>
      </div>
      <div id="fxBox"><div class="fx-loading">Loading live rates…</div></div>
    </div>
    <div class="money-card">
      <h3><i class="ti ti-building-store"></i> Cash from any convenience store</h3>
      <p>Every <strong>7-Eleven</strong> has a <strong>Seven Bank ATM</strong> — the most reliable way to get yen with a foreign card. They run <strong>24/7</strong>, there are ~28,000 across Japan, the on-screen menu has English (and 10+ languages), and they accept Visa, Mastercard, Amex, JCB, UnionPay and more.</p>
      <div class="money-li"><i class="ti ti-check"></i><div><strong>Backups:</strong> Japan Post, Lawson, FamilyMart (E-net) and Aeon Bank ATMs also take foreign cards. Fees are small (≈¥110–220) and shown before you confirm.</div></div>
      <div class="money-li"><i class="ti ti-check"></i><div>Seven Bank caps each withdrawal at <strong>¥100,000</strong> — take out larger amounts less often to save on fees.</div></div>
    </div>
    <div class="money-card">
      <h3><i class="ti ti-arrows-exchange"></i> Best way to change money</h3>
      <p>The cheapest "exchange" is usually <strong>not exchanging cash at all</strong>: withdraw yen from an ATM, or pay directly with a <strong>no-foreign-fee card</strong>. Multi-currency travel cards like <strong>Wise</strong> or <strong>Revolut</strong> get you close to the real mid-market rate.</p>
      <div class="money-li warn"><i class="ti ti-alert-triangle"></i><div><strong>Skip airport & street exchange counters</strong> — they usually mark up the rate 2–5% plus a fee.</div></div>
      <div class="money-li warn"><i class="ti ti-alert-triangle"></i><div>If an ATM or card reader offers to charge you in your <strong>home currency</strong>, say no and <strong>choose yen (¥)</strong>. "Home currency" (DCC) hides a bad rate.</div></div>
      <div class="money-li"><i class="ti ti-check"></i><div>Use a <strong>debit</strong> card at ATMs, not credit — credit cards add cash-advance fees and interest.</div></div>
    </div>
    <div class="money-card" style="border-color:rgba(255,51,102,0.28);cursor:pointer" onclick="window.open('https://www.interbank.co.jp/ninja/','_blank','noopener')">
      <h3><i class="ti ti-discount-2" style="color:#ff8aa3"></i> Best cash rates: Ninja Money Exchange</h3>
      <p>If you do want to change cash, most travelers say <strong>Ninja Money Exchange</strong> (by InterBank), in <strong>Nishi-Shinjuku</strong> near the Shinjuku West exit, has the best rates in town — fees already included and the daily rates posted online. <span style="color:#ff8aa3">Tap to see today's rates →</span></p>
    </div>
    <div class="money-card">
      <h3><i class="ti ti-coins"></i> Cash or card?</h3>
      <p>Tokyo is increasingly card- and IC-friendly — tap <strong>Suica / PASMO</strong> on trains and at convenience stores. But <strong>cash still rules</strong> at small restaurants, temples, shrines, markets and rural stops, so always keep some ¥1,000 notes and coins on you.</p>
    </div>
  </div>`);
  fetchFX().then(()=>renderFX());
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
/* TOKYO AI ASSISTANT (via free Cloudflare Worker proxy) */
/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
// ⬇⬇⬇  Paste your Cloudflare Worker URL here after deploying worker.js  ⬇⬇⬇
let AI_ENDPOINT='https://tokyopulse.seldonmev985.workers.dev';
// ⬆⬆⬆  e.g. 'https://tokyo-ai.yourname.workers.dev'  ⬆⬆⬆

let aiMessages=[];   // {role:'user'|'ai', text}
let aiBusy=false;
// Built from I18N so the suggestion chips follow the interface language,
// like the welcome message does. They were hardcoded English before, which
// looked odd sitting right under a Spanish or Korean greeting.
function aiSuggestions(){return ['ai.s1','ai.s2','ai.s3','ai.s4'].map(k=>t(k));}

// NOTE: the system prompt and the app's content inventory used to be built
// here and shipped to the Worker on every message. They now live server-side
// in worker.js. That closed a prompt-injection hole (anything sent in
// `context` was concatenated straight into the model's system instruction)
// and cut ~2.6k tokens of payload per message. Only the chat history and a
// validated 2-letter language code leave the browser now.

function aiConfigured(){return AI_ENDPOINT&&!/YOUR-WORKER/i.test(AI_ENDPOINT);}

// Map of app sections the AI can link to via [[open:ID]] tags.
const AI_ACTIONS={
  eat:{label:'Eat & Drink',fn:'showEat()'},
  eattokyo:{label:'Eat at Tokyo',fn:'showEatTokyo()'},
  ramen:{label:'Ramen',fn:"showEatTokyoCat('ramen')"},
  sushi:{label:'Sushi',fn:"showEatTokyoCat('sushi')"},
  lasttrain:{label:'Last train',fn:'showLastTrain()'},
  izakayas:{label:'Cheapest izakayas',fn:'showIzakayaList()'},
  friki:{label:'Weird & friki spots',fn:'showFrikiList()'},
  explore:{label:'Explore',fn:'showExplore()'},
  free:{label:'Free things to do',fn:'showFreeList()'},
  trips:{label:'One day trips',fn:'showTripsList()'},
  getaround:{label:'Get Around',fn:'showGetAroundList()'},
  learn:{label:'Learn & Play',fn:'showLearnPlay()'},
  phrases:{label:'Japanese phrases',fn:'showJapanese()'},
  curiosities:{label:'Japan curiosities',fn:'showCuriosities()'},
  money:{label:'Cash & Money',fn:'showMoney()'},
  manners:{label:'Manners & Customs',fn:'showManners()'},
  dailymanners:{label:'Daily Manners',fn:'showDailyManners()'},
  quiz:{label:'Tokyo Manners Quiz',fn:'showMannersQuiz()'},
  shrine:{label:'At the Shrine',fn:'showMannerShrine()'},
  onsen:{label:'Hot Springs & Onsen',fn:'showMannerHotspring()'},
  foodculture:{label:'Food Culture',fn:'showMannerFood()'},
  arts:{label:'Arts & Culture',fn:'showArtsCulture()'},
  museums:{label:'Museums',fn:'showArtsCulture()'},
  gardens:{label:'Gardens',fn:'showGardens()'},
  kabuki:{label:'Kabuki',fn:'showKabuki()'},
  islands:{label:'Tokyo islands',fn:'showExplore()'},
  guide:{label:'Official travel guide',fn:'showGuides()'}
};
// Pull [[open:id,id]] tags out of the AI reply → {clean text, list of valid action ids}
function aiParseActions(text){
  const ids=[];
  const clean=(text||'').replace(/\[\[\s*open\s*:\s*([a-z0-9,\s_-]+)\]\]/gi,(m,g)=>{
    g.split(',').forEach(x=>{const id=x.trim().toLowerCase();if(AI_ACTIONS[id]&&ids.indexOf(id)<0)ids.push(id);});
    return '';
  }).replace(/\n{3,}/g,'\n\n').trim();
  return {clean,actions:ids.slice(0,3)};
}

function showAssistant(){
  leaveHome();setNav('n-ai');
  setScreen(`<div class="pg ai-screen">
    <div class="ptitle" style="color:#b9a8ff">Tokyo <span style="color:#fff">AI</span></div>
    <div class="psub">${t('ai.sub')}</div>
    <div class="ai-msgs" id="aiMsgs"></div>
    <div class="ai-inbar">
      <textarea id="aiInput" class="ai-input" rows="1" maxlength="2000" placeholder="${aiConfigured()?t('ai.ph'):'Assistant not set up yet'}" ${aiConfigured()?'':'disabled'} oninput="aiAutoGrow(this)" onkeydown="aiKey(event)"></textarea>
      <button class="ai-send" id="aiSendBtn" onclick="aiSend()" ${aiConfigured()?'':'disabled'} aria-label="Send"><i class="ti ti-arrow-up"></i></button>
    </div>
    <div class="ai-disc">${t('ai.disc')}</div>
  </div>`);
  renderAI();
}

function renderAI(){
  const box=document.getElementById('aiMsgs');if(!box)return;
  if(!aiConfigured()){
    box.innerHTML=`<div class="ai-note"><strong>Almost there!</strong><br>The assistant needs a backend endpoint (a free Cloudflare Worker keeps your API key private). Deploy your Worker, then paste its URL into <code>AI_ENDPOINT</code> near the top of <code>app.js</code>.</div>`;
    translateUI(box);
    return;
  }
  let html='';
  if(!aiMessages.length){
    html+=`<div class="ai-row ai"><div class="ai-av">${ICON_AI}</div><div class="ai-bubble">${t('ai.welcome')}</div></div>`;
    html+=`<div class="ai-sugg">${aiSuggestions().map(s=>`<button class="ai-chip" onclick="aiSuggest(this.textContent)">${s}</button>`).join('')}</div>`;
  }else{
    aiMessages.forEach(m=>{
      if(m.role==='user')html+=`<div class="ai-row me"><div class="ai-bubble">${escapeHtml(m.text)}</div></div>`;
      else {
        html+=`<div class="ai-row ai"><div class="ai-av">${ICON_AI}</div><div class="ai-bubble">${formatAI(m.text)}</div></div>`;
        if(m.actions&&m.actions.length){
          html+=`<div class="ai-actions">${m.actions.map(id=>`<button class="ai-act" onclick="${AI_ACTIONS[id].fn}"><i class="ti ti-arrow-right"></i> ${AI_ACTIONS[id].label}</button>`).join('')}</div>`;
        }
      }
    });
  }
  if(aiBusy)html+=`<div class="ai-row ai"><div class="ai-av">${ICON_AI}</div><div class="ai-bubble"><div class="ai-typing"><span></span><span></span><span></span></div></div></div>`;
  box.innerHTML=html;
  translateUI(box);
  const s=document.getElementById('screen');if(s)s.scrollTop=s.scrollHeight;
}

function aiAutoGrow(el){el.style.height='auto';el.style.height=Math.min(el.scrollHeight,104)+'px';}
function aiKey(e){if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();aiSend();}}
function aiSuggest(t){const el=document.getElementById('aiInput');if(el)el.value=t;aiSend();}

async function aiSend(){
  if(aiBusy||!aiConfigured())return;
  const el=document.getElementById('aiInput');if(!el)return;
  const text=(el.value||'').trim().slice(0,2000);if(!text)return;
  el.value='';aiAutoGrow(el);
  aiMessages.push({role:'user',text});
  aiBusy=true;renderAI();
  try{
    // Send only the last 10 messages (capped at 2000 chars each) so the
    // payload doesn't grow unbounded during long conversations.
    const recent=aiMessages.slice(-10).map(m=>({role:m.role==='user'?'user':'model',text:String(m.text||'').slice(0,2000)}));
    const payload={messages:recent,lang:TP_LANG};
    // Abort after 25 s so a hung Worker can't lock the chat forever.
    const ctl=typeof AbortController!=='undefined'?new AbortController():null;
    const timer=ctl?setTimeout(()=>ctl.abort(),25000):0;
    let r;
    try{r=await fetch(AI_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),credentials:'omit',referrerPolicy:'no-referrer',signal:ctl?ctl.signal:undefined});}
    finally{clearTimeout(timer);}
    const d=await r.json().catch(()=>null);
    aiBusy=false;
    if(r.ok&&d&&typeof d.reply==='string'){const p=aiParseActions(d.reply);aiMessages.push({role:'ai',text:p.clean,actions:p.actions});}
    else aiMessages.push({role:'ai',text:'⚠️ '+String((d&&d.error)||(r.status===429?'Too many requests — wait a moment and try again.':'Something went wrong. Please try again.')).slice(0,300)});
  }catch(e){
    aiBusy=false;
    aiMessages.push({role:'ai',text:'⚠️ Couldn\'t reach the assistant. Check your connection.'});
  }
  renderAI();
}

function formatAI(t){
  let s=escapeHtml(t);
  s=s.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
  s=s.replace(/^[\-\*]\s+(.*)$/gm,'• $1');
  s=s.replace(/\n/g,'<br>');
  return s;
}

function showFreeList(){leaveHome();setNav('n-home');renderFreeList();}
function setFreeTag(t){freeTag=t;renderFreeList();}
function renderFreeList(){
  let filtered=FREE;if(freeTag!=='All')filtered=FREE.filter(f=>f.tag===freeTag);
  const tabs=FREE_TAGS.map(t=>`<button class="atab cy ${t===freeTag?'on':''}" onclick="setFreeTag('${t}')">${t}</button>`).join('');
  const cards=filtered.map(f=>`<div class="izcard cy" onclick="showFreeDetail('${f.id}')"><div class="iz-img" style="background-image:url(${PHOTOS['fr_'+f.id]||''})"></div><div class="iz-body"><div class="iz-top"><div class="izname">${f.name} <span>${f.kanji}</span></div><span class="iztag">${f.tag}</span></div><div class="izdesc">${f.short}</div><div class="izmeta"><div class="izm"><i class="ti ti-map-pin"></i>${f.area}</div></div></div></div>`).join('');
  setScreen(`<div class="pg"><button class="bk" onclick="showExplore()"><i class="ti ti-arrow-left"></i> Explore</button><div class="ptitle" style="color:#00d2ff">Free <span style="color:#fff">Things</span></div><div class="psub">${FREE.length} spots · Mostly free</div><div class="atabs">${tabs}</div>${cards}</div>`);
}
function showFreeDetail(id){
  const f=FREE.find(x=>x.id===id);
  const links=(f.links||[]).map(l=>`<a class="link-btn" href="${l.url}" target="_blank" rel="noopener"><i class="ti ${getLinkIcon(l.label)}"></i><span class="link-btn-text">${l.label}</span><i class="ti ti-external-link link-btn-arr"></i></a>`).join('');
  setScreen(`<div class="det"><button class="bk" onclick="showFreeList()"><i class="ti ti-arrow-left"></i> All free spots</button><div class="det-hero cy" style="background-image:url(${PHOTOS['fr_'+f.id]||''})">${favBtnHtml('free',f.id)}<div class="det-hero-overlay"><div class="det-kanji">${f.kanji}</div><div class="det-name">${f.name}</div><span class="det-badge cy">${f.tag} · ${f.area}</span></div></div><div class="det-desc">${f.desc}</div><div class="det-pbox cy"><div style="flex:1"><div class="det-plabel">${f.info_label}</div><div style="font-size:13px;color:#d0d0d8;margin-top:3px;font-weight:500">${f.info_value}</div></div></div>${f.addr?`<div class="addr-row cy"><i class="ti ti-map-pin"></i><div class="addr-text">${f.addr}</div></div>`:''}<div class="link-group">${links}</div></div>`);
}

const AREA_EMOJI={'Shinjuku':'🌆','Shibuya':'🐕','Roppongi':'🌙','Ikebukuro':'🦉'};
function showIzakayaList(){
  leaveHome();setNav('n-home');
  // Areas ordered by number of bars (most first), like the mock
  const areas=AREAS.slice(1).slice().sort((a,b)=>BARS.filter(x=>x.area===b).length-BARS.filter(x=>x.area===a).length);
  const cards=areas.map(a=>{
    const n=BARS.filter(b=>b.area===a).length;
    return `<div class="narea-card" onclick="showIzArea('${a}')"><span class="narea-dot"></span><div class="narea-emoji">${AREA_EMOJI[a]||'🏮'}</div><div class="narea-name">${a}</div><div class="narea-count">${n} hidden gem${n===1?'':'s'}</div><div class="narea-arr"><i class="ti ti-arrow-up-right"></i></div></div>`;
  }).join('');
  setScreen(`<div class="pg"><button class="bk" onclick="showEat()"><i class="ti ti-arrow-left"></i> Eat & Drink</button><div class="ptitle" style="color:#9650ff">Cheap <span style="color:#fff">Izakayas</span></div><div class="psub">Pick a neighbourhood</div><div class="narea-grid">${cards}</div><button class="narea-all" onclick="showIzArea('All')">🏮 See all · ${BARS.length} hidden gems</button></div>`);
}
function showIzArea(a){leaveHome();setNav('n-home');izArea=a;renderIzList();}
function renderIzList(){
  const sortedAreas=[AREAS[0]].concat(AREAS.slice(1).slice().sort((a,b)=>a.localeCompare(b)));
  const tabs=sortedAreas.map(a=>`<button class="atab ${a===izArea?'on':''}" onclick="setIzArea('${a}')">${a}</button>`).join('');
  const card=b=>`<div class="izcard" onclick="showIzDetail('${b.id}')"><div class="iz-img" style="background-image:url(${PHOTOS[b.id]||''})"></div><div class="iz-body"><div class="iz-top"><div class="izname">${b.name} <span>${b.kanji}</span></div><span class="iztag">${b.area}</span></div><div class="izdesc">${b.desc}</div><div class="izmeta"><div class="izm"><i class="ti ti-coin"></i>${b.price}</div></div></div></div>`;
  let cards='';
  if(izArea==='All'){
    // Grouped by area (Shinjuku, Shibuya…), with a header per zone.
    sortedAreas.slice(1).forEach(a=>{
      const group=BARS.filter(b=>b.area===a);
      if(!group.length)return;
      cards+=`<div class="iz-area-head">${a}<span>${group.length}</span></div>`+group.map(card).join('');
    });
    // Safety net: any bar whose area isn't in AREAS still shows up.
    const other=BARS.filter(b=>!AREAS.includes(b.area));
    if(other.length)cards+=`<div class="iz-area-head">Other<span>${other.length}</span></div>`+other.map(card).join('');
  }else{
    cards=BARS.filter(b=>b.area===izArea).map(card).join('');
  }
  const nArea=izArea==='All'?BARS.length:BARS.filter(b=>b.area===izArea).length;
  const sub=izArea==='All'?`${BARS.length} hidden gems · all areas`:`${izArea} · ${nArea} hidden gem${nArea===1?'':'s'}`;
  setScreen(`<div class="pg"><button class="bk" onclick="showIzakayaList()"><i class="ti ti-arrow-left"></i> Izakayas</button><div class="ptitle" style="color:#9650ff">Cheap <span style="color:#fff">Izakayas</span></div><div class="psub">${sub}</div><div class="atabs">${tabs}</div>${cards}</div>`);
}
function setIzArea(a){izArea=a;renderIzList();}
function showIzDetail(id){
  const b=BARS.find(x=>x.id===id);
  const hrs=b.hours.map(([d,t])=>`<div class="hr-row"><span class="hr-day">${d}</span><span class="hr-time ${isLate(t)?'late':''}">${t}</span></div>`).join('');
  const links=(b.links||[]).map(l=>`<a class="link-btn pp" href="${l.url}" target="_blank" rel="noopener"><i class="ti ${getLinkIcon(l.label)}"></i><span class="link-btn-text">${l.label}</span><i class="ti ti-external-link link-btn-arr"></i></a>`).join('');
  setScreen(`<div class="det"><button class="bk" onclick="showIzakayaList()"><i class="ti ti-arrow-left"></i> All izakayas</button><div class="det-hero" style="background-image:url(${PHOTOS[b.id]||''})">${favBtnHtml('iz',b.id)}<div class="det-hero-overlay"><div class="det-kanji">${b.kanji}</div><div class="det-name">${b.name}</div><span class="det-badge">${b.area}</span></div></div><div class="det-desc">${b.desc}</div><div class="det-pbox"><div><div class="det-plabel">Cheapest drink</div><div class="det-pval">${b.price}</div></div><div style="margin-left:auto;text-align:right"><div class="det-plabel">Opens</div><div style="font-size:13px;color:#d0d0d8;margin-top:2px;font-weight:500">${b.hours[0][1].split('–')[0]}</div></div></div><div class="hrs-title">Opening hours</div><div class="hrs-grid">${hrs}</div>${b.addr?`<div class="addr-row"><i class="ti ti-map-pin"></i><div class="addr-text">${b.addr}</div></div>`:''}${links?`<div class="link-group">${links}</div>`:''}</div>`);
}

function showFrikiList(){leaveHome();setNav('n-home');renderFrikiList();}
function setFrikiTag(t){frikiTag=t;renderFrikiList();}
function renderFrikiList(){
  let filtered=FRIKIS;if(frikiTag!=='All'){const allowed=FRIKI_TAG_MAP[frikiTag]||[];filtered=FRIKIS.filter(f=>allowed.includes(f.tag));}
  const tabs=FRIKI_TAGS.map(t=>`<button class="atab fr ${t===frikiTag?'on':''}" onclick="setFrikiTag('${t}')">${t}</button>`).join('');
  const cards=filtered.map(f=>`<div class="izcard fr" onclick="showFrikiDetail('${f.id}')"><div class="iz-img" style="background-image:url(${PHOTOS['f_'+f.id]||''})"></div><div class="iz-body"><div class="iz-top"><div class="izname">${f.name} <span>${f.kanji}</span></div><span class="iztag">${f.tag}</span></div><div class="izdesc">${f.short}</div><div class="izmeta"><div class="izm"><i class="ti ti-map-pin"></i>${f.area}</div></div></div></div>`).join('');
  setScreen(`<div class="pg"><button class="bk" onclick="showEat()"><i class="ti ti-arrow-left"></i> Eat & Drink</button><div class="ptitle" style="color:#ff3366">Friki <span style="color:#fff">Spots</span></div><div class="psub">${FRIKIS.length} weird & wonderful</div><div class="atabs">${tabs}</div>${cards}</div>`);
}
function showFrikiDetail(id){
  const f=FRIKIS.find(x=>x.id===id);
  const hrs=(f.hours||[]).map(([d,t])=>{const cls=isClosed(t)?'closed':(isLate(t)?'late':'');return `<div class="hr-row"><span class="hr-day">${d}</span><span class="hr-time ${cls}">${t}</span></div>`;}).join('');
  const links=(f.links||[]).map(l=>`<a class="link-btn fr" href="${l.url}" target="_blank" rel="noopener"><i class="ti ${getLinkIcon(l.label)}"></i><span class="link-btn-text">${l.label}</span><i class="ti ti-external-link link-btn-arr"></i></a>`).join('');
  setScreen(`<div class="det fr-hours"><button class="bk" onclick="showFrikiList()"><i class="ti ti-arrow-left"></i> All friki spots</button><div class="det-hero fr" style="background-image:url(${PHOTOS['f_'+f.id]||''})">${favBtnHtml('fr',f.id)}<div class="det-hero-overlay"><div class="det-kanji">${f.kanji}</div><div class="det-name">${f.name}</div><span class="det-badge fr">${f.tag} · ${f.area}</span></div></div><div class="det-desc">${f.desc}</div>${hrs?`<div class="hrs-title">Opening hours</div><div class="hrs-grid">${hrs}</div>`:''}${f.addr?`<div class="addr-row fr"><i class="ti ti-map-pin"></i><div class="addr-text">${f.addr}</div></div>`:''}${links?`<div class="link-group">${links}</div>`:''}</div>`);
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
/* ONE DAY TRIPS */
/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
let tripFilter='All';
const TRIP_TAGS=['All','Nature','Historic','Onsen'];

let userCoordsCache=null;
async function getUserCoords(){
  if(userCoordsCache)return userCoordsCache;
  try{
    if(!navigator.geolocation)return null;
    const pos=await new Promise((resolve,reject)=>{
      navigator.geolocation.getCurrentPosition(
        p=>resolve({lat:p.coords.latitude,lon:p.coords.longitude}),
        e=>reject(e),
        {timeout:6000,maximumAge:600000}
      );
    });
    userCoordsCache=pos;
    return pos;
  }catch(e){return null;}
}

function showTripsList(){
  leaveHome();setNav('n-home');
  renderTripsList();
}

function setTripFilter(t){tripFilter=t;renderTripsList();}

function renderTripsList(){
  let filtered=TRIPS;
  if(tripFilter!=='All')filtered=TRIPS.filter(t=>t.tag===tripFilter);
  const tabs=TRIP_TAGS.map(t=>`<button class="atab cy ${t===tripFilter?'on':''}" onclick="setTripFilter('${t}')">${t}</button>`).join('');
  const cards=filtered.map(t=>{
    const rgb=t.colorBg;
    return `<div class="trip-card" onclick="showTripDetail('${t.id}')" style="border-color:rgba(${rgb},0.3);background:rgba(${rgb},0.06)">
      <div class="trip-img" style="background-image:url(${PHOTOS['t_'+t.id]||''})"></div>
      <div class="trip-body">
        <div class="trip-top">
          <div class="trip-name" style="color:${t.color}">${t.name}<span class="tk">${t.kanji}</span></div>
          <span class="trip-pill" style="border-color:rgba(${rgb},0.45);background:rgba(${rgb},0.18);color:${t.color}">${t.tag}</span>
        </div>
        <div class="trip-desc">${t.short}</div>
        <div class="trip-meta">
          <div class="trip-meta-item"><i class="ti ti-clock" style="color:${t.color}"></i>${t.time}</div>
          <div class="trip-meta-item"><i class="ti ti-coin" style="color:${t.color}"></i>${t.price}</div>
        </div>
      </div>
    </div>`;
  }).join('');
  setScreen(`<div class="pg">
    <button class="bk" onclick="showExplore()"><i class="ti ti-arrow-left"></i> Explore</button>
    <div class="ptitle" style="color:#00d2ff">One Day <span style="color:#fff">Trips</span></div>
    <div class="psub">${TRIPS.length} escapes from Tokyo · By train</div>
    <div class="atabs">${tabs}</div>
    ${cards}
  </div>`);
}

function openMapsRoute(destination,origin){
  // Open Google Maps with directions (transit mode)
  const dest=encodeURIComponent(destination);
  if(origin){
    const o=typeof origin==='string'?encodeURIComponent(origin):`${origin.lat},${origin.lon}`;
    window.open(`https://www.google.com/maps/dir/?api=1&origin=${o}&destination=${dest}&travelmode=transit`,'_blank','noopener');
  }else{
    window.open(`https://www.google.com/maps/search/?api=1&query=${dest}`,'_blank','noopener');
  }
}

async function openMapsFromMyLocation(destination){
  const coords=await getUserCoords();
  if(coords){
    openMapsRoute(destination,coords);
  }else{
    alert('Please enable location access to use this feature, or use "From Tokyo Station" instead.');
  }
}

function showTripDetail(id){
  const t=TRIPS.find(x=>x.id===id);
  if(!t)return;
  const rgb=t.colorBg;
  
  const highlights=t.highlights.map(h=>`<li>${h}</li>`).join('');
  
  const transport=t.transport.map(tr=>{
    let jrClass='jr-no';
    let jrLabel='No JR Pass';
    if(tr.jrPass===true){jrClass='jr';jrLabel='JR Pass ✓';}
    else if(tr.jrPass==='Partial'){jrClass='jr-partial';jrLabel='JR Partial';}
    return `<div class="trip-transport-card" style="border-color:rgba(${rgb},0.25)">
      <div class="trip-transport-name">${tr.name}</div>
      <div class="trip-transport-from">From ${tr.from}</div>
      <div class="trip-transport-meta">
        <span class="trip-transport-pill"><i class="ti ti-clock"></i>${tr.time}</span>
        <span class="trip-transport-pill"><i class="ti ti-coin"></i>${tr.price}</span>
        <span class="trip-transport-pill ${jrClass}">${jrLabel}</span>
      </div>
      <div class="trip-transport-note">${tr.note}</div>
    </div>`;
  }).join('');
  
  const destEscaped=t.destination.replace(/'/g,"\'");
  
  setScreen(`<div class="trip-det">
    <button class="bk" onclick="showTripsList()"><i class="ti ti-arrow-left"></i> All trips</button>
    
    <div class="trip-hero" style="background-image:url(${PHOTOS['t_'+t.id]||''});border-color:rgba(${rgb},0.4)">
      ${favBtnHtml('trip',t.id)}
      <div class="trip-hero-overlay">
        <div class="trip-hero-kanji" style="color:${t.color}">${t.kanji}</div>
        <div class="trip-hero-name">${t.name}</div>
        <span class="trip-hero-badge" style="border-color:rgba(${rgb},0.55);background:rgba(${rgb},0.3)">${t.tag}</span>
      </div>
    </div>
    
    <div class="trip-quick-info">
      <div class="trip-info-card" style="border-color:rgba(${rgb},0.3);background:rgba(${rgb},0.08)">
        <div class="trip-info-label" style="color:${t.color}">⏱ Time</div>
        <div class="trip-info-value big" style="color:${t.color}">${t.time}</div>
      </div>
      <div class="trip-info-card" style="border-color:rgba(${rgb},0.3);background:rgba(${rgb},0.08)">
        <div class="trip-info-label" style="color:${t.color}">💴 From</div>
        <div class="trip-info-value big" style="color:${t.color}">${t.price}</div>
      </div>
    </div>
    
    <div class="trip-desc-block">${t.desc}</div>
    
    <div class="trip-highlights" style="border-color:rgba(${rgb},0.25);background:rgba(${rgb},0.05)">
      <div class="trip-highlights-title" style="color:${t.color}">✦ Don't miss</div>
      <ul style="color:${t.color}">${highlights}</ul>
    </div>
    
    <div class="trip-tip-block" style="border-color:rgba(255,170,0,0.3);background:rgba(255,170,0,0.06)">
      <div class="trip-tip-title" style="color:#ffc966">💡 Pro tip</div>
      <div class="trip-tip-text">${t.tip}</div>
    </div>
    
    <div class="trip-section-title" style="color:${t.color}">🚆 How to get there</div>
    ${transport}
    
    <div class="trip-section-title" style="color:#00d2ff">🧭 Take me there</div>
    <div class="trip-maps-row">
      <button class="trip-maps-btn primary" onclick="openMapsFromMyLocation('${destEscaped}')">
        <span class="trip-maps-btn-icon">📍</span>
        <div class="trip-maps-btn-text">
          <div class="trip-maps-btn-title">From my location</div>
          <div class="trip-maps-btn-sub">Detect GPS · Open in Maps</div>
        </div>
        <span class="trip-maps-btn-arr">→</span>
      </button>
      <button class="trip-maps-btn secondary" onclick="openMapsRoute('${destEscaped}','Tokyo Station, Tokyo, Japan')">
        <span class="trip-maps-btn-icon">🚉</span>
        <div class="trip-maps-btn-text">
          <div class="trip-maps-btn-title">From Tokyo Station</div>
          <div class="trip-maps-btn-sub">Maps · Transit directions</div>
        </div>
        <span class="trip-maps-btn-arr">→</span>
      </button>
      <button class="trip-maps-btn secondary" onclick="openMapsRoute('${destEscaped}')">
        <span class="trip-maps-btn-icon">🗺️</span>
        <div class="trip-maps-btn-text">
          <div class="trip-maps-btn-title">View on map</div>
          <div class="trip-maps-btn-sub">Just show the destination</div>
        </div>
        <span class="trip-maps-btn-arr">→</span>
      </button>
    </div>
  </div>`);
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
/* MANNERS - Japanese Etiquette */
/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
// Line-icon library for Daily Manners tip cards (inherit card colour via currentColor)
const MIC={
  spk:'<path d="M10 7 6 10H3v4h3l4 3z"/><path d="M15 9l4 6M19 9l-4 6"/>',
  phone:'<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',
  seat:'<path d="M6 11V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v5"/><path d="M5 11h14v5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M8 18v2M16 18v2"/>',
  queue:'<path d="M8.4 3.2c-1.1.2-1.7 1.7-1.4 3.3.3 1.6 1.5 2.6 2.6 2.4S11.3 7.2 11 5.6 9.5 3 8.4 3.2z"/><path d="M14.4 12.2c-1.1.2-1.7 1.7-1.4 3.3.3 1.6 1.5 2.6 2.6 2.4s1.7-1.7 1.4-3.3-1.5-2.6-2.6-2.4z"/>',
  bag:'<path d="M6 9a6 6 0 0 1 12 0v9a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z"/><path d="M9 9a3 3 0 0 1 6 0"/><rect x="9" y="13" width="6" height="4" rx="1"/>',
  food:'<path d="M4 10h16"/><path d="M5 10a7 7 0 0 0 14 0"/><path d="M9 3.5v3M12 3v3M15 3.5v3"/>',
  lips:'<rect x="9" y="9" width="6" height="12" rx="1.5"/><path d="M9.5 9 11 3h2l1.5 6"/>',
  door:'<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M12 3v18"/><path d="M9 11.5h.5M14.5 11.5h.5"/>',
  music:'<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="2.5" y="14" width="4" height="6" rx="1.5"/><rect x="17.5" y="14" width="4" height="6" rx="1.5"/>',
  torii:'<path d="M3 6.5c6-2 12-2 18 0"/><path d="M4.5 10h15"/><path d="M6.5 10v11M17.5 10v11"/>',
  drop:'<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
  pray:'<path d="M12 3.5 7.5 9.5V21h9V9.5z"/><path d="M12 3.5V21"/>',
  cam:'<rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="12" cy="13.5" r="3.2"/><path d="M8.5 7l1.5-3h4l1.5 3"/>',
  shirt:'<path d="M6 4.5 9 3l3 2 3-2 3 1.5 1.8 4-3 1.8V21H7.2V8.3L4.2 6.5z"/>',
  hand:'<path d="M7.5 11V6.5a1.5 1.5 0 0 1 3 0M10.5 9.5V4.5a1.5 1.5 0 0 1 3 0V10M13.5 10.5V6.5a1.5 1.5 0 0 1 3 0v7.5a6 6 0 0 1-12 0v-1l1.5 1"/>',
  shower:'<path d="M3 5h7a5 5 0 0 1 5 5"/><circle cx="18.5" cy="6.5" r="2.2"/><path d="M9 17v.5M12 19v.5M15 17v.5M10.5 21.5v.5M13.5 21.5v.5"/>',
  towel:'<rect x="5.5" y="3" width="13" height="18" rx="2"/><path d="M5.5 7.5h13"/>',
  swim:'<circle cx="13" cy="6" r="2"/><path d="M3 16c2 1.2 3.5 1.2 5.5 0s3.5-1.2 5.5 0 3.5 1.2 5.5 0"/><path d="M6 13.5l4.5-3 4 2.2"/>',
  hot:'<path d="M14 13.5V5a2 2 0 0 0-4 0v8.5a4 4 0 1 0 4 0z"/><path d="M12 9v6"/>',
  tattoo:'<path d="M15 4l5 5-9 9-5 1 1-5z"/><path d="M13.5 6.5l4 4"/>',
  bowl:'<path d="M3.5 11h17a8.5 8.5 0 0 1-17 0z"/><path d="M8 11c0-3 1.5-5 4-5s4 2 4 5"/>',
  noodle:'<path d="M3.5 11h17a8.5 8.5 0 0 1-17 0z"/><path d="M8 11V5M11 11V4M14 11V5"/><path d="M15 4.5l5 4"/>',
  bottle:'<path d="M10 3.5h4v2.5l1.2 3V20a1 1 0 0 1-1 1h-4.4a1 1 0 0 1-1-1V9l1.2-3z"/><path d="M9 12.5h6"/>',
  reg:'<rect x="3" y="9" width="18" height="11" rx="1.5"/><path d="M7 9V5h6.5L17 9"/><path d="M7 14h4"/>',
  coin:'<circle cx="12" cy="12" r="8.5"/><path d="M8.5 8.5 12 12l3.5-3.5M12 12v4.5M9.5 13.5h5"/>',
  chop:'<path d="M4 20 17 4M7.5 20.5 20.5 7"/>',
  tissue:'<rect x="4" y="11" width="16" height="9.5" rx="1.5"/><path d="M8 11s1-5 4-5 4 5 4 5"/>',
  box:'<path d="M4 8l8-4 8 4-8 4z"/><path d="M4 8v8.5l8 4 8-4V8"/><path d="M12 12v8.5"/>',
  bow:'<circle cx="12" cy="4.5" r="2"/><path d="M12 7c-1 4.5-4.5 6.5-8 7.5l2 3.5 6-3.5 6 3.5 2-3.5c-3.5-1-7-3-8-7.5z"/>',
  shoe:'<path d="M3 16h12.5l4.5 2.2V20H3z"/><path d="M3 16V9.5l4-1.2 2 3 3 1 4.5 3.2"/>',
  give:'<path d="M3 14l4-1.2 5 2 5-2 4 1.2"/><circle cx="12" cy="5.5" r="2"/><path d="M9 11.5 12 9l3 2.5"/>',
  trash:'<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13.5h9l1-13.5"/>',
  esc:'<path d="M4 18.5 14.5 6H20"/><circle cx="9" cy="11" r="1.6"/><path d="M9 12.6v3h4.5"/>',
  mask:'<path d="M4 9.5c0-1 .8-1.8 1.8-1.7 2.2.2 3.2 1.2 6.2 1.2s4-1 6.2-1.2c1-.1 1.8.7 1.8 1.7V12a8 8 0 0 1-16 0z"/><path d="M8 11h8M8 13.5h8"/>',
  heart:'<path d="M12 21S4 14.5 4 8.8A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 8 2.8C20 14.5 12 21 12 21z"/>',
  dot:'<circle cx="12" cy="12" r="3"/>'
};
function micon(k){return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${MIC[k]||MIC.dot}</svg>`;}

const MANNERS_DATA=[
  {
    id:'metro', icon:'🚇', title:'In the metro', color:'#78b4ff', colorBg:'120,180,255',
    intro:"Tokyo trains are famously silent. Follow these and you'll instantly look like a local — and locals will smile.",
    dos:[
      {i:'spk', t:"Keep your voice down — almost whisper level"},
      {i:'phone', t:"Set your phone to silent ('manner mode')"},
      {i:'phone', t:"Take calls outside the train — in vestibules or on the platform"},
      {i:'seat', t:"Give up priority seats to the elderly, pregnant or disabled"},
      {i:'queue', t:"Queue in the marked lines and let people exit first"},
      {i:'bag', t:"Carry your backpack in front of you when it's crowded"}
    ],
    donts:[
      {i:'food', t:"Don't eat or drink (except long-distance trains like the Shinkansen)"},
      {i:'phone', t:"Don't talk on the phone — texting is fine"},
      {i:'lips', t:"Don't put on makeup — still considered rude here"},
      {i:'door', t:"Don't sit on the floor or block the doors"},
      {i:'music', t:"Don't play music or videos out loud — use headphones"}
    ]
  },
  {
    id:'temples', icon:'⛩️', title:'At temples & shrines', color:'#c89fff', colorBg:'200,159,255',
    intro:"Whether Buddhist (tera) or Shinto (jinja), these are sacred places. A little respect goes a long way.",
    dos:[
      {i:'torii', t:"Bow slightly when passing through a torii gate"},
      {i:'drop', t:"Wash your hands at the chōzuya fountain before approaching"},
      {i:'pray', t:"At shrines: toss a ¥5 coin, bow twice, clap twice, pray, bow once"},
      {i:'queue', t:"Walk on the sides of the path — the center is for the deities"},
      {i:'cam', t:"Take photos respectfully, outdoors only"},
      {i:'spk', t:"Speak quietly — this is a place of worship"}
    ],
    donts:[
      {i:'cam', t:"Don't take photos inside the main halls unless allowed"},
      {i:'shirt', t:"Don't wear shorts or skimpy clothing at major temples"},
      {i:'hand', t:"Don't touch ritual objects, statues or amulets"},
      {i:'food', t:"Don't bring food or drink inside"},
      {i:'spk', t:"Don't shout or laugh loudly"}
    ]
  },
  {
    id:'onsen', icon:'♨️', title:'At onsens & sentos', color:'#ff8aa3', colorBg:'255,138,163',
    intro:"Hot springs (onsen) and public baths (sento) are a sacred relaxation ritual. Cleanliness is everything.",
    dos:[
      {i:'shower', t:"Shower completely before entering — use the stools provided"},
      {i:'towel', t:"Tie up long hair so it doesn't touch the water"},
      {i:'towel', t:"Bring the small towel — rest it on your head or the edge"},
      {i:'swim', t:"Be naked — no swimsuits. Bathing areas are split by gender"},
      {i:'hot', t:"Enter slowly and quietly — the water is hot (40–44°C)"}
    ],
    donts:[
      {i:'swim', t:"Don't dive, swim or splash"},
      {i:'towel', t:"Don't put your towel in the water"},
      {i:'cam', t:"Don't take photos — phones aren't allowed in changing rooms"},
      {i:'shower', t:"Don't enter dirty — really wash thoroughly first"},
      {i:'tattoo', t:"Many onsens ban visible tattoos — cover them, find tattoo-friendly ones, or book a private bath (kashikiri)"}
    ]
  },
  {
    id:'restaurants', icon:'🍜', title:'At restaurants', color:'#ff3366', colorBg:'255,51,102',
    intro:"Eating in Japan is its own art. A few rules and you'll be welcomed like a regular.",
    dos:[
      {i:'pray', t:"Say 'Itadakimasu' before eating — like 'bon appétit'"},
      {i:'bowl', t:"Say 'Gochisousama deshita' when you finish"},
      {i:'noodle', t:"Slurp your noodles — it shows you're enjoying them!"},
      {i:'bowl', t:"Lift small bowls (rice, miso soup) to your mouth"},
      {i:'bottle', t:"Pour drinks for your companions, not yourself"},
      {i:'reg', t:"Pay at the register/counter, not at the table"}
    ],
    donts:[
      {i:'coin', t:"Don't tip — it's not customary and can feel rude"},
      {i:'chop', t:"Don't stick chopsticks upright in rice (funeral symbol)"},
      {i:'chop', t:"Don't pass food chopstick-to-chopstick (also funeral)"},
      {i:'tissue', t:"Don't blow your nose at the table"},
      {i:'box', t:"Don't expect to take leftovers home — usually not allowed"}
    ]
  },
  {
    id:'general', icon:'🏠', title:'General etiquette', color:'#00ff8c', colorBg:'0,255,140',
    intro:"Day-to-day Japan has subtle rules. Once you know them, everything flows.",
    dos:[
      {i:'bow', t:"Bow when greeting, thanking or apologizing — a small nod counts"},
      {i:'shoe', t:"Take off your shoes in homes, ryokans, some restaurants and temples"},
      {i:'give', t:"Use both hands to give or receive cards, money or gifts"},
      {i:'trash', t:"Carry your trash with you — public bins are rare"},
      {i:'esc', t:"Stand on the LEFT on escalators in Tokyo (right in Osaka)"},
      {i:'mask', t:"Cover your mouth when coughing or sneezing — masks are common"}
    ],
    donts:[
      {i:'tissue', t:"Don't blow your nose in public — go to a bathroom"},
      {i:'hand', t:"Don't point at people — gesture with your whole hand"},
      {i:'heart', t:"Avoid public displays of affection"},
      {i:'food', t:"Don't walk and eat — stop somewhere to enjoy it"},
      {i:'coin', t:"Don't tip taxi drivers, hotel staff or servers"},
      {i:'spk', t:"Don't be loud in public spaces"}
    ]
  }
];

const MANNERS_ICONS={
  check:'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  cross:'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>'
};

// Rules checklist icon (for "The Rules" card)
const ICON_RULES=`<svg viewBox="0 0 64 64" fill="none">
  <defs><linearGradient id="rlsG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffd0db"/><stop offset="100%" stop-color="#ff5c8a"/></linearGradient></defs>
  <rect x="14" y="9" width="36" height="47" rx="6" fill="rgba(255,90,140,0.14)" stroke="url(#rlsG)" stroke-width="2"/>
  <rect x="24" y="5" width="16" height="8" rx="3" fill="url(#rlsG)"/>
  <path d="M21 24l3 3 5-6" stroke="#7cffb3" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <line x1="33" y1="24" x2="45" y2="24" stroke="#ffd0db" stroke-width="2.3" stroke-linecap="round"/>
  <path d="M21 36l3 3 5-6" stroke="#7cffb3" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <line x1="33" y1="36" x2="45" y2="36" stroke="#ffd0db" stroke-width="2.3" stroke-linecap="round"/>
  <line x1="20.5" y1="45.5" x2="26.5" y2="51.5" stroke="#ff5c7a" stroke-width="2.5" stroke-linecap="round"/>
  <line x1="26.5" y1="45.5" x2="20.5" y2="51.5" stroke="#ff5c7a" stroke-width="2.5" stroke-linecap="round"/>
  <line x1="33" y1="48.5" x2="45" y2="48.5" stroke="#ffd0db" stroke-width="2.3" stroke-linecap="round"/>
</svg>`;

function showManners(){
  leaveHome();setNav('n-home');
  setScreen(`<div class="pg">
    <button class="bk" onclick="showHome()"><i class="ti ti-arrow-left"></i> Home</button>
    <div class="ptitle" style="color:#ff8aa3">Manners & <span style="color:#fff">Customs</span></div>
    <div class="psub">Etiquette · Shrines · Onsen · Food</div>
    <div class="ecard illus" style="border-color:rgba(255,138,163,0.4);background:rgba(255,138,163,0.1)" onclick="showMannersQuiz()">
      <div class="ec-ico" style="background:rgba(255,138,163,0.18);border-color:rgba(255,138,163,0.4)">${ICON_MANNERS}</div>
      <div class="ec-body">
        <div class="ecard-name" style="color:#ff8aa3">Manners Quiz 🎌</div>
        <div class="ecard-desc">Would you survive in Tokyo? Play ${QUIZ_LEN} shuffled situations and learn the etiquette as you go.</div>
        <div class="ecard-meta"><div class="em" style="color:#ff8aa3"><i class="ti ti-player-play" style="color:#ff8aa3"></i>Play &amp; learn</div></div>
      </div>
      <div class="ecarr" style="color:#ff8aa3"><i class="ti ti-arrow-up-right"></i></div>
    </div>
    <div class="ecard illus" style="border-color:rgba(255,92,138,0.4);background:rgba(255,92,138,0.1)" onclick="showDailyManners()">
      <div class="ec-ico" style="background:rgba(255,92,138,0.18);border-color:rgba(255,92,138,0.4)">${ICON_RULES}</div>
      <div class="ec-body">
        <div class="ecard-name" style="color:#ff9ab4">The Rules</div>
        <div class="ecard-desc">Prefer to just read? All the do's &amp; don'ts in ${MANNERS_DATA.length} clear categories — browse any time.</div>
        <div class="ecard-meta"><div class="em" style="color:#ff9ab4"><i class="ti ti-list-check" style="color:#ff5c8a"></i>${MANNERS_DATA.length} categories</div></div>
      </div>
      <div class="ecarr" style="color:#ff5c8a"><i class="ti ti-arrow-up-right"></i></div>
    </div>
    <div class="ecard illus" style="border-color:rgba(255,128,64,0.4);background:rgba(255,128,64,0.1)" onclick="showMannerShrine()">
      <div class="ec-ico" style="background:rgba(255,128,64,0.18);border-color:rgba(255,128,64,0.4)">${ICON_SHRINE_SPA}</div>
      <div class="ec-body">
        <div class="ecard-name" style="color:#ffb380">At the Shrine</div>
        <div class="ecard-desc">Step-by-step: how to purify your hands and how to pray (2 bows · 2 claps · 1 bow) at a Shinto shrine.</div>
        <div class="ecard-meta"><div class="em" style="color:#ffb380"><i class="ti ti-walk" style="color:#ff8040"></i>Step by step</div></div>
      </div>
      <div class="ecarr" style="color:#ff8040"><i class="ti ti-arrow-up-right"></i></div>
    </div>
    <div class="ecard illus" style="border-color:rgba(0,210,255,0.4);background:rgba(0,210,255,0.1)" onclick="showMannerHotspring()">
      <div class="ec-ico" style="background:rgba(0,210,255,0.18);border-color:rgba(0,210,255,0.4)">${ICON_HOTSPRING}</div>
      <div class="ec-body">
        <div class="ecard-name" style="color:#a8e9ff">Hot Springs & Onsen</div>
        <div class="ecard-desc">Everything to know before your first onsen — the rules, the ritual, and the mistakes to avoid.</div>
        <div class="ecard-meta"><div class="em" style="color:#a8e9ff"><i class="ti ti-droplet" style="color:#00d2ff"></i>Essential guide</div></div>
      </div>
      <div class="ecarr" style="color:#00d2ff"><i class="ti ti-arrow-up-right"></i></div>
    </div>
    <div class="ecard illus" style="border-color:rgba(255,170,0,0.4);background:rgba(255,170,0,0.1)" onclick="showMannerFood()">
      <div class="ec-ico" style="background:rgba(255,170,0,0.18);border-color:rgba(255,170,0,0.4)">${ICON_MANGA}</div>
      <div class="ec-body">
        <div class="ecard-name" style="color:#ffd28f">Food Culture</div>
        <div class="ecard-desc">Izakaya, conveyor-belt sushi and ramen — official manga guides to Japanese food etiquette.</div>
        <div class="ecard-meta"><div class="em" style="color:#ffd28f"><i class="ti ti-book-2" style="color:#ffaa00"></i>4 manga guides</div></div>
      </div>
      <div class="ecarr" style="color:#ffaa00"><i class="ti ti-arrow-up-right"></i></div>
    </div>
    <div class="ecard illus ec-cy" style="border-color:rgba(0,210,255,0.4);background:rgba(0,210,255,0.1)" onclick="window.open(QUIZ_PDF,'_blank','noopener')">
      <div class="ec-ico">${ICON_RULES}</div>
      <div class="ec-body">
        <div class="ecard-name" style="color:#a8e9ff">Full official guide (PDF)</div>
        <div class="ecard-desc">Tokyo's complete "How to Enjoy Tokyo" manners &amp; customs handbook, by the Metropolitan Government.</div>
        <div class="ecard-meta"><div class="em" style="color:#a8e9ff"><i class="ti ti-external-link" style="color:#00d2ff"></i>Go Tokyo</div></div>
      </div>
      <div class="ecarr" style="color:#00d2ff"><i class="ti ti-external-link"></i></div>
    </div>
    <div style="margin-top:14px;padding:13px 14px;border-radius:13px;background:rgba(255,138,163,0.07);border:1px solid rgba(255,138,163,0.2)">
      <div style="font-size:9px;letter-spacing:2px;text-transform:uppercase;color:#ff8aa3;font-weight:700;margin-bottom:5px">💡 Pro tip</div>
      <div style="font-size:11px;color:#d0d0e0;line-height:1.65">When in doubt: <b style="color:#fff">observe locals</b>, <b style="color:#fff">smile</b>, and <b style="color:#fff">apologize</b> with a small bow if you mess up. Japanese people are extremely forgiving with foreigners trying to be respectful.</div>
    </div>
  </div>`);
}

function showDailyManners(){
  leaveHome();setNav('n-home');
  const cards=MANNERS_DATA.map(m=>{
    const rgb=m.colorBg;
    return `<div class="manners-cat-card" onclick="showMannersDetail('${m.id}')" style="border-color:rgba(${rgb},0.3);background:rgba(${rgb},0.07)">
      <div class="manners-cat-emoji" style="background:rgba(${rgb},0.18);border:1px solid rgba(${rgb},0.3)">${m.icon}</div>
      <div class="manners-cat-body">
        <div class="manners-cat-title" style="color:${m.color}">${m.title}</div>
        <div class="manners-cat-meta">${m.dos.length} dos · ${m.donts.length} don'ts</div>
      </div>
      <div class="manners-cat-arr" style="color:${m.color}"><i class="ti ti-arrow-up-right"></i></div>
    </div>`;
  }).join('');
  setScreen(`<div class="pg">
    <button class="bk" onclick="showManners()"><i class="ti ti-arrow-left"></i> Manners & Customs</button>
    <div class="ptitle" style="color:#ff8aa3">Daily <span style="color:#fff">Manners</span></div>
    <div class="psub">Do's & Don'ts for everyday Tokyo</div>
    <div class="manners-categories">${cards}</div>
  </div>`);
}

function showMannerShrine(){
  leaveHome();setNav('n-home');
  setScreen(`<div class="pg">
    <button class="bk" onclick="showManners()"><i class="ti ti-arrow-left"></i> Manners & Customs</button>
    <div class="ptitle" style="color:#ffb380">At the <span style="color:#fff">Shrine</span></div>
    <div class="psub">How to visit a Shinto shrine</div>
    <div class="money-card" style="border-color:rgba(255,128,64,0.25)">
      <h3 style="color:#fff"><i class="ti ti-torii" style="color:#ff8040"></i> Before you enter</h3>
      <p>Shinto shrines (<strong>jinja</strong>) are sacred spaces, but visiting is simple. Bow slightly as you pass under the <strong>torii</strong> gate, and walk along the <strong>sides</strong> of the path — the center is reserved for the deities.</p>
    </div>
    <div class="money-card">
      <h3><i class="ti ti-droplet" style="color:#00d2ff"></i> Step 1 — Purify your hands (temizuya)</h3>
      <p>At the stone water basin near the entrance, using the ladle:</p>
      <div class="money-li"><i class="ti ti-circle-number-1" style="color:#7ce0ff"></i><div>Take the ladle in your <strong>right hand</strong> and rinse your <strong>left hand</strong>.</div></div>
      <div class="money-li"><i class="ti ti-circle-number-2" style="color:#7ce0ff"></i><div>Switch to your <strong>left hand</strong> and rinse your <strong>right hand</strong>.</div></div>
      <div class="money-li"><i class="ti ti-circle-number-3" style="color:#7ce0ff"></i><div>Hold it again in your right hand, pour water into your cupped <strong>left hand</strong> and rinse your mouth (never drink straight from the ladle).</div></div>
      <div class="money-li"><i class="ti ti-circle-number-4" style="color:#7ce0ff"></i><div>Tip the ladle upright so water runs down the handle to clean it, then place it back.</div></div>
    </div>
    <div class="money-card">
      <h3><i class="ti ti-hand-stop" style="color:#ffd28f"></i> Step 2 — How to pray (2 · 2 · 1)</h3>
      <p>At the offering box, toss a coin (¥5 / "go-en" is lucky), then:</p>
      <div class="money-li"><i class="ti ti-circle-number-1" style="color:#ffd28f"></i><div><strong>Bow twice</strong>, deeply (about 90°).</div></div>
      <div class="money-li"><i class="ti ti-circle-number-2" style="color:#ffd28f"></i><div><strong>Clap twice</strong> at chest height — this greets the deity.</div></div>
      <div class="money-li"><i class="ti ti-circle-number-3" style="color:#ffd28f"></i><div>Keep your hands together and <strong>pray</strong> silently — a wish or a thank-you.</div></div>
      <div class="money-li"><i class="ti ti-circle-number-4" style="color:#ffd28f"></i><div><strong>Bow once</strong> more to finish, then step aside.</div></div>
    </div>
    <div class="money-card">
      <h3><i class="ti ti-sparkles" style="color:#7cffb3"></i> Other shrine things</h3>
      <div class="money-li"><i class="ti ti-check"></i><div><strong>Omikuji</strong> — paper fortunes (¥100–200). Tie a bad one to the rack; keep a good one.</div></div>
      <div class="money-li"><i class="ti ti-check"></i><div><strong>Ema</strong> — small wooden boards to write a wish and hang at the shrine.</div></div>
      <div class="money-li"><i class="ti ti-check"></i><div><strong>Omamori</strong> — protective charms (luck, love, exams, health). A lovely souvenir.</div></div>
      <div class="money-li warn"><i class="ti ti-alert-triangle"></i><div>Don't photograph the inner hall, and avoid pointing your camera at people praying.</div></div>
    </div>
  </div>`);
}

function showMannerHotspring(){
  leaveHome();setNav('n-home');
  setScreen(`<div class="pg">
    <button class="bk" onclick="showManners()"><i class="ti ti-arrow-left"></i> Manners & Customs</button>
    <div class="ptitle" style="color:#a8e9ff">Hot Springs <span style="color:#fff">& Onsen</span></div>
    <div class="psub">Rules before your first dip</div>
    <div class="money-card" style="border-color:rgba(0,210,255,0.25)">
      <h3 style="color:#fff"><i class="ti ti-bath" style="color:#00d2ff"></i> Know before you go</h3>
      <p>Onsen (natural hot springs) and sento (public baths) are a wonderful ritual. A few firm rules, then pure relaxation.</p>
      <div class="money-li warn"><i class="ti ti-alert-triangle"></i><div><strong>Tattoos:</strong> most places don't allow visible tattoos. Look for tattoo-friendly onsen, book a private bath (<strong>kashikiri</strong>), or cover them. Check in advance.</div></div>
      <div class="money-li warn"><i class="ti ti-alert-triangle"></i><div><strong>No swimsuits</strong> — full nudity is the norm. Bathing areas are split by gender.</div></div>
    </div>
    <div class="money-card">
      <h3><i class="ti ti-list-numbers" style="color:#a8e9ff"></i> Step by step</h3>
      <div class="money-li"><i class="ti ti-circle-number-1" style="color:#7ce0ff"></i><div>In the changing room, put everything in a locker; keep the key band on your wrist.</div></div>
      <div class="money-li"><i class="ti ti-circle-number-2" style="color:#7ce0ff"></i><div><strong>Wash thoroughly</strong> at the shower stations — soap up and rinse completely. This is the golden rule.</div></div>
      <div class="money-li"><i class="ti ti-circle-number-3" style="color:#7ce0ff"></i><div>Do <strong>kakeyu</strong>: ladle warm water over yourself to adjust before entering.</div></div>
      <div class="money-li"><i class="ti ti-circle-number-4" style="color:#7ce0ff"></i><div>Enter <strong>slowly and quietly</strong> (water is 40–44°C). No swimming, splashing or dunking your head.</div></div>
      <div class="money-li"><i class="ti ti-circle-number-5" style="color:#7ce0ff"></i><div>Keep your small towel and your <strong>hair out of the water</strong> — fold the towel on your head.</div></div>
      <div class="money-li"><i class="ti ti-circle-number-6" style="color:#7ce0ff"></i><div><strong>Towel off</strong> before stepping back into the changing room.</div></div>
    </div>
    <div class="money-card">
      <h3><i class="ti ti-check" style="color:#7cffb3"></i> Good to know</h3>
      <div class="money-li"><i class="ti ti-check"></i><div>No phones or cameras anywhere near the baths or changing rooms.</div></div>
      <div class="money-li"><i class="ti ti-check"></i><div>Don't do laundry in the bath or try to drain it.</div></div>
      <div class="money-li"><i class="ti ti-check"></i><div>Drink water before and after — the heat is dehydrating. Great for tired legs after a day of walking. 🌿</div></div>
    </div>
  </div>`);
}

function showMannerFood(){
  leaveHome();setNav('n-home');
  setScreen(`<div class="pg">
    <button class="bk" onclick="showManners()"><i class="ti ti-arrow-left"></i> Manners & Customs</button>
    <div class="ptitle" style="color:#ffd28f">Food <span style="color:#fff">Culture</span></div>
    <div class="psub">Japanese food etiquette, in manga</div>
    <div class="money-card" style="margin-bottom:4px">
      <p style="font-size:12px;color:#b8b8c4;line-height:1.6">The Tokyo Metropolitan Government made these fun <strong style="color:#fff">manga guides</strong> explaining how to eat and behave in different places. Tap a card to open the official site (also available in Spanish 🇪🇸).</p>
    </div>
    <div class="ecard illus ec-fr" style="border-color:rgba(255,51,102,0.4);background:rgba(255,51,102,0.1)" onclick="window.open('https://www.menu-tokyo.jp/anime/izakaya1.php','_blank','noopener')">
      <div class="ec-ico">${ICON_IZAKAYA}</div>
      <div class="ec-body">
        <div class="ecard-name" style="color:#ff8aa3">Izakaya Culture · Part 1</div>
        <div class="ecard-desc">Entering an izakaya, ordering drinks, the otoshi cover charge and the first "kanpai!".</div>
        <div class="ecard-meta"><div class="em" style="color:#ff8aa3"><i class="ti ti-external-link" style="color:#ff3366"></i>Manga guide</div></div>
      </div>
      <div class="ecarr" style="color:#ff3366"><i class="ti ti-external-link"></i></div>
    </div>
    <div class="ecard illus ec-fr" style="border-color:rgba(255,51,102,0.4);background:rgba(255,51,102,0.1)" onclick="window.open('https://www.menu-tokyo.jp/anime/izakaya2.php','_blank','noopener')">
      <div class="ec-ico">${ICON_IZAKAYA}</div>
      <div class="ec-body">
        <div class="ecard-name" style="color:#ff8aa3">Izakaya Culture · Part 2</div>
        <div class="ecard-desc">More izakaya know-how: sharing dishes, paying, and toasting like a local.</div>
        <div class="ecard-meta"><div class="em" style="color:#ff8aa3"><i class="ti ti-external-link" style="color:#ff3366"></i>Manga guide</div></div>
      </div>
      <div class="ecarr" style="color:#ff3366"><i class="ti ti-external-link"></i></div>
    </div>
    <div class="ecard illus ec-am" style="border-color:rgba(255,170,0,0.4);background:rgba(255,170,0,0.1)" onclick="window.open('https://www.menu-tokyo.jp/anime/','_blank','noopener')">
      <div class="ec-ico">${ICON_MANGA}</div>
      <div class="ec-body">
        <div class="ecard-name" style="color:#ffd28f">Conveyor-belt Sushi</div>
        <div class="ecard-desc">How kaiten-zushi works: grabbing plates, plate-colour prices, tea, ginger and paying.</div>
        <div class="ecard-meta"><div class="em" style="color:#ffd28f"><i class="ti ti-external-link" style="color:#ffaa00"></i>Manga guide</div></div>
      </div>
      <div class="ecarr" style="color:#ffaa00"><i class="ti ti-external-link"></i></div>
    </div>
    <div class="ecard illus ec-am" style="border-color:rgba(255,170,0,0.4);background:rgba(255,170,0,0.1)" onclick="window.open('https://www.menu-tokyo.jp/anime/ramen.php','_blank','noopener')">
      <div class="ec-ico">${ICON_MANGA}</div>
      <div class="ec-body">
        <div class="ecard-name" style="color:#ffd28f">Ramen</div>
        <div class="ecard-desc">Ordering at the ticket machine, slurping (it's encouraged!) and ramen-shop etiquette.</div>
        <div class="ecard-meta"><div class="em" style="color:#ffd28f"><i class="ti ti-external-link" style="color:#ffaa00"></i>Manga guide</div></div>
      </div>
      <div class="ecarr" style="color:#ffaa00"><i class="ti ti-external-link"></i></div>
    </div>
  </div>`);
}

const MANNERS_QUIZ=[
  {emoji:'🚃', q:"You're on a crowded train and your phone starts ringing. What do you do?",
   opts:["Answer it quietly","Decline it and reply by text","Talk fast and hang up"], correct:1,
   exp:"Phone calls are a no-go on trains. Silence it and text back — even a quick quiet call bothers everyone around you."},
  {emoji:'🍜', q:"Your ramen arrives steaming hot. The right way to eat the noodles is to…",
   opts:["Eat them silently","Slurp them loudly","Blow on every bite first"], correct:1,
   exp:"Slurping is encouraged! It cools the noodles and shows you're enjoying the meal. Go for it."},
  {emoji:'🧦', q:"You arrive at a traditional ryokan and step onto the tatami entrance. You should…",
   opts:["Keep your shoes on","Take your shoes off","Only remove them in the bedroom"], correct:1,
   exp:"Shoes come off at the entrance (genkan) — you'll usually get slippers, but never wear them on the tatami itself."},
  {emoji:'💴', q:"Dinner service was wonderful. To show your thanks you…",
   opts:["Leave a generous tip","Just say thank you warmly","Round up the bill"], correct:1,
   exp:"There's no tipping in Japan — it can cause confusion or even offense. A heartfelt 'gochisousama' is the real thank-you."},
  {emoji:'♨️', q:"At the onsen, before slipping into the hot bath you must…",
   opts:["Rinse off quickly","Wash your whole body at the shower stations","Just take your towel off"], correct:1,
   exp:"You wash and rinse completely before entering — the bath water is shared and kept pristine."},
  {emoji:'⛩️', q:"Walking up the main path to a shrine, you should walk…",
   opts:["Right down the center","Along the sides","Wherever there's room"], correct:1,
   exp:"The center of the path is reserved for the deities (kami). Visitors keep to the sides."},
  {emoji:'🚮', q:"You finish a drink on the street but there's no bin anywhere. You…",
   opts:["Leave it tidily in a corner","Carry it with you until you find a bin","Hand it to a shop"], correct:1,
   exp:"Public bins are rare in Tokyo. Locals carry their trash with them — just pop it in your bag for later."},
  {emoji:'🥢', q:"You pause mid-meal. Where do your chopsticks go?",
   opts:["Stuck upright in the rice","Laid on the chopstick rest","Crossed on top of the bowl"], correct:1,
   exp:"Chopsticks standing upright in rice mimics a funeral ritual. Rest them on the holder (hashioki) instead."},
  {emoji:'🛗', q:"You step onto an escalator in Tokyo. You stand on the…",
   opts:["Right side","Left side","Middle"], correct:1,
   exp:"In Tokyo you stand on the LEFT, leaving the right side clear for people in a hurry. (It's the opposite in Osaka!)"},
  {emoji:'🍶', q:"At an izakaya, a small dish you didn't order appears. It's…",
   opts:["A free welcome snack","The otoshi — a small seating charge","A mistake, send it back"], correct:1,
   exp:"That's the otoshi: a little appetizer that doubles as a cover/seating charge. It's completely normal — enjoy it."},
  {emoji:'🤧', q:"You've caught a cold and need to blow your nose at the table. You…",
   opts:["Blow it quietly at the table","Excuse yourself to the bathroom","Just keep sniffing"], correct:1,
   exp:"Blowing your nose in public — especially at the table — is considered rude. Slip away to a restroom."},
  {emoji:'📸', q:"Inside a temple's main hall there's a stunning altar. You…",
   opts:["Snap a quick photo","Check for a 'no photo' sign and refrain if unsure","Use flash to get it right"], correct:1,
   exp:"Many halls forbid photography. If there's a sign or you're unsure, don't shoot — and never use flash near artifacts."},
  {emoji:'🚪', q:"The train doors open at your stop's platform. You should…",
   opts:["Get on fast to grab a seat","Stand aside and let people off first","Squeeze in as they exit"], correct:1,
   exp:"Wait beside the doors and let everyone exit before boarding — it's the unwritten rule of Tokyo trains."},
  {emoji:'🩴', q:"There are special slippers at the bathroom door of your ryokan. You…",
   opts:["Keep your room slippers on","Switch into the toilet slippers (and swap back after)","Go in barefoot"], correct:1,
   exp:"Bathrooms have dedicated toilet slippers — change into them, then swap back. Walking out still wearing them is a classic faux-pas!"},
  {emoji:'🚬', q:"You fancy a cigarette while walking down a Tokyo street. You…",
   opts:["Light up and keep walking","Find a designated smoking area","Smoke at the next quiet corner"], correct:1,
   exp:"Smoking while walking is banned in much of Tokyo. Use the marked smoking areas — fines apply in many wards."},
  {emoji:'💴', q:"You're at a small old-school ramen shop. For paying, you should expect…",
   opts:["Cards accepted everywhere","To likely need cash","Only mobile payment"], correct:1,
   exp:"Tokyo is modernizing, but lots of small restaurants, temples and markets are still cash-only. Always carry some yen."},
  {emoji:'🪙', q:"At a shop register there's a small tray next to the till. You…",
   opts:["Hand your cash to the clerk","Place your money on the tray","Drop coins on the counter"], correct:1,
   exp:"Money usually goes on the little tray (otabon), not hand-to-hand — and your change comes back on it too."},
  {emoji:'🧴', q:"You have a small tattoo and want to try an onsen. Safest move?",
   opts:["Just go in, nobody minds","Check the rules — cover it or find a tattoo-friendly bath","Hide it underwater"], correct:1,
   exp:"Many onsen ban visible tattoos. Check ahead: use a cover patch, pick a tattoo-friendly onsen, or book a private (kashikiri) bath."},
  {emoji:'🙏', q:"At a Buddhist temple there's a big smoking incense burner. You can…",
   opts:["Avoid it completely","Gently waft the smoke over yourself","Blow the smoke away"], correct:1,
   exp:"It's customary to waft the purifying incense smoke toward yourself — onto a sore spot or your head for health and luck."},
  {emoji:'🍢', q:"You buy a snack from a street stall. The polite thing is to…",
   opts:["Eat it while walking on","Eat near the stall, then move along","Save it for the train"], correct:1,
   exp:"Eating while walking is frowned upon. Many stalls expect you to eat right there, then bin your wrapper with them."},
  {emoji:'💳', q:"Someone hands you their business card (meishi). You…",
   opts:["Pocket it straight away","Receive it with both hands and look at it","Scribble a note on it"], correct:1,
   exp:"Take a card with both hands, read it for a moment, and treat it with respect — never shove it away or write on it in front of them."},
  {emoji:'🍣', q:"At conveyor-belt sushi you finish a plate. You…",
   opts:["Put the empty plate back on the belt","Stack it at your seat","Pass it to a neighbour"], correct:1,
   exp:"Never return plates to the belt. Stack them at your spot — the colours and count are how they tally your bill."},
  {emoji:'🥢', q:"Mid-dinner you want to gesture while talking. With your chopsticks you…",
   opts:["Point to make your point","Set them down first","Wave them around"], correct:1,
   exp:"Pointing or waving chopsticks is considered rude. Rest them on the holder, then talk with your hands free."}
];
let quizIdx=0, quizScore=0, quizWrong=0, quizAnswered=false, quizSel=-1, quizSet=[];
const QUIZ_LEN=12;
function quizShuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=a[i];a[i]=a[j];a[j]=t;}return a;}
const QUIZ_PDF='https://www.gotokyo.org/book/actibook/2405_HowtoEnjoyTokyo_EN/HTML5/pc.html';

function quizPdfCard(){
  return `<div class="ecard illus ec-cy" style="border-color:rgba(0,210,255,0.4);background:rgba(0,210,255,0.1);margin-top:16px" onclick="window.open('${QUIZ_PDF}','_blank','noopener')">
    <div class="ec-ico">${ICON_MANNERS}</div>
    <div class="ec-body">
      <div class="ecard-name" style="color:#a8e9ff">Full official guide (PDF)</div>
      <div class="ecard-desc">Tokyo's complete "How to Enjoy Tokyo" manners &amp; customs handbook.</div>
      <div class="ecard-meta"><div class="em" style="color:#a8e9ff"><i class="ti ti-external-link" style="color:#00d2ff"></i>Go Tokyo</div></div>
    </div>
    <div class="ecarr" style="color:#00d2ff"><i class="ti ti-external-link"></i></div>
  </div>`;
}

function quizReduced(){return window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;}
function confettiBurst(){
  if(quizReduced())return;
  const host=document.getElementById('phone'); if(!host)return;
  const c=document.createElement('canvas');
  const r=host.getBoundingClientRect();
  c.width=r.width; c.height=r.height;
  c.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:9999;';
  host.appendChild(c);
  const ctx=c.getContext('2d');
  const cols=['#ff3366','#ff8aa3','#00ff8c','#00d2ff','#ffd166','#b9a8ff','#ffffff'];
  const P=[];
  for(let i=0;i<110;i++){P.push({x:c.width*(0.28+Math.random()*0.44),y:c.height*0.42,vx:(Math.random()-0.5)*11,vy:Math.random()*-11-4,g:0.3,s:5+Math.random()*6,rot:Math.random()*6.28,vr:(Math.random()-0.5)*0.5,col:cols[i%cols.length],life:0});}
  let t=0;
  (function frame(){
    ctx.clearRect(0,0,c.width,c.height); t++; let alive=false;
    for(const p of P){p.vy+=p.g;p.x+=p.vx;p.y+=p.vy;p.rot+=p.vr;p.life++;if(p.y<c.height+30)alive=true;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.globalAlpha=Math.max(0,1-p.life/95);ctx.fillStyle=p.col;ctx.fillRect(-p.s/2,-p.s/2,p.s,p.s*0.55);ctx.restore();}
    if(t<115&&alive)requestAnimationFrame(frame); else c.remove();
  })();
}
function flashRed(){
  if(quizReduced())return;
  const host=document.getElementById('phone'); if(!host)return;
  const f=document.createElement('div');
  f.style.cssText='position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;z-index:9998;border-radius:42px;background:radial-gradient(circle at 50% 45%,rgba(255,40,80,0) 35%,rgba(255,40,80,0.5) 100%);animation:flashred 0.55s ease forwards;';
  host.appendChild(f);
  setTimeout(()=>f.remove(),600);
}
function shakeScreen(){
  if(quizReduced())return;
  const el=document.getElementById('screen'); if(!el)return;
  el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
  setTimeout(()=>el.classList.remove('shake'),520);
}

function showMannersQuiz(){
  leaveHome();setNav('n-home');
  setScreen(`<div class="pg">
    <button class="bk" onclick="showManners()"><i class="ti ti-arrow-left"></i> Manners & Customs</button>
    <div class="ptitle" style="color:#ff8aa3">Manners <span style="color:#fff">Quiz</span></div>
    <div class="psub">Would you survive in Tokyo?</div>
    <div style="text-align:center;font-size:64px;margin:22px 0 6px">🎌</div>
    <div style="font-size:13px;color:#c0c0d0;line-height:1.7;text-align:center;padding:0 8px 6px">${QUIZ_LEN} random situations you'll face in Tokyo. Pick what you'd do — and learn the etiquette as you play. Every game is shuffled, so play as many times as you like!</div>
    <button class="quiz-next" onclick="quizStart()">Start the quiz →</button>
    <span class="quiz-browse" onclick="showDailyManners()">Prefer a list? Browse all the rules</span>
  </div>`);
}

function quizStart(){
  quizSet=quizShuffle(MANNERS_QUIZ).slice(0,QUIZ_LEN).map(q=>{
    const correctText=q.opts[q.correct];
    const opts=quizShuffle(q.opts);
    return {emoji:q.emoji,q:q.q,exp:q.exp,opts,correct:opts.indexOf(correctText)};
  });
  quizIdx=0;quizScore=0;quizWrong=0;quizAnswered=false;quizSel=-1;quizRender();
}

function quizRender(){
  if(quizIdx>=quizSet.length){quizResult();return;}
  const q=quizSet[quizIdx];
  const pct=Math.round((quizIdx/quizSet.length)*100);
  const opts=q.opts.map((o,i)=>{
    let cls='quiz-opt',mark='';
    if(quizAnswered){
      if(i===q.correct){cls+=' correct';mark='<span class="quiz-opt-mark" style="color:#7cffb3">✓</span>';}
      else if(i===quizSel){cls+=' wrong';mark='<span class="quiz-opt-mark" style="color:#ff8aa3">✗</span>';}
      else cls+=' dim';
    }
    return `<button class="${cls}" onclick="quizAnswer(${i})">${o}${mark}</button>`;
  }).join('');
  const ok=quizSel===q.correct;
  const after=quizAnswered?`<div class="quiz-exp ${ok?'ok':'no'}"><b>${ok?'Correct! ✓':'Not quite ✗'}</b> ${q.exp}</div><button class="quiz-next" onclick="quizNext()">${quizIdx===quizSet.length-1?'See your result →':'Next question →'}</button>`:'';
  setScreen(`<div class="pg">
    <button class="bk" onclick="showManners()"><i class="ti ti-arrow-left"></i> Quit</button>
    <div class="quiz-count">Question ${quizIdx+1} of ${quizSet.length}</div>
    <div class="quiz-prog"><div class="quiz-prog-fill" style="width:${pct}%"></div></div>
    <div class="quiz-tally"><span class="qt-ok">✓ ${quizScore}</span><span class="qt-no">✗ ${quizWrong}</span></div>
    <div class="quiz-emoji">${q.emoji}</div>
    <div class="quiz-q">${q.q}</div>
    ${opts}
    ${after}
  </div>`);
}

function quizAnswer(i){if(quizAnswered)return;quizAnswered=true;quizSel=i;const ok=i===quizSet[quizIdx].correct;if(ok)quizScore++;else quizWrong++;quizRender();if(ok)confettiBurst();else{flashRed();shakeScreen();}}
function quizNext(){quizIdx++;quizAnswered=false;quizSel=-1;quizRender();}

function quizResult(){
  const n=quizSet.length,s=quizScore,pct=s/n;
  let emoji,tier,sub;
  if(pct>=0.9){emoji='🎌';tier='Honorary Tokyoite!';sub="You blend right in — locals would never guess it's your first time.";}
  else if(pct>=0.7){emoji='😎';tier='Savvy traveler';sub="You'll do great in Tokyo — just a couple of details to polish.";}
  else if(pct>=0.5){emoji='🙂';tier='Tourist in training';sub="Not bad! A quick read of the official guide and you're all set.";}
  else {emoji='😅';tier='Brush up before you go!';sub="No worries — check the official guide below, then try again.";}
  setScreen(`<div class="pg">
    <button class="bk" onclick="showManners()"><i class="ti ti-arrow-left"></i> Manners & Customs</button>
    <div class="quiz-result-emoji">${emoji}</div>
    <div class="quiz-result-score">${s} / ${n}</div>
    <div class="quiz-result-tier">${tier}</div>
    <div class="quiz-tally" style="margin-bottom:10px"><span class="qt-ok">✓ ${s} correct</span><span class="qt-no">✗ ${quizWrong} missed</span></div>
    <div class="quiz-result-sub">${sub}</div>
    <button class="quiz-next" onclick="quizStart()">↻ Play again</button>
    <span class="quiz-browse" onclick="showManners()">Back to Manners & Customs</span>
  </div>`);
}

function showMannersDetail(id){
  const m=MANNERS_DATA.find(x=>x.id===id);
  if(!m)return;
  const rgb=m.colorBg;
  const card=(tip,type)=>`<div class="mcard ${type}"><div class="mcard-ico">${micon(tip.i)}</div><div class="mcard-body"><span class="mcard-badge">${type==='do'?'✓ Do':"✗ Don't"}</span><div class="mcard-txt">${tip.t}</div></div></div>`;
  const dos=m.dos.map(t=>card(t,'do')).join('');
  const donts=m.donts.map(t=>card(t,'dont')).join('');
  setScreen(`<div class="pg">
    <button class="bk" onclick="showDailyManners()"><i class="ti ti-arrow-left"></i> All categories</button>
    <div class="manners-hero" style="border:1px solid rgba(${rgb},0.35);background:rgba(${rgb},0.1)">
      <div class="manners-hero-icon">${m.icon}</div>
      <div class="manners-hero-titles">
        <div class="manners-hero-title" style="color:${m.color}">${m.title}</div>
        <div class="manners-hero-sub">Etiquette guide</div>
      </div>
    </div>
    <div class="manners-intro">${m.intro}</div>
    <div class="msec-title" style="color:#7cffb3">✓ DO</div>
    ${dos}
    <div class="msec-title" style="color:#ff8aa3">✗ DON'T</div>
    ${donts}
  </div>`);
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
/* SURVIVAL KIT - placeholder (Turn 2) */
/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function showSurvival(){
  leaveHome();setNav('n-home');
  setScreen(`<div class="pg">
    <button class="bk" onclick="showHome()"><i class="ti ti-arrow-left"></i> Home</button>
    <div class="ptitle" style="color:#00ff8c">Survival <span style="color:#fff">Kit</span></div>
    <div class="psub">Health · Natural Disasters</div>
    <div class="coming" style="padding:50px 20px">
      <i class="ti ti-first-aid-kit" style="font-size:40px;display:block;margin-bottom:14px;color:#00ff8c"></i>
      <p style="font-size:13px;line-height:1.6"><strong style="color:#7cffae">Coming in next update</strong><br>Medical emergencies + Natural disasters guide</p>
    </div>
  </div>`);
}

function showSection(id,icon,title,color,sub){
  leaveHome();setNav('n-home');
  const items={survival:[{n:'Where to change money',d:'Best rates in Tokyo.',m:'Best rates'},{n:'Free WiFi in Tokyo',d:'7-Eleven, FamilyMart, train stations.',m:'How to'},{n:'How to behave',d:"Metro, temples, onsens.",m:'By location'},{n:'Tourist brochures',d:'Official Tokyo guide in 15+ languages.',m:'PDF'}],play:[{n:'Japanese survival phrases',d:`${PHRASES_COUNT} essential phrases across ${CATEGORIES_COUNT} categories — flip cards, hear native voice.`,m:'Tap to learn',action:'showJapanese()'},{n:'Guess the world flag',d:'Fast-paced quiz, all countries.',m:'Play now',url:'https://seldonmev985-cpu.github.io/flagquiz/'},{n:'Guess the Tokyo neighbourhood',d:'Photo challenge with 25 iconic Tokyo districts. 10s timer per question.',m:'Play now',url:'https://seldonmev985-cpu.github.io/citygame/'},{n:'Japan curiosities',d:`${CURIOSITIES.length} stories about Japan — mythology, traditions and modern marvels.`,m:'Read more',action:'showCuriosities()'}],};
  const list=(items[id]||[]).map(it=>{
    let clickable='';
    let iconArr='ti-arrow-up-right';
    let metaIcon='ti-info-circle';
    if(it.url){
      clickable=` onclick="window.open('${it.url}','_blank','noopener')" style="cursor:pointer"`;
      iconArr='ti-external-link';
      metaIcon='ti-player-play';
    }else if(it.action){
      clickable=` onclick="${it.action}" style="cursor:pointer"`;
      iconArr='ti-arrow-up-right';
      metaIcon='ti-player-play';
    }
    return `<div class="ecard"${clickable}><div class="ecard-name" style="color:${color}">${it.n}</div><div class="ecard-desc">${it.d}</div><div class="ecard-meta"><div class="em"><i class="ti ${metaIcon}" style="color:${color}"></i><span style="color:${color}cc">${it.m}</span></div></div><div class="ecarr" style="color:${color}"><i class="ti ${iconArr}"></i></div></div>`;
  }).join('');
  setScreen(`<div class="pg"><button class="bk" onclick="showHome()"><i class="ti ti-arrow-left"></i> Home</button><div class="ptitle" style="color:${color}">${icon} <span style="color:#fff">${title}</span></div><div class="psub">${sub}</div>${list}<div style="text-align:center;padding:30px 0 8px;color:#5a5a6a;font-size:10px;letter-spacing:1px;font-weight:600">MORE COMING SOON</div></div>`);
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
/* JAPANESE SURVIVAL PHRASES */
/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const JP_ICONS={
  volume:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9v6h4l5 5V4L7 9H3z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
  refresh:'<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg>',
  chevLeft:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>',
  chevRight:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>'
};

let jpCurrentCat=null;
let jpCurrentIdx=0;
let jpFlipped=false;
let jpVoice=null;
let jpAudioUnlocked=false;

function jpInitVoice(){
  if(jpVoice)return jpVoice;
  if(!('speechSynthesis' in window))return null;
  const voices=window.speechSynthesis.getVoices();
  jpVoice=voices.find(v=>v.lang.startsWith('ja'))||null;
  return jpVoice;
}

// Unlock speech synthesis — some browsers (esp. iOS Safari) need a user
// gesture with an actual utterance before voice will play.
function jpUnlockAudio(event){
  if(event){event.stopPropagation();}
  if(!('speechSynthesis' in window)){
    const btn=event?event.currentTarget:document.getElementById('jpUnlockBtn');
    if(btn){btn.classList.add('jp-unlock-error');btn.querySelector('.jp-unlock-label').textContent='Voice not supported on this browser';}
    return;
  }
  // Speak a silent/short utterance to prime the engine
  try{
    window.speechSynthesis.cancel();
    const primer=new SpeechSynthesisUtterance(' ');
    primer.volume=0;
    primer.lang='ja-JP';
    const voice=jpInitVoice();
    if(voice)primer.voice=voice;
    window.speechSynthesis.speak(primer);
    jpAudioUnlocked=true;
    const btn=event?event.currentTarget:document.getElementById('jpUnlockBtn');
    if(btn){
      btn.classList.add('jp-unlock-done');
      btn.querySelector('.jp-unlock-label').textContent='Sound activated — tap any 🔊 to listen';
    }
  }catch(e){/* ignore */}
}

function jpSpeak(text,event){
  if(event){event.stopPropagation();}
  if(!('speechSynthesis' in window))return;
  jpAudioUnlocked=true;
  window.speechSynthesis.cancel();
  const utter=new SpeechSynthesisUtterance(text);
  utter.lang='ja-JP';
  utter.rate=0.85;
  utter.pitch=1.0;
  const voice=jpInitVoice();
  if(voice)utter.voice=voice;
  const btn=event?event.currentTarget:null;
  if(btn){
    btn.classList.add('playing');
    utter.onend=()=>btn.classList.remove('playing');
    utter.onerror=()=>btn.classList.remove('playing');
  }
  window.speechSynthesis.speak(utter);
}

// Load voices when available (some browsers load async)
if('speechSynthesis' in window){
  window.speechSynthesis.onvoiceschanged=()=>{jpVoice=null;jpInitVoice();};
}

function showJapanese(){
  leaveHome();setNav('n-home');
  const cards=PHRASES_DATA.categories.map(c=>{
    const rgb=c.colorBg;
    return `<div class="jp-cat-card" onclick="showJapaneseCategory('${c.id}')" style="border-color:rgba(${rgb},0.3);background:rgba(${rgb},0.08)">
      <div class="jp-cat-emoji" style="background:rgba(${rgb},0.18);border:1px solid rgba(${rgb},0.3)">${c.icon}</div>
      <div class="jp-cat-body">
        <div class="jp-cat-title" style="color:${c.color}">${c.title}</div>
        <div class="jp-cat-meta">${c.phrases.length} phrases</div>
      </div>
      <div class="jp-cat-arr" style="color:${c.color}"><i class="ti ti-arrow-up-right"></i></div>
    </div>`;
  }).join('');
  setScreen(`<div class="pg">
    <button class="bk" onclick="showLearnPlay()"><i class="ti ti-arrow-left"></i> Learn &amp; Play</button>
    <div class="ptitle" style="color:#9650ff">日本語 <span style="color:#fff">Phrases</span></div>
    <div class="psub">${CATEGORIES_COUNT} categories · ${PHRASES_COUNT} essential phrases · Native voice</div>
    <button class="jp-unlock-btn ${jpAudioUnlocked?'jp-unlock-done':''}" id="jpUnlockBtn" onclick="jpUnlockAudio(event)">
      <span class="jp-unlock-ico">${JP_ICONS.volume}</span>
      <span class="jp-unlock-label">${jpAudioUnlocked?'Sound activated — tap any 🔊 to listen':'Tap to activate sound 🔊'}</span>
    </button>
    <div class="jp-categories">${cards}</div>
    <div style="text-align:center;padding:24px 0 8px;color:#5a5a6a;font-size:9px;letter-spacing:2px;font-weight:600">TAP A CATEGORY TO START</div>
  </div>`);
}

function showJapaneseCategory(catId){
  jpCurrentCat=PHRASES_DATA.categories.find(c=>c.id===catId);
  if(!jpCurrentCat)return;
  jpCurrentIdx=0;
  jpFlipped=false;
  renderJapaneseFlashcard();
}

function renderJapaneseFlashcard(){
  const c=jpCurrentCat;
  if(!c)return;
  const p=c.phrases[jpCurrentIdx];
  const total=c.phrases.length;
  const pct=Math.round(((jpCurrentIdx+1)/total)*100);
  const rgb=c.colorBg;
  
  const tipHtml=c.tip?`<div class="jp-tip" style="border-color:rgba(${rgb},0.3);background:rgba(${rgb},0.08)">
    <div class="jp-tip-title" style="color:${c.color}">${c.tip.icon} ${c.tip.title}</div>
    <div class="jp-tip-text">${c.tip.text}</div>
  </div>`:'';
  
  setScreen(`<div class="pg">
    <button class="bk" onclick="showJapanese()"><i class="ti ti-arrow-left"></i> All categories</button>
    
    <div class="jp-flash-header" style="border:1px solid rgba(${rgb},0.3);background:rgba(${rgb},0.08)">
      <div class="jp-flash-icon">${c.icon}</div>
      <div class="jp-flash-titles">
        <div class="jp-flash-title" style="color:${c.color}">${c.title}</div>
        <div class="jp-flash-sub">Tap card to flip</div>
      </div>
    </div>
    
    <div class="jp-progress">
      <span>${jpCurrentIdx+1} of ${total}</span>
      <div class="jp-progress-bar"><div class="jp-progress-fill" style="width:${pct}%;background:linear-gradient(90deg,${c.color},rgba(${rgb},0.5))"></div></div>
    </div>
    
    <div class="jp-flashcard ${jpFlipped?'flipped':''}" id="jpFlashcard" onclick="jpFlip()">
      <div class="jp-flash-inner">
        <div class="jp-flash-side jp-flash-front" style="border-color:rgba(${rgb},0.4);background:rgba(${rgb},0.12)">
          <button class="jp-speaker" onclick="jpSpeak(decodeURIComponent('${encodeURIComponent(p.jp).replace(/'/g,'%27')}'),event)" aria-label="Listen">${JP_ICONS.volume}</button>
          <div class="jp-flash-en" style="color:${c.color}">${p.en}</div>
          <div class="jp-flash-jp">${p.jp}</div>
          <div class="jp-flash-ro" style="color:${c.color};opacity:0.85">${p.ro}</div>
          <div class="jp-flash-hint" style="color:${c.color}">${JP_ICONS.refresh} Tap to see translation</div>
        </div>
        <div class="jp-flash-side jp-flash-back" style="border-color:rgba(${rgb},0.4);background:rgba(${rgb},0.18)">
          <button class="jp-speaker" onclick="jpSpeak(decodeURIComponent('${encodeURIComponent(p.jp).replace(/'/g,'%27')}'),event)" aria-label="Listen">${JP_ICONS.volume}</button>
          <div class="jp-flash-en-big" style="color:${c.color}">${p.en}</div>
          <div class="jp-flash-jp" style="font-size:24px;opacity:0.8">${p.jp}</div>
          <div class="jp-flash-ro" style="opacity:0.7">${p.ro}</div>
          <div class="jp-flash-hint" style="color:${c.color}">${JP_ICONS.refresh} Tap to flip back</div>
        </div>
      </div>
    </div>
    
    <div class="jp-nav-row">
      <button class="jp-nav-btn" onclick="jpPrev()" ${jpCurrentIdx===0?'disabled':''}>${JP_ICONS.chevLeft} Prev</button>
      <button class="jp-nav-btn" onclick="jpNext()" ${jpCurrentIdx===total-1?'disabled':''}>Next ${JP_ICONS.chevRight}</button>
    </div>
    
    ${tipHtml}
  </div>`);
}

function jpFlip(){
  jpFlipped=!jpFlipped;
  const card=document.getElementById('jpFlashcard');
  if(card){
    if(jpFlipped)card.classList.add('flipped');
    else card.classList.remove('flipped');
  }
}

function jpNext(){
  if(!jpCurrentCat)return;
  if(jpCurrentIdx<jpCurrentCat.phrases.length-1){
    jpCurrentIdx++;
    jpFlipped=false;
    renderJapaneseFlashcard();
  }
}

function jpPrev(){
  if(!jpCurrentCat)return;
  if(jpCurrentIdx>0){
    jpCurrentIdx--;
    jpFlipped=false;
    renderJapaneseFlashcard();
  }
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
/* UNIVERSAL SEARCH */
/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const SEARCH_CHIPS=[
  {label:'Shinjuku',q:'Shinjuku',icon:'ti-map-pin'},
  {label:'Cheap',q:'cheap',fr:'pas cher',es:'barato',icon:'ti-coin'},
  {label:'Ninja',q:'ninja',icon:'ti-mood-crazy-happy'},
  {label:'Free',q:'free',fr:'gratuit',es:'gratis',icon:'ti-coin-off'},
  {label:'Gaming',q:'gaming',icon:'ti-device-gamepad'},
  {label:'Metro',q:'metro',icon:'ti-train'},
  {label:'Suica',q:'suica',icon:'ti-credit-card'},
  {label:'Onsen',q:'onsen',icon:'ti-bath'},
  {label:'Phrases',q:'phrases',fr:'phrases',es:'frases',icon:'ti-message-language'},
  {label:'Money',q:'money',fr:'argent',es:'dinero',icon:'ti-cash'},
];

// Normalize string for search (lowercase, no accents)
function searchNorm(s){
  if(!s)return '';
  return s.toString().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
}

// Strip HTML tags / entities so article bodies become plain searchable text
function searchStrip(s){
  if(s==null)return '';
  return String(s).replace(/<[^>]*>/g,' ').replace(/&[a-z]+;/gi,' ').replace(/\s+/g,' ').trim();
}

// Keys that carry no useful words (colors, coords, links) — skipped when flattening
const SEARCH_SKIP_KEYS={color:1,colorBg:1,mapsCoord:1,url:1,jrPass:1,icon:1,emoji:1,links:1,hours:1};

// Recursively flatten ANY nested value (arrays, objects, long HTML bodies)
// into a single plain-text blob. This is what makes the search look *inside*
// every section, tip, highlight and article instead of just the titles.
function searchDeep(v,depth){
  depth=depth||0;
  if(v==null||depth>7)return '';
  const t=typeof v;
  if(t==='string')return searchStrip(v);
  if(t==='number'||t==='boolean')return String(v);
  if(Array.isArray(v))return v.map(x=>searchDeep(x,depth+1)).join(' ');
  if(t==='object'){
    const out=[];
    for(const k in v){
      if(SEARCH_SKIP_KEYS[k])continue;
      out.push(searchDeep(v[k],depth+1));
    }
    return out.join(' ');
  }
  return '';
}

// Split a query into words. Keeps kana/kanji runs intact.
function searchTokens(q){
  return searchNorm(q).split(/[^0-9a-z\u3040-\u30ff\u4e00-\u9fff\u00c0-\u024f]+/).filter(Boolean);
}

/* Static app sections, so searching "money", "wifi", "ramen" or "quiz"
   also takes you to the right screen — not only to individual places. */
const SEARCH_PAGES=[
  {name:'Eat at Tokyo',icon:'🍜',desc:'Ramen that never fails, conveyor-belt sushi, katsu, udon and grill — reliable cheap chains.',onclick:'showEatTokyo()',kw:'eat food restaurant ramen ichiran mutekiya iekei tsukemen aburasoba sushi sushiro kura katsu tonkatsu katsuya tempura tenya udon marugame yakitori torikizoku yakiniku grill bbq cheap comer comida'},
  {name:'Last train',icon:'🌙',desc:'Countdown to your last train home, how to find it, and a Plan B if you miss it.',onclick:'showLastTrain()',kw:'last train shuden night midnight late home stranded taxi karaoke manga cafe ultimo tren noche'},
  {name:'Eat & Drink',icon:'🍜',desc:'Izakayas, themed restaurants and the vegan & vegetarian guide.',onclick:'showEat()',kw:'eat drink food restaurant dinner lunch ramen sushi noodles udon soba yakitori sashimi tempura curry gyoza okonomiyaki vegan vegetarian gluten halal breakfast hungry where to eat'},
  {name:'Cheapest izakayas',icon:'🍻',desc:'The cheapest izakayas in Tokyo — beer, sake and small plates.',onclick:'showIzakayaList()',kw:'izakaya bar beer sake cheap drink nomihodai pub alcohol highball chuhai night out yakitori'},
  {name:'Weird & friki restaurants',icon:'👹',desc:'Themed cafes and restaurants — ninja, vampire, retro gaming and more.',onclick:'showFrikiList()',kw:'themed theme cafe weird friki quirky maid ninja robot anime manga otaku gaming arcade cosplay kawaii akihabara'},
  {name:'Free things to do',icon:'🎟️',desc:'Observatories, shows, sumo training and free walking tours.',onclick:'showFreeList()',kw:'free cheap budget gratis nothing views observatory viewpoint tour sumo museum no money'},
  {name:'Get around Tokyo',icon:'🚇',desc:'Metro, JR, Shinkansen, bicycles and luggage storage.',onclick:'showGetAroundList()',kw:'transport transportation get around metro subway train jr yamanote shinkansen bullet suica pasmo ic card ticket pass bus taxi airport narita haneda luggage locker storage send luggage ship suitcase yamato takkyubin hands-free bike bicycle last train'},
  {name:'Tokyo Route',icon:'🧭',desc:'Search train and metro routes across Tokyo — like Google Maps, made for Tokyo.',onclick:"window.open(ROUTE_APP_URL,'_blank','noopener')",kw:'route routes directions how to get there journey planner trip planner navigation maps google maps metro subway train station transfer platform exit last train ruta rutas como llegar trayecto'},
  {name:'Day trips',icon:'🗾',desc:'Kamakura, Fuji, Hakone, Nikko and more — one day away from Tokyo.',onclick:'showTripsList()',kw:'day trip trips escape excursion outside kamakura fuji hakone nikko kawagoe takao onsen hot spring mountain hiking beach'},
  {name:'Official travel guide',icon:'📘',desc:'Tokyo’s official guidebook — 5 languages, maps and discount spots.',onclick:'showGuides()',kw:'guide guidebook travel guide tourist tourism official pdf brochure booklet book map maps discount coupon download tcvb go tokyo guia turistica guida turistica guide touristique reisefuhrer'},
  {name:'Explore Tokyo',icon:'🧭',desc:'Neighbourhoods, arts, gardens, kabuki and events.',onclick:'showExplore()',kw:'explore sightseeing attractions neighbourhood neighborhood district area what to do see visit'},
  {name:'Arts & Culture',icon:'🎨',desc:'Museums, galleries and traditional arts.',onclick:'showArtsCulture()',kw:'art arts culture museum gallery exhibition traditional craft'},
  {name:'Tokyo Gardens',icon:'🌿',desc:'Parks, gardens and green escapes inside the city.',onclick:'showGardens()',kw:'garden gardens park nature green sakura cherry blossom hanami picnic walk autumn leaves'},
  {name:'Kabuki Theatre',icon:'🎭',desc:'Traditional Japanese theatre — where and how to watch it.',onclick:'showKabuki()',kw:'kabuki theatre theater show performance noh bunraku traditional ginza'},
  {name:'Tokyo Events',icon:'🎆',desc:'Festivals, seasonal celebrations and the official events calendar.',onclick:"nav('events')",kw:'events event festival matsuri calendar seasonal fireworks hanabi what is on agenda'},
  {name:'Cash & Money',icon:'💴',desc:'Where to change money, ATMs, cards and a currency converter.',onclick:'showMoney()',kw:'money cash yen atm exchange change currency converter card credit debit tax free tipping budget price cost how much'},
  {name:'Manners & Etiquette',icon:'🙇',desc:'How to behave on trains, at temples, in onsens and restaurants.',onclick:'showManners()',kw:'manners etiquette behave behaviour rules polite politeness custom culture bow shoes tattoo chopsticks tipping rude'},
  {name:'Manners quiz',icon:'❓',desc:'Test what you know about Japanese etiquette.',onclick:'showMannersQuiz()',kw:'quiz test game manners etiquette play trivia questions'},
  {name:'Japanese phrases',icon:'🗣️',desc:'Essential phrases with native audio — flip cards by category.',onclick:'showJapanese()',kw:'japanese phrases phrase language speak talk words translate translation say hello thank you sorry nihongo vocabulary audio pronunciation romaji'},
  {name:'Learn & Play',icon:'🎮',desc:'Phrases, quizzes, games and Japan curiosities.',onclick:'showLearnPlay()',kw:'learn play games quiz fun curiosities stories entertainment'},
  {name:'Quiz & Games',icon:'🕹️',desc:'Stamp Rally, flag quiz, Tokyo neighbourhood photo challenge and more.',onclick:'showQuizGames()',kw:'quiz game games play flag neighbourhood challenge trivia stamp stamps stamp rally sellos collect'},
  {name:'Japan curiosities',icon:'📖',desc:'Stories about Japanese mythology, traditions and modern marvels.',onclick:'showCuriosities()',kw:'curiosity curiosities story stories culture mythology tradition innovation article read blog'},
  {name:'AI Assistant',icon:'🤖',desc:'Ask anything about Tokyo and get an instant answer.',onclick:'showAssistant()',kw:'ai assistant chat ask question help bot chatgpt'},
  {name:'Survival Kit',icon:'🧰',desc:'Health, emergencies and natural disasters.',onclick:'showSurvival()',kw:'survival emergency emergencies health hospital doctor pharmacy medicine earthquake typhoon disaster police safety wifi internet sim esim data'},
  {name:'My Tokyo',icon:'⭐',desc:'Your saved places, settings and app language.',onclick:'showMe()',kw:'me my profile saved favourites favorites bookmarks settings language dark theme'},
];

// Search words in other languages, per result type and per app section.
// Only the current language's words are added to the index.
const SEARCH_KW_ES={
  izakaya:'bar cerveza barato barata beber copas comer comida noche',
  friki:'tematico raro rara restaurante cafeteria friki videojuegos',
  free:'gratis gratuito gratuita barato planes que hacer mirador',
  getaround:'transporte tren metro billete pase tarjeta moverse',
  trip:'excursion escapada viaje fuera de tokio dia',
  manners:'modales etiqueta normas educacion costumbres',
  curiosity:'curiosidad curiosidades historia articulo cultura leer',
  phrase:'frase frases japones idioma decir hablar palabra',
  page:''
};
// Spanish words for each app section, keyed by the section's onclick
const SEARCH_PAGE_KW_ES={
  'showEat()':'comer beber comida restaurante cena vegano vegetariano',
  'showIzakayaList()':'izakaya bar cerveza barato copas',
  'showFrikiList()':'tematico raro friki cafeteria restaurante',
  'showFreeList()':'gratis gratuito barato planes que hacer',
  'showGetAroundList()':'transporte moverse tren metro billete tarjeta bici equipaje consigna enviar maleta envio yamato',
  'showTripsList()':'excursion escapada viaje montana onsen',
  'showGuides()':'guia oficial folleto mapa descuento',
  'showExplore()':'explorar barrios que ver visitar',
  'showArtsCulture()':'arte cultura museo galeria',
  'showGardens()':'jardines parque naturaleza cerezos',
  'showKabuki()':'teatro kabuki espectaculo',
  "nav('events')":'eventos fiestas festival calendario',
  'showMoney()':'dinero efectivo cambio cajero divisa tarjeta propina',
  'showManners()':'modales etiqueta normas educacion costumbres',
  'showMannersQuiz()':'quiz test juego modales preguntas',
  'showJapanese()':'frases japones idioma hablar decir palabras',
  'showLearnPlay()':'aprender jugar juegos',
  'showQuizGames()':'quiz juegos banderas barrios',
  'showCuriosities()':'curiosidades historias mitologia tradicion',
  'showAssistant()':'asistente ia preguntar ayuda',
  'showSurvival()':'supervivencia emergencia salud hospital terremoto',
  'showMe()':'mi perfil guardados favoritos ajustes idioma'
};
const SEARCH_KW_FR={
  izakaya:'bar biere pas cher boire verre manger soiree',
  friki:'theme insolite bizarre restaurant cafe geek jeux video',
  free:'gratuit gratuite pas cher que faire activite point de vue',
  getaround:'transport train metro billet forfait carte se deplacer',
  trip:'excursion escapade voyage hors de tokyo journee',
  manners:'savoir vivre politesse regles etiquette coutumes',
  curiosity:'curiosite histoire article culture lire',
  phrase:'phrase phrases japonais langue dire parler mot',
  page:''
};
const SEARCH_PAGE_KW_FR={
  'showEat()':'manger boire cuisine restaurant diner vegan vegetarien',
  'showIzakayaList()':'izakaya bar biere pas cher verre',
  'showFrikiList()':'theme insolite geek cafe restaurant',
  'showFreeList()':'gratuit pas cher que faire activites',
  'showGetAroundList()':'transport se deplacer train metro billet carte velo bagages consigne envoyer valise envoi yamato',
  'showTripsList()':'excursion escapade voyage montagne onsen',
  'showGuides()':'guide officiel brochure carte reduction',
  'showExplore()':'explorer quartiers que voir visiter',
  'showArtsCulture()':'art culture musee galerie',
  'showGardens()':'jardins parc nature cerisiers',
  'showKabuki()':'theatre kabuki spectacle',
  "nav('events')":'evenements fetes festival calendrier',
  'showMoney()':'argent especes change distributeur devise carte pourboire',
  'showManners()':'savoir vivre politesse regles coutumes',
  'showMannersQuiz()':'quiz test jeu savoir vivre questions',
  'showJapanese()':'phrases japonais langue parler dire mots',
  'showLearnPlay()':'apprendre jouer jeux',
  'showQuizGames()':'quiz jeux drapeaux quartiers',
  'showCuriosities()':'curiosites histoires mythologie tradition',
  'showAssistant()':'assistant ia question aide',
  'showSurvival()':'survie urgence sante hopital seisme',
  'showMe()':'mon profil enregistres favoris reglages langue'
};
const SEARCH_KW_LANG={es:[SEARCH_KW_ES,SEARCH_PAGE_KW_ES],fr:[SEARCH_KW_FR,SEARCH_PAGE_KW_FR]};

// Build a unified search index from all data sources
function buildSearchIndex(){
  const idx=[];
  // Precompute the normalized strings ONCE at build time so typing stays instant
  const lang=(typeof I18N_CONTENT!=='undefined'&&I18N_CONTENT[TP_LANG])||null;
  const tx=v=>{if(!lang||v==null)return v;const h=tpLabel(String(v),lang);return h===null?v:h;};
  const kw=SEARCH_KW_LANG[TP_LANG]||[{},{}];
  const add=o=>{
    if(lang){
      // Show results in the current language, but keep the English words in
      // the index too, so "free" and "gratis" both find the same places.
      const en=[o.name,searchStrip(o.desc),(o.meta||[]).join(' ')].join(' ');
      o.name=tx(o.name);
      o.desc=tx(searchStrip(o.desc));
      o.meta=(o.meta||[]).map(tx);
      o.cat=tx(o.cat);
      o.searchText=[o.searchText,o.name,o.desc,(o.meta||[]).join(' '),en,(kw[0][o.type]||''),(o.type==='page'&&kw[1][o.onclick])||''].join(' ');
    }
    o.desc=searchStrip(o.desc);
    o._name=searchNorm(o.name);
    o._kanji=searchNorm(o.kanji);
    o._area=searchNorm(o.area);
    o._text=searchNorm([o.name,o.kanji,o.area,o.cat,o.searchText].join(' '));
    idx.push(o);
  };
  // Izakayas
  BARS.forEach(b=>{
    add({
      id:b.id,
      type:'izakaya',
      name:b.name,
      kanji:b.kanji,
      area:b.area,
      cat:'IZAKAYA',
      icon:'🍻',
      desc:b.desc,
      meta:[b.price,b.area],
      onclick:`showIzDetail('${b.id}')`,
      searchText:[searchDeep(b),'izakaya bar beer sake cheap drink eat food'].join(' ')
    });
  });
  // Frikis
  FRIKIS.forEach(f=>{
    add({
      id:f.id,
      type:'friki',
      name:f.name,
      kanji:f.kanji,
      area:f.area,
      cat:'FRIKI',
      icon:'👹',
      desc:f.short||f.desc,
      meta:[f.tag,f.area],
      onclick:`showFrikiDetail('${f.id}')`,
      searchText:[searchDeep(f),'weird themed theme restaurant cafe friki quirky eat food'].join(' ')
    });
  });
  // Free things
  FREE.forEach(f=>{
    add({
      id:f.id,
      type:'free',
      name:f.name,
      kanji:f.kanji,
      area:f.area,
      cat:'FREE',
      icon:'🎟️',
      desc:f.short||f.desc,
      meta:[f.tag,f.area],
      onclick:`showFreeDetail('${f.id}')`,
      searchText:[searchDeep(f),'free cheap budget attraction things to do'].join(' ')
    });
  });
  // Get around
  GETAROUND.forEach(g=>{
    add({
      id:g.id,
      type:'getaround',
      name:g.name,
      kanji:g.kanji,
      area:'',
      cat:'TRANSPORT',
      icon:g.icon||'🚇',
      desc:g.short,
      meta:[g.category||'Transport'],
      onclick:`showGetAroundDetail('${g.id}')`,
      searchText:[searchDeep(g),'transport train metro subway jr ticket pass card'].join(' ')
    });
  });
  // Trips
  if(typeof TRIPS!=='undefined'){
    TRIPS.forEach(t=>{
      add({
        id:t.id,
        type:'trip',
        name:t.name,
        kanji:t.kanji,
        area:t.tag,
        cat:'DAY TRIP',
        icon:'🗾',
        desc:t.short,
        meta:[t.time,t.price,t.tag],
        onclick:`showTripDetail('${t.id}')`,
        searchText:[searchDeep(t),'trip day escape excursion outside tokyo'].join(' ')
      });
    });
  }
  // Manners
  if(typeof MANNERS_DATA!=='undefined'){
    MANNERS_DATA.forEach(m=>{
      add({
        id:m.id,
        type:'manners',
        name:m.title,
        kanji:'',
        area:'',
        cat:'MANNERS',
        icon:m.icon,
        desc:m.intro,
        meta:['Etiquette'],
        onclick:`showMannersDetail('${m.id}')`,
        searchText:[searchDeep(m),'manners etiquette behave rules polite culture japanese custom'].join(' ')
      });
    });
  }
  // Curiosities (full article text is indexed, not just the intro)
  if(typeof CURIOSITIES!=='undefined'){
    CURIOSITIES.forEach(c=>{
      add({
        id:c.id,
        type:'curiosity',
        name:c.title,
        kanji:'',
        area:c.category,
        cat:(c.category||'STORY').toUpperCase(),
        icon:c.emoji,
        desc:c.intro,
        meta:[c.category,'Story'],
        onclick:`showCuriosityDetail('${c.id}')`,
        searchText:[searchDeep(c),'curiosity story article japan culture read'].join(' ')
      });
    });
  }
  // Japanese phrases — every single phrase is searchable (EN / kana / romaji)
  if(typeof PHRASES_DATA!=='undefined'&&PHRASES_DATA.categories){
    PHRASES_DATA.categories.forEach(c=>{
      (c.phrases||[]).forEach((p,i)=>{
        add({
          id:c.id+'-'+i,
          type:'phrase',
          name:p.en,
          kanji:p.jp,
          area:'',
          cat:'PHRASE',
          icon:c.icon||'🗣️',
          desc:p.ro,
          meta:[c.title,'Japanese'],
          onclick:`showJapaneseCategory('${c.id}')`,
          searchText:[p.en,p.jp,p.ro,c.title,'phrase phrases japanese language say speak translate word'].join(' ')
        });
      });
      add({
        id:'cat-'+c.id,
        type:'phrase',
        name:c.title,
        kanji:'',
        area:'',
        cat:'PHRASES',
        icon:c.icon||'🗣️',
        desc:(c.phrases||[]).length+' phrases with native audio',
        meta:['Japanese',(c.phrases||[]).length+' phrases'],
        onclick:`showJapaneseCategory('${c.id}')`,
        searchText:[searchDeep(c),'phrases japanese language category speak'].join(' ')
      });
    });
  }
  // App sections
  SEARCH_PAGES.forEach((p,i)=>{
    add({
      id:'page-'+i,
      type:'page',
      name:p.name,
      kanji:'',
      area:'',
      cat:'SECTION',
      icon:p.icon,
      desc:p.desc,
      meta:['Open section'],
      onclick:p.onclick,
      searchText:[p.name,p.desc,p.kw].join(' ')
    });
  });
  return idx;
}

let SEARCH_INDEX=null;

function runSearch(q){
  if(!SEARCH_INDEX)SEARCH_INDEX=buildSearchIndex();
  const toks=searchTokens(q);
  if(!toks.length)return [];
  const results=[];
  for(const item of SEARCH_INDEX){
    let score=0,matchesAll=true;
    for(const t of toks){
      let s=0;
      if(item._name===t)s+=120;
      else if(item._name.startsWith(t))s+=60;
      else if(item._name.includes(t))s+=40;
      if(item._kanji&&item._kanji.includes(t))s+=30;
      if(item._area&&item._area.includes(t))s+=20;
      if(item._text.includes(t))s+=10;
      // Every word of the query must appear somewhere, or it's not a match
      if(s===0){matchesAll=false;break;}
      score+=s;
    }
    if(matchesAll&&score>0)results.push({item,score});
  }
  results.sort((a,b)=>b.score-a.score||a.item.name.length-b.item.name.length);
  return results.slice(0,80).map(r=>r.item);
}

// Highlight every query word inside a piece of text
function highlightMatch(text,q){
  if(!text||!q)return text||'';
  const toks=searchTokens(q);
  if(!toks.length)return text;
  // Normalize char-by-char while mapping each normalized position back to the
  // original string's UTF-16 offset. This keeps the highlight aligned even when
  // normalization (NFD + diacritic stripping) changes string length.
  let norm='';
  const map=[];      // map[posInNorm] = offset in original `text`
  let off=0;
  for(const ch of text){          // iterate by code point (handles surrogate pairs)
    const nc=searchNorm(ch);
    for(let k=0;k<nc.length;k++)map.push(off);
    norm+=nc;
    off+=ch.length;
  }
  map.push(off);     // sentinel = end offset (== text.length)
  const ranges=[];
  for(const t of toks){
    let from=0,i;
    while((i=norm.indexOf(t,from))>=0&&ranges.length<60){
      ranges.push([map[i],map[i+t.length]]);
      from=i+t.length;
    }
  }
  if(!ranges.length)return text;
  ranges.sort((a,b)=>a[0]-b[0]);
  const merged=[];
  for(const r of ranges){
    const last=merged[merged.length-1];
    if(last&&r[0]<=last[1])last[1]=Math.max(last[1],r[1]);
    else merged.push([r[0],r[1]]);
  }
  let out='',prev=0;
  for(const m of merged){
    out+=text.substring(prev,m[0])+'<mark>'+text.substring(m[0],m[1])+'</mark>';
    prev=m[1];
  }
  return out+text.substring(prev);
}

// Truncate desc to a relevant snippet around the first match
function getSnippet(desc,q,maxLen=120){
  if(!desc)return '';
  const toks=searchTokens(q);
  if(!toks.length)return desc.length>maxLen?desc.substring(0,maxLen)+'…':desc;
  const dn=searchNorm(desc);
  let i=-1,tlen=0;
  for(const t of toks){
    const at=dn.indexOf(t);
    if(at>=0&&(i<0||at<i)){i=at;tlen=t.length;}
  }
  if(i<0)return highlightMatch(desc.length>maxLen?desc.substring(0,maxLen)+'…':desc,q);
  // Center snippet around match
  const start=Math.max(0,i-30);
  const end=Math.min(desc.length,i+tlen+60);
  let snippet=desc.substring(start,end);
  if(start>0)snippet='…'+snippet;
  if(end<desc.length)snippet=snippet+'…';
  return highlightMatch(snippet,q);
}

function renderSearchResults(q){
  const resultsEl=document.getElementById('searchResults');
  if(!resultsEl)return;
  if(!q||q.length<1){
    resultsEl.innerHTML=`<div class="search-empty">
      <i class="ti ti-search search-empty-icon"></i>
      <div class="search-empty-title">${t('search.emptyT')}</div>
      <div class="search-empty-sub">${t('search.emptyS')}</div>
    </div>`;
    return;
  }
  const results=runSearch(q);
  if(results.length===0){
    resultsEl.innerHTML=`<div class="search-noresults">
      <i class="ti ti-zoom-question"></i>
      <p>${t('search.none')} <strong>"${escapeHtml(q)}"</strong><br>${t('search.try')}</p>
    </div>`;
    return;
  }
  const typeClass={izakaya:'r-iz',friki:'r-fr',free:'r-free',getaround:'r-ga',trip:'r-trip',manners:'r-manners',curiosity:'r-cur'};
  const cards=results.map(r=>{
    const cls=typeClass[r.type]||'';
    const nameH=highlightMatch(r.name,q);
    const kanjiH=r.kanji?` <span class="sr-kanji">${highlightMatch(r.kanji,q)}</span>`:'';
    const snippet=getSnippet(r.desc,q);
    const meta=r.meta.filter(Boolean).map(m=>`<span>${highlightMatch(m,q)}</span>`).join(' · ');
    return `<div class="search-result ${cls}" onclick="${r.onclick}">
      <div class="search-result-icon">${r.icon}</div>
      <div class="search-result-body">
        <div class="search-result-top">
          <div class="search-result-name">${nameH}${kanjiH}</div>
          <div class="search-result-cat">${r.cat}</div>
        </div>
        <div class="search-result-snippet">${snippet}</div>
        ${meta?`<div class="search-result-meta">${meta}</div>`:''}
      </div>
    </div>`;
  }).join('');
  resultsEl.innerHTML=`<div class="search-count">${t('search.results')} <span class="search-count-num">${results.length}</span></div>${cards}`;
  translateUI(resultsEl);
}

function onSearchInput(e){
  const q=e.target.value;
  const clear=document.getElementById('searchClear');
  if(clear)clear.style.display=q?'block':'none';
  renderSearchResults(q);
}

function clearSearch(){
  const input=document.getElementById('searchInput');
  if(input){input.value='';input.focus();}
  document.getElementById('searchClear').style.display='none';
  renderSearchResults('');
}

function searchChipClick(q){
  const input=document.getElementById('searchInput');
  if(input){
    input.value=q;
    input.focus();
    document.getElementById('searchClear').style.display='block';
    renderSearchResults(q);
  }
}

function showSearch(){
  leaveHome();
  if(!SEARCH_INDEX)SEARCH_INDEX=buildSearchIndex();
  const chips=SEARCH_CHIPS.map(c=>`<button class="search-chip" onclick="searchChipClick('${c[TP_LANG]||c.q}')"><i class="ti ${c.icon}"></i>${c.label}</button>`).join('');
  setScreen(`<div class="pg">
    <div class="ptitle" style="color:#00d2ff">Search</div>
    <div class="psub">Inside Tokyo Pulse · ${SEARCH_INDEX?SEARCH_INDEX.length:PLACES_COUNT} entries — places, transport, phrases, manners &amp; stories</div>
    <div class="search-input-wrap">
      <i class="ti ti-search"></i>
      <input id="searchInput" class="search-input" type="text" placeholder="${t('search.ph')}" autocomplete="off" oninput="onSearchInput(event)">
      <i class="ti ti-x" id="searchClear" style="display:none" onclick="clearSearch()"></i>
    </div>
    <div class="search-chips">${chips}</div>
    <div id="searchResults"></div>
  </div>`);
  renderSearchResults('');
  // Auto-focus the input
  setTimeout(()=>{const i=document.getElementById('searchInput');if(i)i.focus();},100);
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
/* JAPAN CURIOSITIES */
/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
/* LEARN & PLAY HUB */
/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function showLearnPlay(){
  leaveHome();setNav('n-home');
  setScreen(`<div class="pg">
    <button class="bk" onclick="showHome()"><i class="ti ti-arrow-left"></i> Home</button>
    <div class="ptitle" style="color:#9650ff">Learn <span style="color:#fff">&amp; Play</span></div>
    <div class="psub">Quiz · Stories · Language</div>
    
    <div class="lp-grid">
      <div class="lp-card lp-quiz" onclick="showQuizGames()">
        <div class="lp-ico">${ICON_QUIZ}</div>
        <div class="lp-title">Quiz &amp; Games</div>
        <div class="lp-sub">5 games · Flags · Districts · Voice</div>
        <div class="lp-arr"><i class="ti ti-arrow-up-right"></i></div>
      </div>
      <div class="lp-card lp-stories" onclick="showCuriosities()">
        <div class="lp-ico">${ICON_STORIES}</div>
        <div class="lp-title">Culture &amp; Stories</div>
        <div class="lp-sub">${CURIOSITIES.length} articles · Myths · Traditions · Innovation</div>
        <div class="lp-arr"><i class="ti ti-arrow-up-right"></i></div>
      </div>
      <div class="lp-card lp-language" onclick="showJapanese()">
        <div class="lp-ico">${ICON_LANGUAGE}</div>
        <div class="lp-title">Language Survival</div>
        <div class="lp-sub">${PHRASES_COUNT} phrases · ${CATEGORIES_COUNT} categories · Native voice</div>
        <div class="lp-arr"><i class="ti ti-arrow-up-right"></i></div>
      </div>
    </div>
  </div>`);
}

function showQuizGames(){
  leaveHome();setNav('n-home');
  const games=[
    {n:'Backpacker Tokyo Run',d:'Cross Tokyo district by district in this arcade dash — turn your phone sideways and go!',m:'Play now',url:'https://backpackertokyo.pages.dev/',emoji:'🎒'},
    {n:'Stamp Rally',dKey:'g.stamp.d',m:'Play now',url:STAMP_APP_URL,emoji:'🏮'},
    {n:'Guess the world flag',d:'Fast-paced quiz, all countries. How many can you recognize?',m:'Play now',url:'https://seldonmev985-cpu.github.io/flagquiz/',emoji:'🚩'},
    {n:'Guess the Tokyo neighbourhood',d:'Photo challenge with 25 iconic Tokyo districts. 10s timer per question.',m:'Play now',url:'https://seldonmev985-cpu.github.io/citygame/',emoji:'🗼'},
    {n:'Voice Game',d:'Use your voice to play — a new interactive challenge.',m:'Play now',url:'https://voicegame.pages.dev/',emoji:'🎙️'}
  ];
  const cards=games.map(g=>`<div class="ecard" onclick="window.open('${g.url}','_blank','noopener')" style="cursor:pointer;border-color:rgba(0,255,140,0.3);background:rgba(0,255,140,0.06)">
    <div class="ecard-name" style="color:#7cffae">${g.emoji} ${g.n}</div>
    <div class="ecard-desc">${g.dKey?t(g.dKey):g.d}</div>
    <div class="ecard-meta"><div class="em" style="color:#7cffae"><i class="ti ti-player-play" style="color:#00ff8c"></i><span>${g.m}</span></div><div class="em"><i class="ti ti-external-link" style="color:#00ff8c"></i>External</div></div>
    <div class="ecarr" style="color:#00ff8c"><i class="ti ti-external-link"></i></div>
  </div>`).join('');
  setScreen(`<div class="pg">
    <button class="bk" onclick="showLearnPlay()"><i class="ti ti-arrow-left"></i> Learn &amp; Play</button>
    <div class="ptitle" style="color:#00ff8c">Quiz <span style="color:#fff">&amp; Games</span></div>
    <div class="psub">Test your Tokyo knowledge</div>
    ${cards}
    <div style="text-align:center;padding:24px 0 6px;color:#5a5a6a;font-size:9px;letter-spacing:2px;font-weight:600">MORE GAMES COMING SOON</div>
  </div>`);
}

let curFilter='All';
const CUR_TAGS=['All','Culture','Mythology','Tradition','Innovation'];

function showCuriosities(){
  leaveHome();setNav('n-home');
  renderCuriositiesList();
}

function setCurFilter(t){curFilter=t;renderCuriositiesList();}

function renderCuriositiesList(){
  let filtered=CURIOSITIES;
  if(curFilter!=='All')filtered=CURIOSITIES.filter(c=>c.category===curFilter);
  const tabs=CUR_TAGS.map(t=>`<button class="atab cy ${t===curFilter?'on':''}" onclick="setCurFilter('${t}')">${t}</button>`).join('');
  const cards=filtered.map(c=>{
    const rgb=c.colorBg;
    return `<div class="cur-card" onclick="showCuriosityDetail('${c.id}')" style="border-color:rgba(${rgb},0.3);background:rgba(${rgb},0.07)">
      <div class="cur-emoji" style="background:rgba(${rgb},0.18);border:1px solid rgba(${rgb},0.3)">${c.emoji}</div>
      <div class="cur-body">
        <div class="cur-top">
          <div class="cur-title" style="color:${c.color}">${c.title}</div>
          <span class="cur-pill" style="border-color:rgba(${rgb},0.45);background:rgba(${rgb},0.18);color:${c.color}">${c.category}</span>
        </div>
        <div class="cur-sub">${c.subtitle}</div>
      </div>
      <div class="cur-arr" style="color:${c.color}"><i class="ti ti-arrow-up-right"></i></div>
    </div>`;
  }).join('');
  setScreen(`<div class="pg">
    <button class="bk" onclick="showLearnPlay()"><i class="ti ti-arrow-left"></i> Learn &amp; Play</button>
    <div class="ptitle" style="color:#9650ff">Japan <span style="color:#fff">Curiosities</span></div>
    <div class="psub">${CURIOSITIES.length} stories · Culture · Mythology · Innovation</div>
    <div class="atabs">${tabs}</div>
    <div class="cur-list">${cards}</div>
    <div style="text-align:center;padding:8px 0 6px;color:#5a5a6a;font-size:9px;letter-spacing:2px;font-weight:600">TAP A STORY TO DIVE IN</div>
  </div>`);
}

function showCuriosityDetail(id){
  const c=CURIOSITIES.find(x=>x.id===id);
  if(!c)return;
  const rgb=c.colorBg;
  setScreen(`<div class="pg cur-detail">
    <button class="bk" onclick="showCuriosities()"><i class="ti ti-arrow-left"></i> All curiosities</button>
    
    <div class="cur-hero" style="border-color:rgba(${rgb},0.35);background:rgba(${rgb},0.1)">
      <span class="cur-hero-emoji">${c.emoji}</span>
      <div class="cur-hero-title" style="color:${c.color}">${c.title}</div>
      <div class="cur-hero-subtitle">${c.subtitle}</div>
      <span class="cur-hero-pill" style="border-color:rgba(${rgb},0.55);background:rgba(${rgb},0.25);color:${c.color}">${c.category}</span>
    </div>
    
    <div class="cur-intro" style="border-color:rgba(${rgb},0.25);background:rgba(${rgb},0.06);color:${c.color}">${c.intro}</div>
    
    <div class="cur-article">${c.bodyHtml}</div>
    
    <div class="cur-footer">
      <span class="cur-footer-icon">🎌</span>
      <div class="cur-footer-text">Hope you enjoyed this story.<br>More curiosities coming soon!</div>
    </div>
  </div>`);
  // Scroll to top when entering detail
  setTimeout(()=>window.scrollTo({top:0,behavior:'instant'}),50);
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
/* FAVORITES SYSTEM (localStorage) */
/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const FAV_KEY='tp_favs_v1';
const FAV_HEART_OUTLINE='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>';
const FAV_HEART_FILLED='<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>';
const FAV_TRASH='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-2 14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>';

let _favCache=null;
function favLoad(){
  if(_favCache)return _favCache;
  try{
    const raw=localStorage.getItem(FAV_KEY);
    const v=raw?JSON.parse(raw):{};
    _favCache={};
    if(v&&typeof v==='object'&&!Array.isArray(v)){
      for(const t in v){const m=v[t];if(m&&typeof m==='object'&&!Array.isArray(m))_favCache[t]=m;}
    }
  }catch(e){_favCache={};}
  return _favCache;
}

function favSave(data){
  _favCache=data||{};
  try{localStorage.setItem(FAV_KEY,JSON.stringify(_favCache));}catch(e){}
}

// Keep the in-memory cache in sync if another tab/window changes favorites.
window.addEventListener('storage',function(e){if(e.key===FAV_KEY)_favCache=null;});

function favIsSaved(type,id){
  const all=favLoad();
  return all[type]&&all[type][id]===true;
}

function favToggle(type,id,event){
  if(event){event.stopPropagation();event.preventDefault();}
  const all=favLoad();
  if(!all[type])all[type]={};
  const wasSaved=all[type][id]===true;
  if(wasSaved){
    delete all[type][id];
  }else{
    all[type][id]=true;
  }
  favSave(all);
  // Visual feedback on the button
  if(event&&event.currentTarget){
    const btn=event.currentTarget;
    if(!wasSaved){
      btn.classList.add('saved');
      btn.innerHTML=FAV_HEART_FILLED;
      btn.classList.add('popping');
      setTimeout(()=>btn.classList.remove('popping'),460);
      // pulse effect
      const pulse=document.createElement('div');
      pulse.className='fav-pulse go';
      btn.parentElement.appendChild(pulse);
      setTimeout(()=>pulse.remove(),720);
    }else{
      btn.classList.remove('saved');
      btn.innerHTML=FAV_HEART_OUTLINE;
    }
  }
  return !wasSaved;
}

function favCount(type){
  const all=favLoad();
  if(!all[type])return 0;
  return Object.keys(all[type]).length;
}

function favCountTotal(){
  const all=favLoad();
  let n=0;
  for(const t in all)n+=Object.keys(all[t]).length;
  return n;
}

function favList(type){
  const all=favLoad();
  if(!all[type])return [];
  return Object.keys(all[type]);
}

function favClearAll(){
  if(!confirm('Clear all your saved places? This cannot be undone.'))return;
  favSave({});
  showMe();
}

function favBtnHtml(type,id){
  const saved=favIsSaved(type,id);
  const cls=saved?'fav-btn saved':'fav-btn';
  const icon=saved?FAV_HEART_FILLED:FAV_HEART_OUTLINE;
  return `<button class="${cls}" onclick="favToggle('${type}','${id}',event)" aria-label="Save">${icon}</button>`;
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
/* ME / SAVED PAGE */
/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function showMe(){
  leaveHome();setNav('n-me');
  const izCount=favCount('iz');
  const frCount=favCount('fr');
  const freeCount=favCount('free');
  const tripCount=favCount('trip');
  const total=izCount+frCount+freeCount+tripCount;
  
  let html=`<div class="pg">
    <div class="ptitle" style="color:#9650ff">My <span style="color:#fff">Tokyo</span></div>
    <div class="psub">${total===0?'No places saved yet':total+' saved place'+(total===1?'':'s')}</div>
    
    <div class="me-stats">
      <div class="me-stat" style="border-color:rgba(150,80,255,0.3);background:rgba(150,80,255,0.07)" onclick="${izCount>0?'showSavedSection(\'iz\')':''}">
        <div class="me-stat-num" style="color:#c89fff">${izCount}</div>
        <div class="me-stat-lbl" style="color:#c89fff">Izakayas</div>
      </div>
      <div class="me-stat" style="border-color:rgba(255,51,102,0.3);background:rgba(255,51,102,0.07)" onclick="${frCount>0?'showSavedSection(\'fr\')':''}">
        <div class="me-stat-num" style="color:#ff8aa3">${frCount}</div>
        <div class="me-stat-lbl" style="color:#ff8aa3">Frikis</div>
      </div>
      <div class="me-stat" style="border-color:rgba(0,210,255,0.3);background:rgba(0,210,255,0.07)" onclick="${freeCount>0?'showSavedSection(\'free\')':''}">
        <div class="me-stat-num" style="color:#7ce0ff">${freeCount}</div>
        <div class="me-stat-lbl" style="color:#7ce0ff">Free</div>
      </div>
      <div class="me-stat" style="border-color:rgba(255,170,0,0.3);background:rgba(255,170,0,0.07)" onclick="${tripCount>0?'showSavedSection(\'trip\')':''}">
        <div class="me-stat-num" style="color:#ffc966">${tripCount}</div>
        <div class="me-stat-lbl" style="color:#ffc966">Trips</div>
      </div>
    </div>`;
  
  if(total===0){
    html+=`<div class="me-empty">
      <div class="me-empty-icon">💔</div>
      <div class="me-empty-title">No favorites yet</div>
      <div class="me-empty-sub">Tap the <b>♥</b> on any place to save it here.<br>Your saved places stay on this device.</div>
    </div>`;
  }else{
    // Render each section that has favorites
    if(izCount>0)html+=renderSavedSection('iz','🍻 Izakayas','#c89fff',izCount);
    if(frCount>0)html+=renderSavedSection('fr','👹 Friki Spots','#ff8aa3',frCount);
    if(freeCount>0)html+=renderSavedSection('free','🎟️ Free Things','#7ce0ff',freeCount);
    if(tripCount>0)html+=renderSavedSection('trip','🗾 Day Trips','#ffc966',tripCount);
    
    html+=`<button class="me-clear-btn" onclick="favClearAll()">🗑️ Clear all saved places</button>`;
  }
  
  html+=`<div style="margin-top:24px;padding:13px 14px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06)">
    <div style="font-size:9px;letter-spacing:2px;text-transform:uppercase;color:#7a7a8a;font-weight:700;margin-bottom:5px">ℹ️ About saved places</div>
    <div style="font-size:11px;color:#9a9aaa;line-height:1.6">Your favorites are stored on this device only. They won't sync between devices, and may be lost if you clear browser data.</div>
  </div>`;
  
  html+=`</div>`;
  setScreen(html);
}

function renderSavedSection(type,title,color,count){
  const ids=favList(type);
  let cards='';
  ids.forEach(id=>{
    let item=null;
    let icoKey='';
    let onclick='';
    let kanji='';
    let meta='';
    if(type==='iz'){
      item=BARS.find(b=>b.id===id);
      icoKey=id;
      onclick=`showIzDetail('${id}')`;
      if(item){kanji=item.kanji;meta=item.area+' · '+item.price;}
    }else if(type==='fr'){
      item=FRIKIS.find(f=>f.id===id);
      icoKey='f_'+id;
      onclick=`showFrikiDetail('${id}')`;
      if(item){kanji=item.kanji;meta=item.area+' · '+item.tag;}
    }else if(type==='free'){
      item=FREE.find(f=>f.id===id);
      icoKey='fr_'+id;
      onclick=`showFreeDetail('${id}')`;
      if(item){kanji=item.kanji;meta=item.area+' · '+item.tag;}
    }else if(type==='trip'){
      item=TRIPS.find(t=>t.id===id);
      icoKey='t_'+id;
      onclick=`showTripDetail('${id}')`;
      if(item){kanji=item.kanji;meta=item.tag+' · '+item.time;}
    }
    if(!item)return;
    const img=PHOTOS[icoKey]||'';
    const rgbMap={iz:'150,80,255',fr:'255,51,102',free:'0,210,255',trip:'255,170,0'};
    const rgb=rgbMap[type]||'255,255,255';
    cards+=`<div class="saved-card" style="border-color:rgba(${rgb},0.25);background:rgba(${rgb},0.05)" onclick="${onclick}">
      <div class="saved-card-img" style="background-image:url(${img})"></div>
      <div class="saved-card-body">
        <div class="saved-card-text">
          <div class="saved-card-name" style="color:${color}">${item.name}<span class="sk">${kanji}</span></div>
          <div class="saved-card-meta">${meta}</div>
        </div>
        <button class="saved-card-remove" onclick="event.stopPropagation();favRemove('${type}','${id}')" aria-label="Remove">${FAV_TRASH}</button>
      </div>
    </div>`;
  });
  return `<div class="me-section-title" style="border-color:rgba(${type==='iz'?'150,80,255':type==='fr'?'255,51,102':type==='free'?'0,210,255':'255,170,0'},0.2)">${title} <span class="count">${count}</span></div>${cards}`;
}

function favRemove(type,id){
  const all=favLoad();
  if(all[type]&&all[type][id]){
    delete all[type][id];
    favSave(all);
    showMe();
  }
}

function showSavedSection(type){
  // For now, just scroll within Me page — could be expanded later
  showMe();
}

function nav(s){
  if(s==='home')showHome();
  else{leaveHome();
    if(s==='search'){setNav('n-search');showSearch();}
    else if(s==='ai'){showAssistant();}
    else if(s==='events'){setNav('n-home');setScreen(`<div class="pg">
      <button class="bk" onclick="showExplore()"><i class="ti ti-arrow-left"></i> Explore</button>
      <div class="ptitle" style="color:#ffaa00">Tokyo <span style="color:#fff">Events</span></div>
      <div class="psub">Festivals · Culture · Seasonal</div>
      
      <div style="margin-top:18px;padding:18px;border-radius:18px;border:1px solid rgba(255,170,0,0.35);background:linear-gradient(135deg,rgba(255,170,0,0.12),rgba(255,51,102,0.08));backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);position:relative;overflow:hidden">
        <div style="font-size:9px;letter-spacing:3px;text-transform:uppercase;color:#ffc966;font-weight:700;margin-bottom:8px">📅 Curated by Tokyo Tourism</div>
        <div style="font-family:'Bebas Neue',sans-serif;font-size:24px;letter-spacing:1.5px;color:#fff;line-height:1.1;margin-bottom:10px">Official Tokyo Events Calendar</div>
        <div style="font-size:12px;color:#d0d0e0;line-height:1.65;margin-bottom:14px;font-weight:400">From traditional festivals and seasonal celebrations to cultural performances, exhibitions, and local events. Updated regularly by Tokyo's official tourism board.</div>
        <a href="https://www.gotokyo.org/en/calendar/index.html" target="_blank" rel="noopener" style="display:flex;align-items:center;gap:10px;padding:13px 15px;border-radius:14px;background:rgba(255,170,0,0.2);border:1px solid rgba(255,170,0,0.5);color:#fff;font-size:13px;font-weight:600;text-decoration:none;cursor:pointer;transition:all 0.2s">
          <span style="font-size:20px">🗓️</span>
          <div style="flex:1">
            <div style="font-size:13px;font-weight:600">Open events calendar</div>
            <div style="font-size:10px;opacity:0.7;margin-top:2px;letter-spacing:0.3px">gotokyo.org · Tokyo Official Tourism</div>
          </div>
          <span style="font-size:14px;opacity:0.7">↗</span>
        </a>
      </div>
      
      <div style="margin-top:18px;padding:13px 15px;border-radius:13px;border:1px solid rgba(255,255,255,0.08);background:rgba(255,255,255,0.03)">
        <div style="font-size:9px;letter-spacing:2px;text-transform:uppercase;color:#7a7a8a;font-weight:700;margin-bottom:6px">ℹ️ About this section</div>
        <div style="font-size:11px;color:#9a9aaa;line-height:1.6;font-weight:400">Tokyo Pulse links to <b style="color:#c0c0d0">Go Tokyo</b>, the official tourism site, for the most accurate and up-to-date event information. This content is <b style="color:#c0c0d0">not produced or curated by Tokyo Pulse</b>.</div>
      </div>
      
      <div style="text-align:center;margin-top:24px;padding:20px;border-radius:14px;background:rgba(0,210,255,0.04);border:1px dashed rgba(0,210,255,0.2)">
        <div style="font-size:9px;letter-spacing:2px;text-transform:uppercase;color:#7ce0ff;font-weight:700;margin-bottom:6px">💡 Looking for more?</div>
        <div style="font-size:11px;color:#a0a0b0;line-height:1.6">Use <b style="color:#7ce0ff">Search</b> to find specific spots,<br>or explore the <b style="color:#7ce0ff">Free Things</b> section for free activities</div>
      </div>
    </div>`);}
    else if(s==='me'){showMe();}
  }
}

(function(){
  const c=document.getElementById('bg'),ctx=c.getContext('2d');
  let pts=[],running=false,raf=0;
  const cols=['rgba(255,51,102,','rgba(0,210,255,','rgba(255,170,0,','rgba(0,255,140,','rgba(150,80,255,'];
  function resize(){const r=c.parentElement.getBoundingClientRect();c.width=r.width||360;c.height=r.height||720;pts=Array.from({length:35},()=>({x:Math.random()*c.width,y:Math.random()*c.height,r:Math.random()*1.3+0.3,col:cols[Math.floor(Math.random()*cols.length)],vx:(Math.random()-.5)*.25,vy:(Math.random()-.5)*.25,a:Math.random()*.4+0.07,p:Math.random()*Math.PI*2,ps:.012+Math.random()*.018}));}
  function draw(){if(!running)return;ctx.clearRect(0,0,c.width,c.height);pts.forEach(p=>{p.p+=p.ps;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle=p.col+(p.a*(0.5+0.5*Math.sin(p.p)))+')';ctx.fill();p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>c.width)p.vx*=-1;if(p.y<0||p.y>c.height)p.vy*=-1;});raf=requestAnimationFrame(draw);}
  window.startBg=function(){if(REDUCED_MOTION||running)return;if(!pts.length)resize();running=true;raf=requestAnimationFrame(draw);};
  window.stopBg=function(){running=false;if(raf)cancelAnimationFrame(raf);raf=0;if(ctx)ctx.clearRect(0,0,c.width,c.height);};
  window.addEventListener('resize',function(){if(running)resize();});
  resize();
})();

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
/* PWA: register the service worker for offline support.        */
/* (The web app manifest and icons are now static files linked  */
/*  directly in index.html, instead of being built at runtime.) */
/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function showUpdateToast(worker){
  if(document.getElementById('tpUpdToast'))return;
  const el=document.createElement('div');
  el.id='tpUpdToast';
  el.className='upd-toast';
  el.innerHTML=`<i class="ti ti-sparkles" style="color:#7ce0ff;font-size:16px"></i><span>${t('upd.msg')}</span><button class="upd-btn">${t('upd.btn')}</button>`;
  el.querySelector('.upd-btn').addEventListener('click',function(){
    worker.postMessage({type:'SKIP_WAITING'});
    el.remove();
  });
  document.getElementById('app').appendChild(el);
}

if('serviceWorker' in navigator){
  window.addEventListener('load',function(){
    // updateViaCache:'none' → the browser always re-checks sw.js itself, and the
    // worker activates on its own (skipWaiting) while serving app files network-
    // first. So a new deploy shows up on the next open, with no reload mid-intro
    // and no "Update" button to miss.
    navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(function(reg){
      if(reg.waiting)reg.waiting.postMessage({type:'SKIP_WAITING'});
    }).catch(function(){/* offline support optional */});
  });
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
/* IN-APP BACK NAVIGATION                                          */
/* Wraps every screen-entry function so the Android back button /  */
/* browser back returns to the previous screen instead of exiting  */
/* the app. Filter/tab re-renders (render*) don't create entries.  */
/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
(function(){
  const SCREEN_FNS=['showHome','showEat','showLastTrain','showEatTokyo','showEatTokyoCat','showExplore','showGuides','showGetAroundList','showGetAroundDetail','showArtsCulture','showGardens','showKabuki','showMoney','showAssistant','showFreeList','showFreeDetail','showIzakayaList','showIzArea','showIzDetail','showFrikiList','showFrikiDetail','showTripsList','showTripDetail','showManners','showDailyManners','showMannerShrine','showMannerHotspring','showMannerFood','showMannersQuiz','showMannersDetail','showSurvival','showSection','showJapanese','showJapaneseCategory','showLearnPlay','showQuizGames','showCuriosities','showCuriosityDetail','showMe','showSavedSection','showSearch'];
  const stack=[];
  let suppress=false;
  function keyOf(name,args){try{return name+JSON.stringify(args);}catch(e){return name+':'+args.length;}}
  function record(name,fn,args){
    if(suppress)return;
    const key=keyOf(name,args);
    if(stack.length&&stack[stack.length-1].key===key)return; // same screen re-entered
    stack.push({key,name,fn,args});
    if(stack.length>60)stack.splice(1,stack.length-60);
    try{history.pushState({tp:stack.length},'');}catch(e){}
  }
  SCREEN_FNS.forEach(function(name){
    const orig=window[name];
    if(typeof orig!=='function')return;
    window[name]=function(){
      const args=Array.prototype.slice.call(arguments);
      orig.apply(this,args);
      record(name,orig,args);
    };
  });
  window.addEventListener('popstate',function(){
    closeLangPop();
    if(stack.length>1){
      stack.pop();
      const prev=stack[stack.length-1];
      suppress=true;
      try{(typeof window[prev.name]==='function'?window[prev.name]:prev.fn).apply(null,prev.args);}finally{suppress=false;}
    }
    // stack.length <= 1: already at Home — one more back exits the app.
  });
  try{history.replaceState({tp:0},'');}catch(e){}
})();

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   DATA TRANSLATION (i18n-data.js)
   Long content lives in the data tables, not on screen as labels, so it
   is translated at the source: we keep an English snapshot of each table
   and merge the current language's block over a fresh copy of it. Running
   this again on every language change restores English first, so
   switching es → en → es never leaves anything half-translated.
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const TP_DATA_TABLES={
  FREE:()=>typeof FREE!=='undefined'?FREE:null,
  FRIKIS:()=>typeof FRIKIS!=='undefined'?FRIKIS:null,
  BARS:()=>typeof BARS!=='undefined'?BARS:null,
  TRIPS:()=>typeof TRIPS!=='undefined'?TRIPS:null,
  GETAROUND:()=>typeof GETAROUND!=='undefined'?GETAROUND:null,
  CURIOSITIES:()=>typeof CURIOSITIES!=='undefined'?CURIOSITIES:null,
  MANNERS_DATA:()=>typeof MANNERS_DATA!=='undefined'?MANNERS_DATA:null,
  MANNERS_QUIZ:()=>typeof MANNERS_QUIZ!=='undefined'?MANNERS_QUIZ:null,
  PHRASES_DATA:()=>typeof PHRASES_DATA!=='undefined'?PHRASES_DATA:null
};
const TP_DATA_EN={};
function tpClone(x){return JSON.parse(JSON.stringify(x));}
function tpMerge(target,over){
  if(over===null||over===undefined||typeof target!=='object'||target===null)return;
  if(Array.isArray(target)){
    if(Array.isArray(over)){
      // by position
      over.forEach(function(o,i){
        if(o===null||o===undefined||i>=target.length)return;
        if(typeof o==='object'&&typeof target[i]==='object'&&target[i]!==null)tpMerge(target[i],o);
        else target[i]=o;
      });
    }else{
      // { id: {...} } → match items by id
      target.forEach(function(item){
        if(item&&typeof item==='object'&&item.id!==undefined&&over[item.id]!==undefined)tpMerge(item,over[item.id]);
      });
    }
    return;
  }
  Object.keys(over).forEach(function(k){
    const o=over[k],t=target[k];
    if(o!==null&&typeof o==='object'&&t!==null&&typeof t==='object')tpMerge(t,o);
    else target[k]=o;
  });
}
function tpRestore(target,orig){
  // put the English values back without replacing the table object itself
  if(Array.isArray(target)){orig.forEach(function(o,i){if(typeof o==='object'&&o!==null&&typeof target[i]==='object'&&target[i]!==null)tpRestore(target[i],o);else target[i]=tpClone(o);});return;}
  Object.keys(orig).forEach(function(k){
    const o=orig[k];
    if(o!==null&&typeof o==='object'&&target[k]!==null&&typeof target[k]==='object'&&Array.isArray(o)===Array.isArray(target[k]))tpRestore(target[k],o);
    else target[k]=(o!==null&&typeof o==='object')?tpClone(o):o;
  });
}
function tpApplyDataLang(){
  const pack=(typeof I18N_DATA!=='undefined'&&I18N_DATA[TP_LANG])||null;
  Object.keys(TP_DATA_TABLES).forEach(function(name){
    const table=TP_DATA_TABLES[name]();
    if(!table)return;
    if(!TP_DATA_EN[name])TP_DATA_EN[name]=tpClone(table);
    else tpRestore(table,TP_DATA_EN[name]);
    if(pack&&pack[name])tpMerge(table,pack[name]);
  });
}

tpApplyDataLang();
applyNavLabels();
showHome();


/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   REMEMBER THE CURRENT SCREEN
   Every show*() is wrapped so it records how to rebuild itself. That's
   what lets setLang() repaint the screen you're actually looking at
   instead of throwing you back to Home. Detail screens keep their id,
   so switching language on a venue page reloads that same venue.
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
(function(){
  const views=['showHome','showEat','showLastTrain','showEatTokyo','showEatTokyoCat','showExplore','showGuides','showGetAroundList','showGetAroundDetail',
    'showArtsCulture','showGardens','showKabuki','showMoney','showAssistant','showFreeList',
    'showFreeDetail','showIzakayaList','showIzDetail','showFrikiList','showFrikiDetail',
    'showTripsList','showTripDetail','showManners','showDailyManners','showMannerShrine',
    'showMannerHotspring','showMannerFood','showMannersQuiz','showMannersDetail','showSurvival',
    'showJapanese','showJapaneseCategory','showSearch','showLearnPlay','showQuizGames',
    'showCuriosities','showCuriosityDetail','showMe'];
  views.forEach(function(name){
    const orig=window[name];
    if(typeof orig!=='function')return;
    window[name]=function(){
      const args=Array.prototype.slice.call(arguments);
      TP_LAST_VIEW=function(){return orig.apply(null,args);};
      return orig.apply(this,args);
    };
  });
})();