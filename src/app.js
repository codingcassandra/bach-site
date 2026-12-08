// ---------- helpers ----------
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slug = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,48);
const gmaps = q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
const airbnb = loc => 'https://www.airbnb.com/s/' + encodeURIComponent(loc) + '/homes?adults=8&min_bedrooms=4';
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch(e) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch(e) {} };
function toast(msg){ const t=$('#toast'); t.textContent=msg; t.classList.add('on'); clearTimeout(toast._t); toast._t=setTimeout(()=>t.classList.remove('on'),2400); }

const ICONS = {night:'🪩', classy:'🥂', wine:'🍷', shop:'🛍️', spa:'🌿', dine:'🍽️', hotel:'🏨', rental:'🏡'};
const CAT_LABELS = {night:'Nights out', classy:'Classy experiences', wine:'Wine & sips', shop:'Shopping', spa:'Massage & spa', dine:'Restaurant vibes'};
const ORDER = ['classy','night','wine','shop','spa','dine'];
const DNAME = Object.fromEntries(D.map(d=>[d.id,d.name]));
const DCOL = {nantucket:['#CFE6F5','#7FB5D9'], capecod:['#E1F0F8','#9CC7E4'], napa:['#E6EEF6','#9FB8D3'], charleston:['#D4EAF7','#86B9DD'], keys:['#CDEFF3','#6FC2D2'], boston:['#DDE7F1','#8EA9C8'], nyc:['#D9E2EC','#7C97B8']};

// ---------- swipe items ----------
const TABS = {
  activities:{label:'Activities', title:'Swipe the <em>activities</em>', sub:'Sunset sails, tastings, spa days and big nights out — love it or pass.'},
  restaurants:{label:'Restaurants', title:'Swipe the <em>restaurants</em>', sub:'Where should the big bachelorette dinner be?'},
  shopping:{label:'Shopping', title:'Swipe the <em>shopping</em>', sub:'Boutique streets and island shops.'},
  stays:{label:'Airbnb / Hotels', title:'Swipe the <em>stays</em>', sub:'Hotels and big group rentals for 6–8.'}
};
// Official websites for places we're confident about; everything else opens the
// top search result for "<name> <destination>" (DuckDuckGo's "I'm feeling lucky").
const WEB = {
  'Cru':'https://www.crunantucket.com','Straight Wharf Restaurant':'https://www.straightwharfrestaurant.com',
  'White Elephant':'https://www.whiteelephantnantucket.com','The Wauwinet':'https://www.wauwinet.com','The Nantucket Hotel & Resort':'https://www.thenantuckethotel.com',
  'Greydon House':'https://www.greydonhouse.com','Cisco Brewers / Nantucket Vineyard / Triple Eight':'https://www.ciscobrewers.com',
  'Murray’s Toggery Shop':'https://www.nantucketreds.com','Nantucket Looms':'https://www.nantucketlooms.com','Whaling Museum':'https://nha.org',
  'Chatham Bars Inn':'https://www.chathambarsinn.com','Wequassett Resort and Golf Club':'https://www.wequassett.com','Ocean Edge Resort & Golf Club':'https://www.oceanedge.com',
  'Truro Vineyards':'https://www.trurovineyardsofcapecod.com','Mac’s Shack, Wellfleet':'https://www.macsseafood.com','Lobster Pot, Provincetown':'https://www.ptownlobsterpot.com',
  'Domaine Carneros':'https://www.domainecarneros.com','Schramsberg':'https://www.schramsberg.com','Castello di Amorosa':'https://www.castellodiamorosa.com',
  'Napa Valley Wine Train':'https://www.winetrain.com','Oxbow Public Market':'https://oxbowpublicmarket.com','Bottega':'https://www.botteganapavalley.com',
  'Mustards Grill':'https://www.mustardsgrill.com','Auberge du Soleil':'https://aubergeresorts.com/aubergedusoleil/','Auberge du Soleil terrace':'https://aubergeresorts.com/aubergedusoleil/',
  'Auberge du Soleil spa':'https://aubergeresorts.com/aubergedusoleil/','Solage, Auberge Collection':'https://aubergeresorts.com/solage/','Spa Solage (Calistoga)':'https://aubergeresorts.com/solage/',
  'Carneros Resort and Spa':'https://www.carnerosresort.com','The Spa at Carneros Resort':'https://www.carnerosresort.com','Archer Hotel Napa':'https://archerhotel.com/napa',
  'FIG':'https://www.eatatfig.com','The Dewberry':'https://www.thedewberrycharleston.com','Hotel Bennett':'https://www.hotelbennett.com','Zero George':'https://www.zerogeorge.com',
  'The Charleston Place':'https://www.charlestonplace.com','The Spa at Charleston Place':'https://www.charlestonplace.com','Firefly Distillery':'https://www.fireflyspirits.com',
  'Delaney Oyster House':'https://www.delaneyoysterhouse.com',
  'Ocean Key Resort & Spa':'https://www.oceankey.com','Louie’s Backyard':'https://www.louiesbackyard.com','Blue Heaven':'https://www.blueheavenkw.com',
  'Hemingway Home & Museum':'https://www.hemingwayhome.com','Kino Sandals':'https://www.kinosandalfactory.com','Cheeca Lodge (Islamorada)':'https://www.cheeca.com',
  'Spa at Cheeca Lodge (Islamorada)':'https://www.cheeca.com','Little Palm Island lunch':'https://www.littlepalmisland.com',
  'Isabella Stewart Gardner Museum':'https://www.gardnermuseum.org','The Newbury Boston':'https://www.thenewburyboston.com','The Liberty':'https://www.libertyhotel.com',
  'Neptune Oyster':'https://www.neptuneoyster.com','Mistral':'https://www.mistralbistro.com','City Winery Boston':'https://citywinery.com/boston',
  'Carbone':'https://carbonenewyork.com','Balthazar':'https://www.balthazarny.com','COTE':'https://www.cotekoreansteakhouse.com',
  'AIRE Ancient Baths (Tribeca)':'https://beaire.com','Bathhouse Williamsburg':'https://www.abathhouse.com','QC NY on Governors Island':'https://www.qcny.com',
  'SUMMIT One Vanderbilt':'https://summitov.com','City Winery at Pier 57':'https://citywinery.com/new-york-city','Brooklyn Winery':'https://www.bkwinery.com',
  'The Mark':'https://www.themarkhotel.com','1 Hotel Brooklyn Bridge':'https://www.1hotels.com/brooklyn-bridge'
};
const lucky = q => 'https://duckduckgo.com/?q=' + encodeURIComponent('\\ ' + q);

const ITEMS = [];
D.forEach(d => {
  const add = (tab, kind, icon, [title, desc], extra={}) => { const id = `${d.id}--${kind}--${slug(title)}`, P = PLACE[id] || {};
    ITEMS.push({id, tab, kind, icon, dest:d.id, title, desc, fav:(d.fav||[]).includes(title), img:P.img, credit:P.credit,
      url: P.url || WEB[title] || lucky(`${title} ${d.name} ${d.state}`), official: !!(P.url || WEB[title]), ...extra}); };
  d.classy.forEach(x=>add('activities','classy',ICONS.classy,x));
  d.night.forEach(x=>add('activities','night',ICONS.night,x));
  d.wine.forEach(x=>add('activities','wine',ICONS.wine,x));
  d.spa.forEach(x=>add('activities','spa',ICONS.spa,x));
  d.dine.forEach(x=>add('restaurants','dine',ICONS.dine,x));
  d.shop.forEach(x=>add('shopping','shop',ICONS.shop,x));
  d.hotels.forEach(x=>add('stays','hotel',ICONS.hotel,x,{link:gmaps(x[0]+' '+d.name), linkText:'View on map'}));
  add('stays','rental',ICONS.rental,[`Group rental in ${d.name}`, d.airbnb.text],{url:airbnb(d.airbnb.q), official:true, siteLabel:'Browse Airbnb homes for 8'});
});
const ITEM = Object.fromEntries(ITEMS.map(i=>[i.id,i]));
const KIND_LABEL = {night:'Night out', classy:'Classy experience', wine:'Wine & sips', spa:'Massage & spa', dine:'Restaurant', shop:'Shopping', hotel:'Hotel', rental:'Airbnb / rental'};
const TAB_OF_KIND = {night:'activities', classy:'activities', wine:'activities', spa:'activities', dine:'restaurants', shop:'shopping', hotel:'stays', rental:'stays'};

