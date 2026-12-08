// ---------- super likes: one top pick per category ----------
// Stored in votes with v:2. Destinations and weekends use keys "dest--<id>" and "week--<id>".
function superCat(key){
  if(key.startsWith('dest--')) return 'destination';
  if(key.startsWith('week--')) return 'weekend';
  return ITEM[key] ? ITEM[key].tab : null;
}
function superCatLabel(cat){ return ({destination:'destination', weekend:'weekend', activities:'activity', restaurants:'restaurant', shopping:'shopping spot', stays:'place to stay'})[cat] || 'pick'; }
function superName(key){
  if(key.startsWith('dest--')) return DNAME[key.slice(6)] || key.slice(6);
  if(key.startsWith('week--')){ const w = WEEKENDS.find(x=>x.id===key.slice(6)); return w ? `${w.label} (${w.dates})` : key.slice(6); }
  return ITEM[key] ? ITEM[key].title : key;
}
function currentSuper(cat, v){ v = v || votes; return Object.keys(v).find(k=>v[k] && v[k].v===2 && superCat(k)===cat) || null; }
function isSuper(key){ return votes[key]?.v===2; }
var pendingSuper = null;
function askSuper(key){
  const cat = superCat(key); if(!cat) return;
  const prev = currentSuper(cat);
  pendingSuper = key;
  $('#superTitle').innerHTML = `Super like <em>${esc(superName(key))}</em>?`;
  $('#superText').innerHTML = `This makes it your <b>#1 ${superCatLabel(cat)}</b>. You get one super like per category${me?', and Bianca sees it on her dashboard':''}.` +
    (prev && prev!==key ? `<br><br>It will replace your current top ${superCatLabel(cat)}: <b>${esc(superName(prev))}</b>.` : '');
  $('#superModal').classList.add('on');
  setTimeout(()=>$('#superYes').focus(), 50);
}
function closeSuper(){ pendingSuper = null; $('#superModal').classList.remove('on'); }
function applySuper(key){
  const cat = superCat(key), prev = currentSuper(cat);
  if(prev && prev!==key){ if(ITEM[prev]) votes[prev] = {v:1, t:Date.now()}; else delete votes[prev]; }
  const top = $('#deck .card.top');
  if(TABS[currentTab] && top && top.dataset.id===key){ if(front[currentTab]===key) delete front[currentTab]; vote(2); }
  else { votes[key] = {v:2, t:Date.now()}; persist(); rerenderView(); }
  toast(`⭐ ${superName(key)} is your top ${superCatLabel(cat)}`);
}
function unSuper(key){
  if(ITEM[key]) votes[key] = {v:1, t:Date.now()}; else delete votes[key];
  persist(); rerenderView(); toast('Super like removed');
}
function rerenderView(){
  if(currentTab==='overview'){ renderDates(); renderQuick(); renderSwipeHub(); }
  else if(currentTab==='my-picks') renderPicks();
  else if(TABS[currentTab]) renderSwipe();
}
function superBtn(key, label){
  const on = isSuper(key);
  return `<button class="superbtn ${on?'on':''}" data-super="${key}" title="${on?'Remove super like':'Super like'}">${on?'★ Your top '+label:'☆ Super like'}</button>`;
}
function topPicksHTML(){
  const cats = [['destination','📍','Destination','overview'],['weekend','🗓','Weekend','overview'],['activities','🥂','Activity','activities'],['restaurants','🍽️','Restaurant','restaurants'],['shopping','🛍️','Shopping','shopping'],['stays','🏡','Place to stay','stays']];
  return `<div class="panel toppicks"><h3>⭐ Your top picks</h3><p class="hint">One super like per category. Tap ☆ on a destination, a weekend, or any card (or on your loves below) to choose.</p>
    <div class="tp-grid">${cats.map(([c,ico,lbl,tab])=>{ const k = currentSuper(c);
      return `<div class="tp ${k?'on':''}"><span class="ico">${ico}</span><div><small>${lbl}</small><b>${k?esc(superName(k)):'Not picked yet'}</b></div>${k?`<button class="x" data-unsuper="${k}">remove</button>`:`<button class="x" data-tab="${tab}" ${c==='destination'?'data-scrollto="quick-sec"':c==='weekend'?'data-scrollto="dates-sec"':''}>choose</button>`}</div>`; }).join('')}</div></div>`;
}
function brideTopPicksHTML(active){
  const cats = [['destination','📍 Destination'],['weekend','🗓 Weekend'],['activities','🥂 Activity'],['restaurants','🍽️ Restaurant'],['shopping','🛍️ Shopping'],['stays','🏡 Place to stay']];
  const rows = cats.map(([c,lbl])=>{
    const tally = {};
    active.forEach(([,m])=>{ const k = currentSuper(c, m.votes||{}); if(k){ (tally[k] ||= []).push(m.name||'Someone'); } });
    const list = Object.entries(tally).sort((a,b)=>b[1].length-a[1].length);
    return `<div class="tp-b"><h5>${lbl}</h5>${list.length ? `<ul class="picklist">${list.slice(0,4).map(([k,names])=>`<li><span>${esc(superName(k))} <small>· ${esc(names.join(', '))}</small></span><b>${names.length} ⭐</b></li>`).join('')}</ul>` : '<p class="hint">No super likes yet.</p>'}</div>`;
  }).join('');
  return `<div class="panel"><h3>⭐ The girls’ top picks</h3><p class="hint">Each girl gets one super like per category — these are the things they want most.</p><div class="tp-bgrid">${rows}</div></div>`;
}
document.addEventListener('click', e=>{
  const s = e.target.closest('[data-super]');
  if(s){ e.preventDefault(); e.stopPropagation(); const k = s.dataset.super; if(isSuper(k)) unSuper(k); else askSuper(k); return; }
  const u = e.target.closest('[data-unsuper]'); if(u){ e.preventDefault(); e.stopPropagation(); unSuper(u.dataset.unsuper); return; }
  const st = e.target.closest('[data-scrollto]'); if(st){ e.preventDefault(); e.stopPropagation(); go('overview'); setTimeout(()=>document.getElementById(st.dataset.scrollto).scrollIntoView({behavior:'smooth'}), 60); return; }
  if(e.target.closest('#superYes')){ const k = pendingSuper; closeSuper(); if(k) applySuper(k); return; }
  if(e.target.closest('#superNo') || e.target.id==='superModal') closeSuper();
}, true);
document.addEventListener('keydown', e=>{ if($('#superModal').classList.contains('on') && e.key==='Escape'){ e.stopImmediatePropagation(); closeSuper(); } }, true);
function superTopCard(){ const c = $('#deck .card.top'); if(c) askSuper(c.dataset.id); }

// ---------- suggestions tab ----------
var suggestions = null, suggestBusy = false;
var SUG_KINDS = [['activity','🥂','Activity'],['restaurant','🍽️','Restaurant'],['shopping','🛍️','Shopping'],['stay','🏡','Place to stay'],['destination','📍','Destination'],['dates','🗓','Dates'],['other','💡','Other']];
async function loadSuggestions(){
  try{ suggestions = (await api('/api/suggestions')).suggestions; }catch(e){ suggestions = suggestions || []; }
  if(currentTab==='suggest') renderSuggestList();
}
function renderSuggest(){
  $('#sug-name-row').classList.toggle('hide', !!me);
  $('#sugDest').innerHTML = `<option value="">Any / not sure</option>` + D.map(d=>`<option value="${d.id}">${d.name}</option>`).join('') + `<option value="elsewhere">Somewhere else</option>`;
  $('#sugKinds').innerHTML = SUG_KINDS.map(([k,i,l],n)=>`<label class="kchip"><input type="radio" name="sugKind" value="${k}" ${n===0?'checked':''}><span>${i} ${l}</span></label>`).join('');
  renderSuggestList(); loadSuggestions();
}
function renderSuggestList(){
  const el = $('#sugList'); if(!el) return;
  if(suggestions===null){ el.innerHTML = '<p class="hint">Loading suggestions…</p>'; return; }
  if(cloud==='off'){ el.innerHTML = '<p class="hint">Suggestions need the server, which isn’t reachable right now.</p>'; return; }
  if(!suggestions.length){ el.innerHTML = '<div class="panel" style="text-align:center"><h3>No suggestions yet</h3><p class="hint">Be the first! Know a great spot that isn’t on the cards?</p></div>'; return; }
  const K = Object.fromEntries(SUG_KINDS.map(([k,i,l])=>[k,[i,l]]));
  el.innerHTML = suggestions.map(s=>{ const [i,l] = K[s.kind] || K.other; const dn = s.dest==='elsewhere' ? 'Somewhere else' : (DNAME[s.dest]||'');
    return `<div class="sug"><div class="sug-ico">${i}</div><div class="sug-body">
      <div class="sug-k">${l}${dn?' · '+esc(dn):''}</div>
      <h4>${s.link?`<a href="${esc(s.link)}" target="_blank" rel="noopener nofollow">${esc(s.title)} ↗</a>`:esc(s.title)}</h4>
      ${s.note?`<p>${esc(s.note)}</p>`:''}
      <div class="sug-by">Suggested by ${esc(s.name)} · ${new Date(s.at).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</div></div>
      ${s.canDelete?`<button class="x" data-delsug="${s.id}">remove</button>`:''}</div>`; }).join('');
}
async function submitSuggestion(){
  if(suggestBusy) return;
  const body = { kind: (document.querySelector('input[name="sugKind"]:checked')||{}).value, dest: $('#sugDest').value, title: $('#sugTitle').value, link: $('#sugLink').value, note: $('#sugNote').value, name: $('#sugName').value };
  if(!body.title.trim()){ toast('Add the name of the place or idea'); $('#sugTitle').focus(); return; }
  if(!me && !body.name.trim()){ toast('Add your name so Bianca knows who it’s from'); $('#sugName').focus(); return; }
  suggestBusy = true; $('#sugGo').disabled = true;
  try{
    const r = await api('/api/suggestions', {method:'POST', body});
    (suggestions ||= []).unshift(r.suggestion);
    ['#sugTitle','#sugLink','#sugNote'].forEach(s=>$(s).value='');
    renderSuggestList(); toast('Thanks! Your suggestion was added 💡');
  }catch(err){ toast(err.message || 'Could not send that'); }
  suggestBusy = false; $('#sugGo').disabled = false;
}
document.addEventListener('click', async e=>{
  if(e.target.closest('#sugGo')){ e.preventDefault(); submitSuggestion(); return; }
  const d = e.target.closest('[data-delsug]');
  if(d){ e.preventDefault(); d.disabled = true;
    try{ await api('/api/suggestions/'+d.dataset.delsug, {method:'DELETE'}); suggestions = suggestions.filter(s=>String(s.id)!==d.dataset.delsug); renderSuggestList(); toast('Suggestion removed'); }
    catch(err){ toast(err.message||'Could not remove'); d.disabled = false; } }
});