function roundRobin(arr){
  const by = {}; arr.forEach(i => (by[i.dest] ||= []).push(i));
  const lists = D.map(d=>by[d.id]||[]); const out=[]; let k=0;
  while(out.length < arr.length){ lists.forEach(l=>{ if(l[k]) out.push(l[k]); }); k++; }
  return out;
}

// ---------- state ----------
let votes = lsGet('bvVotes', {});          // itemId -> {v:1|-1, t}
let me = lsGet('bvMe', null);               // {name, joinedAt} when joined
const destFilter = {activities:'all', restaurants:'all', shopping:'all', stays:'all'};
const front = {};                           // tab -> item id to show first (after undo)
let currentTab = 'overview';

// server
let cloud = 'loading';                      // loading | on | off
let members = {}, blocked = {}, decision = null, adminPoll = null;
const isAdmin = () => !!(me && me.isAdmin);
async function api(path, opts={}){
  const r = await fetch(path, {method: opts.method||'GET', credentials:'same-origin', headers: opts.body?{'Content-Type':'application/json'}:{}, body: opts.body?JSON.stringify(opts.body):undefined});
  let data = {}; try{ data = await r.json(); }catch(e){}
  if(!r.ok){ const e = new Error(data.error || ('Request failed ('+r.status+')')); e.status = r.status; throw e; }
  return data;
}

// ---------- tabs / routing ----------
const VIEWS = [['overview','Home'],['activities','🥂 Activities'],['restaurants','🍽️ Restaurants'],['shopping','🛍️ Shopping'],['stays','🏡 Stays'],['my-picks','♥ My Picks'],['suggest','💡 Suggest']];
function renderTabs(){
  const list = [...VIEWS]; if(itinHasContent()) list.push(['itinerary','🗓 Itinerary']); if(isAdmin()) list.push(['bride','👰 Bride\u2019s Dashboard']);
  $('#tabs').innerHTML = list.map(([k,l])=>`<button class="tab ${k==='bride'?'bride':''} ${currentTab===k?'on':''}" data-tab="${k}">${l}</button>`).join('');
  const on = document.querySelector('.tab.on'); if(on){ const tb=$('#tabs'); tb.scrollLeft = on.offsetLeft - tb.clientWidth/2 + on.clientWidth/2; }
}
function go(tab, push=true){
  if(tab==='bride' && !isAdmin()) tab='overview';
  if(!['overview','activities','restaurants','shopping','stays','my-picks','suggest','bride','itinerary'].includes(tab)) tab='overview';
  currentTab = tab;
  document.querySelectorAll('.view').forEach(v=>v.classList.remove('on'));
  if(TABS[tab]){ $('#view-swipe').classList.add('on'); renderSwipe(); }
  else if(tab==='my-picks'){ $('#view-picks').classList.add('on'); renderPicks(); }
  else if(tab==='suggest'){ $('#view-suggest').classList.add('on'); renderSuggest(); }
  else if(tab==='bride'){ $('#view-bride').classList.add('on'); renderBride(); }
  else if(tab==='itinerary'){ $('#view-itinerary').classList.add('on'); renderItinerary(); }
  else { $('#view-overview').classList.add('on'); renderSwipeHub(); }
  renderTabs();
  if(push){ try{ history.replaceState(null,'','#'+tab); }catch(e){ location.hash = tab; } window.scrollTo(0,0); }
}
window.addEventListener('hashchange', ()=>{ const h=location.hash.slice(1); if(h && h!==currentTab) go(h,false); });

// ---------- account bar ----------
function renderAcct(){
  const el = $('#acct');
  if(me){
    el.innerHTML = `<span class="who">Hi, ${esc(me.name)}${isAdmin()?' <span class="tag-b">bride</span>':''}</span><div class="avatar" title="${esc(me.name)} (@${esc(me.username)})">${esc(me.name[0]||'?').toUpperCase()}</div><button class="pill tourbtn" data-tour title="Take the tour">? Tour</button><button class="pill" id="logout">Log out</button>`;
  } else {
    el.innerHTML = `<button class="pill tourbtn" data-tour title="Take the tour">? Tour</button><span class="who">Swiping as guest</span><button class="pill solid" id="openJoin">Log in / Sign up</button>`;
  }
}
let joinMode = 'signup';
function setJoinMode(m){
  joinMode = m;
  $('#joinTitle').textContent = m==='signup' ? 'Save my picks' : 'Welcome back';
  $('#joinIntro').textContent = m==='signup'
    ? 'Optional — create a quick account so your swipes are saved and Bianca can see your favorites. You can keep swiping as a guest without this; guest picks stay on this device only.'
    : 'Log in to pick up your swipes on any device.';
  $('#joinNameRow').classList.toggle('hide', m!=='signup');
  $('#joinGo').textContent = m==='signup' ? 'Create account' : 'Log in';
  $('#joinSwitch').innerHTML = m==='signup' ? 'Already have an account? <a href="#" data-mode="login">Log in</a>' : 'New here? <a href="#" data-mode="signup">Create an account</a>';
  $('#joinPass').setAttribute('autocomplete', m==='signup'?'new-password':'current-password');
  $('#joinErr').textContent = '';
}
function openJoin(mode){
  setJoinMode(mode || joinMode);
  if(cloud==='off') $('#joinErr').textContent = 'Accounts aren’t available right now — you can keep swiping as a guest.';
  $('#joinModal').classList.add('on'); setTimeout(()=>($('#joinName').offsetParent?$('#joinName'):$('#joinUser')).focus(),50);
}
function mergeVotes(server){
  Object.entries(server||{}).forEach(([k,x])=>{ if(!votes[k] || (x && x.t > votes[k].t)) votes[k]=x; });
  lsSet('bvVotes', votes);
}
async function doJoin(){
  const name = $('#joinName').value.trim(), username = $('#joinUser').value.trim(), password = $('#joinPass').value;
  if(joinMode==='signup' && !name){ $('#joinErr').textContent='Add your first name.'; return; }
  if(!username || !password){ $('#joinErr').textContent='Add a username and password.'; return; }
  $('#joinGo').disabled = true;
  try{
    const r = await api(joinMode==='signup'?'/api/signup':'/api/login', {method:'POST', body:{name, username, password, votes}});
    me = r.user; lsSet('bvMe', me); mergeVotes(r.votes); cloud='on';
    await saveNow();
    $('#joinModal').classList.remove('on'); $('#joinPass').value='';
    afterAuth(); toast(joinMode==='signup' ? `Welcome, ${me.name}! Your picks are saved.` : `Welcome back, ${me.name}!`);
  }catch(e){
    if(e.status===403 && /removed/i.test(e.message)){ $('#joinModal').classList.remove('on'); $('#lock').classList.add('on'); }
    $('#joinErr').textContent = e.message || 'Something went wrong — please try again.';
  }finally{ $('#joinGo').disabled = false; }
}
async function logout(){
  try{ await api('/api/logout',{method:'POST'}); }catch(e){}
  me = null; lsSet('bvMe', null); votes = {}; lsSet('bvVotes', votes);
  stopAdminPoll(); members = {}; blocked = {};
  afterAuth(); toast('Logged out');
}
function afterAuth(){
  renderAcct(); renderTabs(); renderBanner();
  if(isAdmin()) startAdminPoll(); else if(currentTab==='bride') go('overview');
  if(TABS[currentTab]) renderSwipe(); else if(currentTab==='my-picks') renderPicks(); else if(currentTab==='bride') renderBride(); else if(currentTab==='itinerary') renderItinerary(); else if(currentTab==='overview'){ renderSwipeHub(); renderDates(); renderQuick(); } else if(currentTab==='suggest') renderSuggest();
}

// ---------- saving votes ----------
let wTimer=null, writing=false, dirty=false;
function persist(){
  lsSet('bvVotes', votes);
  if(me && cloud==='on'){ dirty=true; clearTimeout(wTimer); wTimer=setTimeout(flush, 700); }
}
async function saveNow(){ dirty=true; clearTimeout(wTimer); await flush(); }
async function flush(){
  if(writing || !dirty || !me) return;
  writing=true; dirty=false;
  try{ await api('/api/votes',{method:'PUT', body:{votes}}); }
  catch(e){
    if(e.status===401){ me=null; lsSet('bvMe',null); renderAcct(); toast('Please log in again to keep saving picks.'); }
    else if(e.status===403){ $('#lock').classList.add('on'); }
    else { dirty=true; setTimeout(flush, 3000); }
  }
  writing=false; if(dirty) flush();
}
window.addEventListener('pagehide', ()=>{ if(dirty && me){ try{ fetch('/api/votes',{method:'PUT',keepalive:true,credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({votes})}); }catch(e){} } });

// ---------- swipe deck ----------
const tabLeft = tab => ITEMS.filter(i=>i.tab===tab && !votes[i.id]).length;
function nextSwipeTab(after){
  const ks = Object.keys(TABS), i = ks.indexOf(after);
  return [...ks.slice(i+1), ...ks.slice(0, Math.max(i,0))].find(k=>tabLeft(k)) || null;
}
const firstSwipeTab = () => Object.keys(TABS).find(k=>tabLeft(k)) || 'activities';
const HUB_BLURB = {activities:'Sails, tastings, spa days & nights out', restaurants:'Pick the big bachelorette dinner', shopping:'Boutique streets & island shops', stays:'Hotels & big houses for 6–8'};
function renderSwipeHub(){
  const el = $('#swipe-hub'); if(!el) return;
  const total = ITEMS.length, done = ITEMS.filter(i=>votes[i.id]).length, loves = ITEMS.filter(i=>votes[i.id]?.v>0).length;
  const start = firstSwipeTab();
  el.innerHTML = `
    <button class="start-big" data-tab="${start}">${done ? (done<total ? 'Keep swiping' : 'Review my picks') : 'Start swiping'} <span>♥</span></button>
    <p class="hub-stat">${done ? `${done} of ${total} swiped · ${loves} loved` : `${total} handpicked places across 7 destinations · start anywhere`}</p>
    <div class="hub-tiles">${Object.entries(TABS).map(([k,T])=>{
      const all = ITEMS.filter(i=>i.tab===k), n = all.filter(i=>votes[i.id]).length;
      return `<button class="hub-tile ${n===all.length?'done':''}" data-tab="${k}">
        <span class="ico">${ICONS[{activities:'classy',restaurants:'dine',shopping:'shop',stays:'rental'}[k]]}</span>
        <b>${T.label}</b><small>${HUB_BLURB[k]}</small>
        <span class="tbar"><i style="width:${n/all.length*100}%"></i></span>
        <span class="tcount">${n===all.length ? 'All swiped ✓' : `${n} / ${all.length}`}</span></button>`; }).join('')}</div>`;
  if(done===total) el.querySelector('.start-big').dataset.tab = 'my-picks';
}
function deckFor(tab){
  const f = destFilter[tab];
  const list = ITEMS.filter(i=>i.tab===tab && (f==='all'||i.dest===f));
  return [...roundRobin(list.filter(i=>i.fav)), ...roundRobin(list.filter(i=>!i.fav))];   // bach favorites first
}
function remaining(tab){
  let r = deckFor(tab).filter(i=>!votes[i.id]);
  const fid = front[tab]; const idx = r.findIndex(i=>i.id===fid);
  if(idx>0){ const [x]=r.splice(idx,1); r.unshift(x); }
  return r;
}
function cardArt(dest){
  const [a,b] = DCOL[dest] || ['#D6EAF6','#7FB5D9'];
  return `<svg class="bg" viewBox="0 0 380 190" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="cg-${dest}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
    <rect width="380" height="190" fill="url(#cg-${dest})"/>
    <circle cx="300" cy="60" r="30" fill="#fff" opacity=".55"/>
    <path d="M0 130 C60 110 120 150 190 128 C260 106 320 146 380 126 L380 190 L0 190Z" fill="#fff" opacity=".35"/>
    <path d="M0 155 C70 140 130 172 200 152 C270 132 320 168 380 150 L380 190 L0 190Z" fill="#fff" opacity=".55"/>
    <path d="M70 118 l22 -48 l0 48 z M96 118 l18 -36 l0 36 z" fill="#fff" opacity=".8"/><path d="M60 120 h60 l-8 8 h-44 z" fill="#fff" opacity=".85"/>
  </svg>`;
}
function cardHTML(i, cls){
  return `<div class="card ${cls}" data-id="${i.id}">
    <div class="stamp like">LOVE</div><div class="stamp nope">PASS</div><div class="stamp super">★ TOP PICK</div>
    <div class="art">${i.img ? `<img class="photo" src="${i.img}" alt="" loading="lazy" draggable="false">${i.credit?`<span class="credit">Photo: ${esc(i.credit)}</span>`:''}` : cardArt(i.dest)}<span class="destchip">${esc(DNAME[i.dest])}</span><span class="caticon">${i.icon}</span>${i.fav?'<span class="favchip">★ Bach favorite</span>':''}</div>
    <div class="body">
      <div class="kind">${KIND_LABEL[i.kind]}</div>
      <h3>${esc(i.title)}</h3>
      <p>${esc(i.desc ? i.desc.charAt(0).toUpperCase()+i.desc.slice(1) : '')}</p>
      <a class="site" href="${i.url}" target="_blank" rel="noopener">${esc(i.siteLabel || (i.official ? 'Visit website' : 'Find website & menu'))} ↗</a>
      <div class="foot">${i.link?`<a href="${i.link}" target="_blank" rel="noopener">${esc(i.linkText)} ↗</a> · `:''}${esc(D.find(d=>d.id===i.dest).fltShort)} from Orlando · ${esc(D.find(d=>d.id===i.dest).cost)}</div>
    </div></div>`;
}
function lastVotedIn(tab){
  const ids = deckFor(tab).map(i=>i.id).filter(id=>votes[id]);
  ids.sort((a,b)=>votes[b].t-votes[a].t); return ids[0];
}
function renderSwipe(){
  const tab = currentTab, T = TABS[tab];
  $('#swipe-title').innerHTML = T.title; $('#swipe-sub').textContent = T.sub;
  $('#destFilter').innerHTML = `<option value="all">All destinations</option>` + D.map(d=>`<option value="${d.id}" ${destFilter[tab]===d.id?'selected':''}>${d.name}</option>`).join('');
  $('#destFilter').value = destFilter[tab];
  const note = $('#swipe-cloudnote');
  if(!me){ note.classList.remove('hide'); note.innerHTML = `You\u2019re swiping as a guest — picks stay on this device. <a href="#" data-join>Sign up or log in</a> to share them with Bianca (optional).`; }
  else note.classList.add('hide');
  const all = deckFor(tab), rem = remaining(tab);
  $('#progress').textContent = `${all.length-rem.length} of ${all.length} swiped`;
  const deck = $('#deck');
  if(!rem.length){
    deck.innerHTML = `<div class="empty"><h3>All swiped! ✨</h3><p>You\u2019ve been through every ${T.label.toLowerCase()} option${destFilter[tab]!=='all'?' for '+DNAME[destFilter[tab]]:''}.</p>${nextSwipeTab(tab)?`<button class="pill solid" data-tab="${nextSwipeTab(tab)}">Next: ${TABS[nextSwipeTab(tab)].label} →</button> `:''}<button class="pill${nextSwipeTab(tab)?'':' solid'}" data-tab="my-picks">See my picks</button></div>`;
  } else {
    deck.innerHTML = (rem[1]?cardHTML(rem[1],'under'):'') + cardHTML(rem[0],'top');
    attachDrag(deck.querySelector('.card.top'));
  }
  $('#btn-no').disabled = $('#btn-yes').disabled = $('#btn-super').disabled = !rem.length;
  const cs = currentSuper(tab); $('#super-note').innerHTML = cs ? `⭐ Your top ${superCatLabel(tab)}: <b>${esc(superName(cs))}</b>` : `☆ Tap the star to make one your top ${superCatLabel(tab)}`;
  $('#btn-back').disabled = !lastVotedIn(tab);
  renderMiniTally(tab);
}
function renderMiniTally(tab){
  const counts = {}; D.forEach(d=>counts[d.id]=0);
  ITEMS.filter(i=>i.tab===tab && votes[i.id]?.v>0).forEach(i=>counts[i.dest]++);
  const max = Math.max(1,...Object.values(counts));
  const any = Object.values(counts).some(n=>n);
  $('#mini-tally').innerHTML = `<h6>Your ${TABS[tab].label.toLowerCase()} loves by destination</h6>` +
    (any ? D.map(d=>`<div class="bar-row"><span class="lbl">${d.name}</span><div class="bar"><i style="width:${counts[d.id]/max*100}%"></i></div><span class="val">${counts[d.id]} ♥</span></div>`).join('')
         : `<p style="color:var(--muted);font-size:14px">Swipe right on a few to see your favorites add up.</p>`);
}
function vote(v){
  const card = $('#deck .card.top'); if(!card) return;
  const id = card.dataset.id;
  card.style.transform = v===2 ? 'translateY(-620px) scale(.9)' : `translateX(${v>0?560:-560}px) rotate(${v>0?24:-24}deg)`; card.style.opacity = '0';
  card.querySelector(v===2?'.stamp.super':v>0?'.stamp.like':'.stamp.nope').style.opacity = 1;
  votes[id] = {v, t: Date.now()}; if(front[currentTab]===id) delete front[currentTab];
  persist();
  setTimeout(renderSwipe, 260);
}
function undo(){
  const id = lastVotedIn(currentTab); if(!id) return;
  delete votes[id]; front[currentTab] = id; persist(); renderSwipe();
  const c = $('#deck .card.top'); if(c){ c.style.transition='none'; c.style.transform='translateY(-30px) scale(.96)'; c.style.opacity='0'; requestAnimationFrame(()=>requestAnimationFrame(()=>{ c.style.transition=''; c.style.transform=''; c.style.opacity=''; })); }
}
function attachDrag(card){
  if(!card) return;
  let sx=0, sy=0, dx=0, dragging=false;
  const like = card.querySelector('.stamp.like'), nope = card.querySelector('.stamp.nope');
  let dy=0, t0=0;
  card.addEventListener('pointerdown', e=>{ if(e.target.closest('a')) return; dragging=true; sx=e.clientX; sy=e.clientY; dx=0; dy=0; t0=Date.now(); card.classList.add('drag'); card.setPointerCapture(e.pointerId); });
  card.addEventListener('pointermove', e=>{ if(!dragging) return; dx=e.clientX-sx; dy=e.clientY-sy;
    card.style.transform=`translate(${dx}px,${dy*.3}px) rotate(${dx/18}deg)`; like.style.opacity=Math.max(0,Math.min(1,dx/110)); nope.style.opacity=Math.max(0,Math.min(1,-dx/110)); });
  const end = ()=>{ if(!dragging) return; dragging=false; card.classList.remove('drag');
    if(Math.abs(dx)>110) vote(dx>0?1:-1);
    else { card.style.transform=''; like.style.opacity=0; nope.style.opacity=0;
      if(Math.abs(dx)<8 && Math.abs(dy)<8 && Date.now()-t0<500){ const it=ITEM[card.dataset.id]; if(it) window.open(it.url,'_blank','noopener'); } } };
  card.addEventListener('pointerup', end); card.addEventListener('pointercancel', end);
}
document.addEventListener('keydown', e=>{
  if(!TABS[currentTab] || e.target.matches('input,select,textarea')) return;
  if(e.key==='ArrowRight'){ e.preventDefault(); vote(1); }
  else if(e.key==='ArrowLeft'){ e.preventDefault(); vote(-1); }
  else if(e.key==='Backspace'){ e.preventDefault(); undo(); }
  else if(e.key==='Enter'){ const c=$('#deck .card.top'); if(c){ const it=ITEM[c.dataset.id]; if(it) window.open(it.url,'_blank','noopener'); } }
});

// ---------- scoring ----------
function destStats(v){
  const s = {}; D.forEach(d=>s[d.id]={likes:0,nopes:0,byTab:{activities:[0,0],restaurants:[0,0],shopping:[0,0],stays:[0,0]}});
  Object.entries(v||{}).forEach(([id,x])=>{ const it=ITEM[id]; if(!it||!x) return; const st=s[it.dest];
    if(x.v>0){ st.likes++; st.byTab[it.tab][0]++; } else { st.nopes++; } st.byTab[it.tab][1]++; });
  return s;
}
const rate = s => (s.likes+s.nopes) ? s.likes/(s.likes+s.nopes) : 0;
function topDest(v){
  const s = destStats(v); let best=null;
  D.forEach(d=>{ const x=s[d.id]; if(!x.likes) return; if(!best || x.likes>s[best].likes || (x.likes===s[best].likes && rate(x)>rate(s[best]))) best=d.id; });
  return best;
}

// ---------- my picks ----------
function renderPicks(){
  const s = destStats(votes), n = Object.keys(votes).filter(k=>ITEM[k]).length;
  const likes = Object.entries(votes).filter(([k,x])=>ITEM[k]&&x.v>0).map(([k])=>ITEM[k]);
  const top = topDest(votes);
  $('#picks-sub').textContent = me ? `Saved to your account, ${me.name} — Bianca can see these.` : 'You\u2019re a guest — these picks are saved on this device only.';
  const cn = $('#picks-cloudnote');
  if(!me){ cn.classList.remove('hide'); cn.innerHTML = `Want Bianca to see your favorites? <a href="#" data-join>Sign up or log in</a> — it\u2019s optional.`; } else cn.classList.add('hide');
  if(!n){ $('#picks').innerHTML = topPicksHTML() + `<div class="panel" style="text-align:center"><h3>No swipes yet</h3><p class="hint">Head to Activities, Restaurants, Shopping or Stays and start swiping.</p><button class="pill solid" data-tab="activities">Start swiping →</button></div>`; return; }
  const max = Math.max(1,...D.map(d=>s[d.id].likes));
  const ranked = [...D].sort((a,b)=>s[b.id].likes-s[a.id].likes || rate(s[b.id])-rate(s[a.id]));
  $('#picks').innerHTML = topPicksHTML() + `
    <div class="statrow">
      <div class="stat"><div class="n">${n}</div><div class="l">Swipes</div></div>
      <div class="stat"><div class="n">${likes.length}</div><div class="l">Loves ♥</div></div>
      <div class="stat"><div class="n" style="font-size:30px">${top?DNAME[top]:'—'}</div><div class="l">Your top destination</div></div>
    </div>
    <div class="panel"><h3>Your destination ranking</h3><p class="hint">Based on how many things you loved in each place.</p>
      ${ranked.map(d=>`<div class="bar-row"><span class="lbl">${d.name}</span><div class="bar"><i style="width:${s[d.id].likes/max*100}%"></i></div><span class="val">${s[d.id].likes} ♥</span></div>`).join('')}
    </div>
    <div class="grid2">${ranked.filter(d=>s[d.id].likes).map(d=>`
      <div class="panel"><h3>${d.name}</h3><p class="hint">${s[d.id].likes} loved · ${s[d.id].nopes} passed</p>
        <ul class="picklist">${likes.filter(i=>i.dest===d.id).map(i=>`<li><span>${isSuper(i.id)?'⭐':i.icon} ${esc(i.title)} <small>· ${KIND_LABEL[i.kind]}</small></span><span class="pl-act"><button class="x star ${isSuper(i.id)?'on':''}" data-super="${i.id}" title="${isSuper(i.id)?'Remove super like':'Super like'}">${isSuper(i.id)?'★':'☆'}</button><button class="x" data-unlike="${i.id}">remove</button></span></li>`).join('')}</ul>
      </div>`).join('')}</div>
    <div style="text-align:center;margin-top:10px"><button class="pill danger" id="resetPicks">Start over</button></div>`;
}

// ---------- bride dashboard ----------
function renderBride(){
  const el = $('#bride');
  if(!isAdmin()){ el.innerHTML = `<div class="panel"><h3>Admins only</h3></div>`; return; }
  const all = Object.entries(members);
  const active = all.filter(([id])=>!blocked[id]);
  const removed = Object.entries(blocked);

  // aggregate
  const agg = {}; D.forEach(d=>agg[d.id]={likes:0,nopes:0,top:0,byTab:{activities:[0,0],restaurants:[0,0],shopping:[0,0],stays:[0,0]}});
  const itemLikes = {};
  active.forEach(([id,m])=>{
    const s = destStats(m.votes); D.forEach(d=>{ agg[d.id].likes+=s[d.id].likes; agg[d.id].nopes+=s[d.id].nopes; Object.keys(s[d.id].byTab).forEach(t=>{ agg[d.id].byTab[t][0]+=s[d.id].byTab[t][0]; agg[d.id].byTab[t][1]+=s[d.id].byTab[t][1]; }); });
    const t = topDest(m.votes); if(t) agg[t].top++;
    Object.entries(m.votes||{}).forEach(([k,x])=>{ if(ITEM[k] && x && x.v>0) itemLikes[k]=(itemLikes[k]||0)+1; });
  });
  const ranked = [...D].sort((a,b)=>agg[b.id].likes-agg[a.id].likes || rate(agg[b.id])-rate(agg[a.id]));
  const maxL = Math.max(1,...D.map(d=>agg[d.id].likes));
  const totalSwipes = active.reduce((n,[,m])=>n+Object.keys(m.votes||{}).filter(k=>ITEM[k]).length,0);
  const leader = ranked[0] && agg[ranked[0].id].likes ? ranked[0] : null;
  const topItems = Object.entries(itemLikes).sort((a,b)=>b[1]-a[1]).slice(0,10);
  const pct = x => Math.round(x*100)+'%';
  const heatColor = r => `rgba(111,168,210,${0.08+r*0.8})`;

  const memberRow = ([id,m])=>{
    const t = topDest(m.votes), s = destStats(m.votes);
    const likes = Object.values(m.votes||{}).filter(x=>x&&x.v>0).length;
    const isBride = !!m.isAdmin;
    const self = me && String(id)===String(me.id);
    return `<tr>
      <td><b>${esc(m.name||'Someone')}</b>${isBride?'<span class="tag-b">bride</span>':''}${self?'<span class="tag-b">you</span>':''}<br><small style="color:var(--muted)">@${esc(m.username)}</small></td>
      <td>${Object.keys(m.votes||{}).length}</td><td>${likes}</td>
      <td>${t?esc(DNAME[t]):'—'}</td>
      <td style="white-space:nowrap">
        ${!self && !isBride ? `<button class="pill danger" data-remove="${id}">Remove</button>`:''}
      </td></tr>`;
  };

  el.innerHTML = `
    ${decision?`<div class="panel" style="background:var(--navy);color:#fff;border:none;text-align:center"><div class="sub">Final decision</div><h3 style="color:#fff;font-size:40px">${esc(DNAME[decision.dest]||decision.dest)} ✨</h3>${decision.dates?`<div style="color:var(--sea);margin-top:4px">${esc(decision.dates)}</div>`:''}<button class="pill" style="margin-top:10px" id="clearDecision">Change my mind</button></div>`:''}
    <div class="statrow">
      <div class="stat"><div class="n">${active.length}</div><div class="l">Girls saving picks</div></div>
      <div class="stat"><div class="n">${totalSwipes}</div><div class="l">Total swipes</div></div>
      <div class="stat"><div class="n" style="font-size:30px">${leader?leader.name:'—'}</div><div class="l">Group favorite so far</div></div>
    </div>
    ${!active.length?`<div class="panel"><h3>No picks yet</h3><p class="hint">Once the girls tap “Save my picks” and start swiping, their choices show up here live. Guests who don\u2019t save aren\u2019t counted.</p></div>`:''}
    ${active.length?brideTopPicksHTML(active):''}
    <div class="grid2">
      <div class="panel"><h3>Destination leaderboard</h3><p class="hint">Total ♥ across everyone, love rate, and how many girls rank it #1.</p>
        ${ranked.map(d=>`<div class="bar-row"><span class="lbl">${d.name}</span><div class="bar"><i style="width:${agg[d.id].likes/maxL*100}%"></i></div><span class="val">${agg[d.id].likes} ♥</span></div>
          <div style="font-size:12px;color:var(--muted);margin:-2px 0 6px 142px">${pct(rate(agg[d.id]))} love rate · #1 for ${agg[d.id].top} girl${agg[d.id].top===1?'':'s'}</div>`).join('')}
      </div>
      <div class="panel"><h3>Most-loved picks</h3><p class="hint">The specific activities, dinners and stays the group agrees on.</p>
        ${topItems.length?`<ul class="picklist">${topItems.map(([k,n])=>`<li><span>${ITEM[k].icon} ${esc(ITEM[k].title)} <small>· ${DNAME[ITEM[k].dest]}</small></span><b>${n}/${active.length}</b></li>`).join('')}</ul>`:'<p class="hint">Nothing yet.</p>'}
      </div>
    </div>
    <div class="panel"><h3>Who loves where</h3><p class="hint">Each girl\u2019s love rate per destination (share of swipes there that were ♥).</p>
      <div class="tablewrap" style="box-shadow:none"><table class="heat"><thead><tr><th>Girl</th>${D.map(d=>`<th>${d.name}</th>`).join('')}</tr></thead><tbody>
      ${active.map(([id,m])=>{ const s=destStats(m.votes); return `<tr><td><b>${esc(m.name||'Someone')}</b></td>${D.map(d=>{ const x=s[d.id], seen=x.likes+x.nopes; return `<td style="background:${seen?heatColor(rate(x)):'transparent'}">${seen?pct(rate(x)):'·'}</td>`; }).join('')}</tr>`; }).join('') || `<tr><td colspan="8" style="color:var(--muted)">No data yet.</td></tr>`}
      </tbody></table></div>
    </div>
    <div class="panel"><h3>By category</h3><p class="hint">Group love rate for each destination\u2019s activities, restaurants, shopping and stays.</p>
      <div class="tablewrap" style="box-shadow:none"><table class="heat"><thead><tr><th>Destination</th>${Object.values(TABS).map(t=>`<th>${t.label}</th>`).join('')}</tr></thead><tbody>
      ${D.map(d=>`<tr><td><b>${d.name}</b></td>${Object.keys(TABS).map(t=>{ const [l,n]=agg[d.id].byTab[t]; return `<td style="background:${n?heatColor(l/n):'transparent'}">${n?pct(l/n):'·'}</td>`; }).join('')}</tr>`).join('')}
      </tbody></table></div>
    </div>
    <div class="panel"><h3>The girls</h3><p class="hint">Remove someone to lock them out of this page and drop their picks from the metrics. You can restore them anytime.</p>
      <div class="tablewrap" style="box-shadow:none"><table><thead><tr><th>Name</th><th>Swipes</th><th>Loves</th><th>Top pick</th><th></th></tr></thead><tbody>
        ${active.map(memberRow).join('') || `<tr><td colspan="5" style="color:var(--muted)">Nobody has saved picks yet.</td></tr>`}
      </tbody></table></div>
      ${removed.length?`<div class="sub" style="color:var(--deep);margin-top:18px">Removed</div><ul class="picklist">${removed.map(([id,b])=>`<li><span>${esc(b.name||members[id]?.name||'Someone')}</span><button class="pill" data-restore="${id}">Restore access</button></li>`).join('')}</ul>`:''}
    </div>
    <div class="panel" id="lastcall"><div class="sub" style="color:var(--tide)">The last call</div><h3>1 · Pick the weekend &amp; destination 💍</h3><p class="hint">Choose the weekend, then tap the destination. Everyone will see it at the top of the page.</p>
      <div style="margin-bottom:14px"><select id="decideDates">${WEEKENDS.map(w=>`<option value="${esc(w.dates)}" ${decision?.dates===w.dates?'selected':''}>${esc(w.dates)} (${esc(w.off)})</option>`).join('')}</select></div>
      <div class="choose-grid">${ranked.map((d,i)=>`<button class="choose ${decision?.dest===d.id?'picked':''}" data-decide="${d.id}"><b>${d.name}</b><small>${agg[d.id].likes} ♥ · ${pct(rate(agg[d.id]))}${i===0&&leader?' · group favorite':''}</small></button>`).join('')}</div>
    </div>
    ${decision && DNAME[decision.dest] ? builderHTML(itemLikesFor()) : `<div class="panel" style="text-align:center"><h3>2 · Build the itinerary 🗓</h3><p class="hint">Pick a weekend and destination above to unlock the day-by-day itinerary builder.</p></div>`}`;
}

// ---------- itinerary builder ----------
const SLOTS = [['breakfast','☕','Breakfast'],['morning','🥂','Morning activity'],['lunch','🥗','Lunch'],['afternoon','🛍️','Afternoon activity'],['drinks','🍸','Drinks & sunset'],['dinner','🍽️','Dinner'],['late','✨','Late night']];
const SLOT_KINDS = {breakfast:['dine'], morning:['classy','wine','spa','shop'], lunch:['dine'], afternoon:['classy','wine','spa','shop'], drinks:['night','wine','dine','classy'], dinner:['dine'], late:['night','wine','dine','classy']};
const PRESETS = {
  breakfast:['Breakfast at the house','Coffee & pastry run','Hotel breakfast','Sleep in & skip it 😴'],
  morning:['Beach or pool morning','Travel day ✈️','Getting ready together','Free time'],
  lunch:['Picnic / grab-and-go','Lunch at the house','Travel day snacks ✈️'],
  afternoon:['Pool / beach time','Nap & get ready','Free time','Travel day ✈️'],
  drinks:['Rosé at the house','Rooftop bar','Sunset toast for the bride 🥂'],
  dinner:['Private chef at the house','Dinner at the house','Bride’s big dinner 💍'],
  late:['Games & PJs at the house','Dancing','Bar hop','Early night 😴']
};
let itin = null;   // {dest, dates, stay, days:[{label, slots:{slot:'value'}}]}  value = item id or free text
const itinHasContent = () => !!(itin && decision && itin.dest===decision.dest && (itin.stay || (itin.days||[]).some(d=>Object.values(d.slots||{}).some(Boolean))));
function weekendDays(dates){
  const w = WEEKENDS.find(x=>x.dates===dates) || WEEKENDS[0];
  const out=[]; const [y,m,d] = w.start.split('-').map(Number);
  for(let i=0;i<w.len;i++){ const dt = new Date(Date.UTC(y,m-1,d+i)); out.push(dt.toLocaleDateString('en-US',{weekday:'long', month:'short', day:'numeric', timeZone:'UTC'})); }
  return out;
}
function syncItinToDecision(){
  if(!decision || !DNAME[decision.dest]) return false;
  const labels = weekendDays(decision.dates);
  if(!itin || itin.dest!==decision.dest){ itin = {dest:decision.dest, dates:decision.dates, stay:'', days:labels.map(l=>({label:l, slots:{}}))}; return true; }
  if(itin.dates!==decision.dates || itin.days.length!==labels.length){
    const old = itin.days; itin.dates = decision.dates;
    itin.days = labels.map((l,i)=>({label:l, slots:(old[i]&&old[i].slots)||{}}));
    return true;
  }
  return false;
}
function itemLikesFor(){
  const c = {}; Object.values(members).filter(m=>!m.blocked).forEach(m=>Object.entries(m.votes||{}).forEach(([k,x])=>{ if(x&&x.v>0) c[k]=(c[k]||0)+1; }));
  return c;
}
function slotDisplay(val){
  if(!val) return null;
  const it = ITEM[val];
  return it ? {text:it.title, icon:it.icon, url:it.url} : {text:val};
}
function slotOptions(slot, val, likes, dest){
  const items = ITEMS.filter(i=>i.dest===dest && SLOT_KINDS[slot].includes(i.kind)).sort((a,b)=>(likes[b.id]||0)-(likes[a.id]||0));
  const presets = PRESETS[slot] || [];
  const custom = val && !ITEM[val] && !presets.includes(val);
  return `<option value="">—</option>
    <optgroup label="Group favorites in ${esc(DNAME[dest])}">${items.map(i=>`<option value="${i.id}" ${val===i.id?'selected':''}>${esc(i.title)}${likes[i.id]?` · ${likes[i.id]}♥`:''}</option>`).join('')}</optgroup>
    <optgroup label="Ideas">${presets.map(p=>`<option value="${esc(p)}" ${val===p?'selected':''}>${esc(p)}</option>`).join('')}</optgroup>
    ${custom?`<option value="${esc(val)}" selected>✏️ ${esc(val)}</option>`:''}
    <option value="__custom">✏️ Write my own…</option>`;
}
function builderHTML(likes){
  if(syncItinToDecision()) saveItin();
  const dest = itin.dest;
  const stays = ITEMS.filter(i=>i.dest===dest && i.tab==='stays').sort((a,b)=>(likes[b.id]||0)-(likes[a.id]||0));
  const stayCustom = itin.stay && !ITEM[itin.stay];
  return `<div class="panel builder">
    <div class="sub" style="color:var(--tide)">The last call</div>
    <h3>2 · Build the itinerary 🗓</h3>
    <p class="hint">${esc(DNAME[dest])} · ${esc(itin.dates)}. Fill each box from the group’s favorites (♥ = how many girls loved it), an idea, or your own text. Changes save automatically and show up in everyone’s Itinerary tab.</p>
    <div class="stay-row"><b>🏡 Where we’re staying</b>
      <select data-stay>${`<option value="">—</option>`+stays.map(i=>`<option value="${i.id}" ${itin.stay===i.id?'selected':''}>${esc(i.title)}${likes[i.id]?` · ${likes[i.id]}♥`:''}</option>`).join('')+(stayCustom?`<option value="${esc(itin.stay)}" selected>✏️ ${esc(itin.stay)}</option>`:'')+`<option value="__custom">✏️ Write my own…</option>`}</select></div>
    <div class="itin-grid" style="--days:${itin.days.length}">
      <div class="itin-corner"></div>
      ${itin.days.map((d,di)=>`<div class="itin-day">Day ${di+1}<span>${esc(d.label)}</span></div>`).join('')}
      ${SLOTS.map(([s,ic,label])=>`<div class="itin-slot">${ic} ${label}</div>${itin.days.map((d,di)=>`<div class="itin-cell ${d.slots[s]?'filled':''}"><select data-cell="${di}|${s}">${slotOptions(s, d.slots[s]||'', likes, dest)}</select></div>`).join('')}`).join('')}
    </div>
    <div style="display:flex;gap:10px;justify-content:space-between;align-items:center;margin-top:16px;flex-wrap:wrap">
      <span class="hint" id="itinStatus" style="margin:0"></span>
      <div style="display:flex;gap:10px"><button class="pill" data-tab="itinerary">Preview itinerary</button><button class="pill danger" id="itinClear">Clear all boxes</button></div>
    </div>
  </div>`;
}
let itinTimer=null;
function saveItin(){
  clearTimeout(itinTimer);
  const st = $('#itinStatus'); if(st) st.textContent = 'Saving…';
  itinTimer = setTimeout(async ()=>{
    try{ await api('/api/admin/itinerary',{method:'POST', body:{itinerary:itin}}); const s=$('#itinStatus'); if(s) s.textContent='Saved ✓'; renderTabs(); }
    catch(e){ const s=$('#itinStatus'); if(s) s.textContent = 'Couldn’t save: '+(e.message||'try again'); }
  }, 500);
}
function askCustom(sel, apply){
  const box = document.createElement('div'); box.className='custom-edit';
  box.innerHTML = `<input maxlength="120" placeholder="Type your plan…"><button class="pill solid">Add</button>`;
  sel.replaceWith(box); const inp = box.querySelector('input'); inp.focus();
  const done = ()=>{ const v = inp.value.trim(); apply(v); renderBride(); };
  box.querySelector('button').addEventListener('click', done);
  inp.addEventListener('keydown', e=>{ if(e.key==='Enter') done(); if(e.key==='Escape') renderBride(); });
}
document.addEventListener('change', e=>{
  const c = e.target.closest('[data-cell]');
  if(c && itin){ const [di, s] = c.dataset.cell.split('|');
    const apply = v => { if(v) itin.days[+di].slots[s]=v; else delete itin.days[+di].slots[s]; saveItin(); };
    if(c.value==='__custom') return askCustom(c, apply);
    apply(c.value); c.parentElement.classList.toggle('filled', !!c.value); return; }
  const st = e.target.closest('[data-stay]');
  if(st && itin){ const apply = v => { itin.stay = v; saveItin(); };
    if(st.value==='__custom') return askCustom(st, apply);
    apply(st.value); }
});
function renderItinerary(){
  const el = $('#itin');
  if(!itinHasContent()){ el.innerHTML = `<div class="panel" style="text-align:center"><h3>Coming soon ✨</h3><p class="hint">Bianca hasn’t built the itinerary yet. Check back soon!</p></div>`; return; }
  const stay = slotDisplay(itin.stay);
  $('#itin-sub').textContent = `${DNAME[itin.dest]} · ${itin.dates}`;
  el.innerHTML = `${stay?`<div class="panel stay-card"><div class="sub">Home base</div><h3>${stay.url?`<a href="${stay.url}" target="_blank" rel="noopener">${esc(stay.text)} ↗</a>`:esc(stay.text)}</h3></div>`:''}
    <div class="itin-days">${itin.days.map((d,di)=>`<div class="panel day-card"><div class="sub" style="color:var(--tide)">Day ${di+1}</div><h3>${esc(d.label)}</h3>
      <ul class="day-list">${SLOTS.filter(([s])=>d.slots[s]).map(([s,ic,label])=>{ const x=slotDisplay(d.slots[s]); return `<li><span class="when">${ic} ${label}</span><span class="what">${x.url?`<a href="${x.url}" target="_blank" rel="noopener">${esc(x.text)}</a>`:esc(x.text)}</span></li>`; }).join('') || '<li><span class="what" style="color:var(--muted)">Free day — details coming</span></li>'}</ul></div>`).join('')}</div>`;
}

// ---------- decision banner ----------
function renderBanner(){
  $('#banner').innerHTML = decision && DNAME[decision.dest] ? `<div class="banner">✨ It\u2019s official — Bianca\u2019s bachelorette is headed to <b>${esc(DNAME[decision.dest])}</b>${decision.dates?` · ${esc(decision.dates)}`:''} ✨</div>` : '';
}

// ---------- trip dates (Aug/Sep 2027) ----------
const WEEKENDS = [
  {id:'labor-day', label:'Labor Day weekend', dates:'Thu Sep 2 – Mon Sep 6, 2027', start:'2027-09-02', len:5, off:'1 day off (Fri)', nights:4, star:true,
   note:'Fly in Thursday night after work. Labor Day (Mon Sep 6) is a holiday for work and school, so you get 4 nights for just 1 day off. The best option for Napa and Nantucket. It’s also the busiest, priciest weekend, so book early.'},
  {id:'labor-day-sat', label:'Labor Day, no days off', dates:'Sat Sep 4 – Mon Sep 6, 2027', start:'2027-09-04', len:3, off:'0 days off', nights:2,
   note:'Fly out Saturday morning, home Monday evening. Works best for short flights: Charleston, the Keys, Boston, NYC.'},
  ...[['Aug 6 – Aug 8','Aug 5','2027-08-06'],['Aug 13 – Aug 15','Aug 12','2027-08-13'],['Aug 20 – Aug 22','Aug 19','2027-08-20'],['Aug 27 – Aug 29','Aug 26','2027-08-27'],
      ['Sep 10 – Sep 12','Sep 9','2027-09-10'],['Sep 17 – Sep 19','Sep 16','2027-09-17'],['Sep 24 – Sep 26','Sep 23','2027-09-24']]
     .map(([w,thu,start])=>({id:'wk-'+slug(w), label:'Fri–Sun weekend', dates:`Fri ${w}, 2027`, start, len:3, off:'1 day off (Fri)', nights:2,
        note:`Fly out Friday morning, home Sunday night. Or leave Thursday evening (${thu}) after work for an extra night, still just Friday off.`}))
];
function renderDates(){
  $('#dates').innerHTML = WEEKENDS.map(w=>`<div class="wk ${w.star?'star':''}">
    ${w.star?'<span class="tag-b">top pick</span>':''}
    <div class="wk-l">${esc(w.label)}</div><div class="wk-d">${esc(w.dates)}</div>
    <div class="wk-off">${esc(w.off)} · ${w.nights} nights</div><p>${esc(w.note)}</p>${superBtn('week--'+w.id,'weekend')}</div>`).join('');
  $('#datefit').innerHTML = D.map(d=>`<div class="bar-row" style="grid-template-columns:140px 1fr;align-items:start"><span class="lbl">${d.name}</span><span style="color:var(--muted);font-size:14px">${esc(d.dateFit)}</span></div>`).join('');
}

// ---------- overview (static guide) ----------
const total = d => Object.values(d.scores).reduce((a,b)=>a+b,0);
const dots = n => '<span class="dots">' + [1,2,3,4,5].map(i=>`<i class="${i<=n?'f':''}"></i>`).join('') + '</span>';
function renderQuick(){
  $('#quick').innerHTML = D.map(d => `
    <div class="qcard" data-goto="${d.id}">
      <h3>${d.name}</h3><div class="tag">${d.vibe}</div>
      <div class="qrow"><span>Flight</span><span>${d.fltShort}</span></div>
      <div class="qrow"><span>Door to door</span><span>${d.time.replace(' door to door','')}</span></div>
      <div class="qrow"><span>Cost</span><span>${d.cost}</span></div>
      <div class="qrow"><span>Score</span><span>${total(d)} / 30</span></div>
      ${superBtn('dest--'+d.id,'destination')}
    </div>`).join('');
}
let sortKey='total', sortDir=-1;
function renderTable(){
  const cols = [['name','Destination'],['classy','Classy'],['wine','Wine'],['shop','Shopping'],['spa','Spa'],['dine','Dining'],['travel','Getting there'],['cost','Cost'],['total','Total']];
  const val = (d,k) => k==='name'?d.name : k==='total'?total(d) : k==='cost'?d.cost.length : d.scores[k];
  const rows = [...D].sort((a,b)=>{const x=val(a,sortKey), y=val(b,sortKey); return (x>y?1:x<y?-1:0)*sortDir;});
  $('#tbl').innerHTML = '<thead><tr>' + cols.map(([k,l])=>`<th><button data-sort="${k}">${l}${sortKey===k?(sortDir<0?' ↓':' ↑'):''}</button></th>`).join('') + '</tr></thead><tbody>' +
    rows.map(d=>`<tr><td class="dest">${d.name}</td>${['classy','wine','shop','spa','dine','travel'].map(k=>`<td>${dots(d.scores[k])}</td>`).join('')}<td>${d.cost}</td><td class="total">${total(d)}</td></tr>`).join('') + '</tbody>';
}
const li = arr => arr.map(([a,b])=>`<li><strong>${a}</strong>${b?` <span>— ${b}</span>`:''}</li>`).join('');
function renderDests(){
  $('#dests').innerHTML = D.map((d,i)=>`
    <div class="dest-sec" id="g-${d.id}"><div class="wrap">
      <div class="dhead"><div><div class="num">No. ${String(i+1).padStart(2,'0')} · ${d.state}</div><h2>${d.name}</h2><div class="vibe">${d.vibe}</div><p>${d.intro}</p></div>
        <div class="facts"><div><b>Flights</b><span>${d.flight}</span></div><div><b>Travel time</b><span>${d.time}</span></div><div><b>Days off</b><span>${d.dateFit}</span></div><div><b>Aug / Sep</b><span>${d.weather}</span></div><div><b>Cost</b><span>${d.cost}</span></div></div></div>
      <div class="cats">
        ${ORDER.map(k=>`<div class="cat" data-cat="${k}"><h4><span class="bub">${ICONS[k]}</span>${CAT_LABELS[k]}</h4><ul>${li(d[k])}</ul></div>`).join('')}
        <div class="cat stay" data-cat="stay"><h4><span class="bub">🏡</span>Where to stay</h4><div class="staygrid">
          <div><div class="sub">Hotels</div><ul>${d.hotels.map(([a,b])=>`<li><strong><a href="${gmaps(a+' '+d.name)}" target="_blank" rel="noopener">${a}</a></strong> <span>— ${b}</span></li>`).join('')}</ul></div>
          <div><div class="sub">Airbnb / rentals</div><p style="color:#C8DDEC;font-size:14.5px">${d.airbnb.text}</p><a class="btn" href="${airbnb(d.airbnb.q)}" target="_blank" rel="noopener">Browse homes for 8 →</a></div>
        </div></div>
      </div>
      <div class="note"><strong>Planner\u2019s note:</strong> ${d.note}</div>
    </div></div>`).join('');
}
function renderFilters(){
  const opts = [['all','Everything'],...ORDER.map(k=>[k,ICONS[k]+' '+CAT_LABELS[k].split(' ')[0]]),['stay','🏡 Stays']];
  $('#filters').innerHTML = opts.map(([k,l],i)=>`<button class="fbtn ${i===0?'on':''}" data-f="${k}">${l}</button>`).join('');
}

// ---------- clicks ----------
const armed = new Set();
document.addEventListener('click', async e=>{
  const t = e.target.closest('[data-tab]'); if(t){ e.preventDefault(); go(t.dataset.tab); return; }
  if(e.target.closest('#openJoin') || e.target.closest('[data-join]')){ e.preventDefault(); openJoin(); return; }
  const g = e.target.closest('[data-goto]'); if(g){ document.getElementById('g-'+g.dataset.goto).scrollIntoView({behavior:'smooth'}); return; }
  const sc = e.target.closest('[data-scroll]'); if(sc){ document.getElementById(sc.dataset.scroll).scrollIntoView({behavior:'smooth'}); return; }
  const s = e.target.closest('[data-sort]'); if(s){ const k=s.dataset.sort; if(sortKey===k) sortDir*=-1; else {sortKey=k; sortDir=k==='name'||k==='cost'?1:-1;} renderTable(); return; }
  const f = e.target.closest('[data-f]'); if(f){ document.querySelectorAll('.fbtn').forEach(b=>b.classList.toggle('on',b===f)); const k=f.dataset.f; document.querySelectorAll('.cat').forEach(c=>c.classList.toggle('hide',k!=='all'&&c.dataset.cat!==k)); return; }
  const un = e.target.closest('[data-unlike]'); if(un){ delete votes[un.dataset.unlike]; persist(); renderPicks(); return; }
  if(e.target.closest('#resetPicks')){ const b=e.target.closest('#resetPicks'); if(!armed.has('reset')){ armed.add('reset'); b.textContent='Tap again to clear all picks'; b.classList.add('arm'); setTimeout(()=>{armed.delete('reset'); if(b.isConnected){b.textContent='Start over'; b.classList.remove('arm');}},3500); return; } armed.delete('reset'); votes={}; persist(); renderPicks(); toast('Picks cleared'); return; }
  if(e.target.closest('#logout')){ logout(); return; }
  const md = e.target.closest('[data-mode]'); if(md){ e.preventDefault(); setJoinMode(md.dataset.mode); return; }
  const rm = e.target.closest('[data-remove]');
  if(rm){ const id=rm.dataset.remove; if(!armed.has(id)){ armed.add(id); rm.textContent='Confirm remove?'; rm.classList.add('arm'); setTimeout(()=>{armed.delete(id); if(rm.isConnected){rm.textContent='Remove'; rm.classList.remove('arm');}},3500); return; }
    armed.delete(id); rm.disabled=true;
    try{ await api('/api/admin/block',{method:'POST', body:{id:Number(id), blocked:true}}); toast(`${members[id]?.name||'They'} can no longer access the page`); await loadMembers(); }catch(err){ toast(err.message||'Could not remove'); rm.disabled=false; }
    return; }
  const rs = e.target.closest('[data-restore]'); if(rs){ rs.disabled=true; try{ await api('/api/admin/block',{method:'POST', body:{id:Number(rs.dataset.restore), blocked:false}}); toast('Access restored'); await loadMembers(); }catch(err){ toast(err.message||'Could not restore'); rs.disabled=false; } return; }
  const dc = e.target.closest('[data-decide]'); if(dc){ try{ const dates = $('#decideDates')?.value || ''; await api('/api/admin/decision',{method:'POST', body:{dest:dc.dataset.decide, dates}}); decision={dest:dc.dataset.decide, dates}; renderBanner(); renderBride(); toast(`It’s ${DNAME[dc.dataset.decide]}! 🎉`); }catch(err){ toast(err.message||'Could not save the decision'); } return; }
  if(e.target.closest('#itinClear') && itin){ const b=e.target.closest('#itinClear'); if(!armed.has('itin')){ armed.add('itin'); b.textContent='Tap again to clear'; b.classList.add('arm'); setTimeout(()=>{armed.delete('itin'); if(b.isConnected){b.textContent='Clear all boxes'; b.classList.remove('arm');}},3500); return; }
    armed.delete('itin'); itin.stay=''; itin.days.forEach(d=>d.slots={}); saveItin(); renderBride(); return; }
  if(e.target.closest('#clearDecision')){ try{ await api('/api/admin/decision',{method:'POST', body:{dest:null}}); decision=null; renderBanner(); renderBride(); }catch(err){} return; }
});
$('#btn-yes').addEventListener('click', ()=>vote(1));
$('#btn-no').addEventListener('click', ()=>vote(-1));
$('#btn-back').addEventListener('click', undo);
$('#btn-super').addEventListener('click', ()=>superTopCard());
$('#destFilter').addEventListener('change', e=>{ destFilter[currentTab]=e.target.value; renderSwipe(); });
$('#joinCancel').addEventListener('click', ()=>$('#joinModal').classList.remove('on'));
$('#joinPass').addEventListener('keydown', e=>{ if(e.key==='Enter') doJoin(); });
$('#joinUser').addEventListener('keydown', e=>{ if(e.key==='Enter') $('#joinPass').focus(); });
$('#joinGo').addEventListener('click', doJoin);
$('#joinName').addEventListener('keydown', e=>{ if(e.key==='Enter') doJoin(); });
$('#joinModal').addEventListener('click', e=>{ if(e.target.id==='joinModal') $('#joinModal').classList.remove('on'); });

// ---------- server wiring ----------
async function loadMembers(){
  if(!isAdmin()) return;
  try{
    const r = await api('/api/admin/members');
    members = {}; blocked = {};
    r.members.forEach(m=>{ members[m.id]=m; if(m.blocked) blocked[m.id]={name:m.name}; });
    const busy = document.activeElement && document.activeElement.closest && document.activeElement.closest('#view-bride select, #view-bride input');
    if(currentTab==='bride' && !busy) renderBride();
  }catch(e){ if(e.status===403 || e.status===401){ stopAdminPoll(); } }
}
function startAdminPoll(){ if(adminPoll) return; loadMembers(); adminPoll = setInterval(()=>{ if(currentTab==='bride' && !document.hidden) loadMembers(); }, 15000); }
function stopAdminPoll(){ clearInterval(adminPoll); adminPoll=null; }
async function initCloud(){
  try{
    const r = await api('/api/me');
    cloud = 'on'; decision = r.decision || null; itin = r.itinerary || null;
    if(r.blocked){ $('#lock').classList.add('on'); me=null; lsSet('bvMe',null); }
    else if(r.user){ me = r.user; lsSet('bvMe', me); mergeVotes(r.votes); if(JSON.stringify(r.votes||{}) !== JSON.stringify(votes)) persist(); }
    else { me = null; lsSet('bvMe', null); }
  }catch(e){ cloud = 'off'; }
  afterAuth();
}
setInterval(async ()=>{ if(cloud!=='on' || document.hidden) return; try{ const r = await api('/api/me'); decision = r.decision||null; if(!isAdmin()) itin = r.itinerary||null; renderBanner(); renderTabs(); if(currentTab==='itinerary') renderItinerary(); if(r.blocked) $('#lock').classList.add('on'); }catch(e){} }, 60000);

