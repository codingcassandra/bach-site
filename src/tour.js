// ---------- guided tour (works for guests, no account needed) ----------
const TOUR = [
  {tab:'overview', title:'Welcome to Bianca’s bach planner 👰‍♀️', text:'This quick tour shows you everything you can do here. It takes about a minute, and you don’t need an account.'},
  {tab:'overview', el:'#swipe-hub .start-big', title:'Start swiping', text:'This is the main event. Swipe through activities, restaurants, shops and places to stay in all 7 destinations.'},
  {tab:'overview', el:'#swipe-hub .hub-tiles', title:'Pick a category', text:'Jump into any category. The bars fill up as you go, so you always know what’s left.'},
  {tab:'activities', el:'#deck .card.top', title:'Love it or pass', text:'Drag the card right if you love it, left if you’d pass. Tap the photo or “Visit website” to see the real place.'},
  {tab:'activities', el:'.actions', title:'Or use the buttons', text:'♥ to love, ✕ to pass, ↺ to undo your last swipe. On a computer, the ← → arrow keys work too.'},
  {tab:'activities', el:'#btn-super', title:'⭐ Super like your #1', text:'Found THE one? Tap ★ to make it your top pick. You get one per category (activity, restaurant, shopping and stay), and we’ll ask you to confirm first.'},
  {tab:'activities', el:'#destFilter', title:'Focus on one destination', text:'Only care about Key West or Napa? Filter the deck to one place.'},
  {tab:'activities', el:'#mini-tally', title:'Watch your favorites add up', text:'Every ♥ counts toward a destination, so you can see which trip you’re leaning toward.'},
  {tab:'my-picks', el:'#tabs [data-tab="my-picks"]', title:'My Picks', text:'Your top picks up top, then everything you loved grouped by destination. Change a super like or remove a pick anytime.'},
  {tab:'suggest', el:'#tabs [data-tab="suggest"]', title:'💡 Suggest something', text:'Know a restaurant, activity, shop or place to stay that’s missing? Add it here with a link and a note. Everyone can see the suggestions, and you don’t need an account.'},
  {tab:'overview', el:'#quick .qcard .superbtn', title:'Super like a destination', text:'Further down Home are the destination guides. Tap ☆ Super like on your favorite destination, and do the same on your favorite weekend under “When to go”.'},
  {tab:'overview', el:'#acct', title:'Sign up (optional)', text:'Guests can swipe freely, but picks stay on this device. Create a quick account so your picks are saved and Bianca can see them on her Bride’s Dashboard.'},
  {tab:'overview', title:'That’s it! 🥂', text:'Once Bianca picks the destination, the plan and the itinerary show up here for everyone. Now go swipe!', final:true},
];
let tourStep = -1;
const tourOpen = () => tourStep >= 0;
function startTour(){ tourStep = 0; $('#tour').classList.add('on'); showTourStep(); }
function endTour(go2){
  tourStep = -1; $('#tour').classList.remove('on'); lsSet('bvTourDone', true);
  if(go2) go(go2);
}
function showTourStep(){
  const s = TOUR[tourStep]; if(!s) return endTour();
  if(currentTab !== s.tab) go(s.tab);
  const pop = $('#tour-pop'), hole = $('#tour-hole');
  pop.innerHTML = `<div class="tstep">${tourStep+1} of ${TOUR.length}</div><h4>${s.title}</h4><p>${s.text}</p>
    <div class="tbtns">${tourStep ? '<button class="pill" id="tourBack">Back</button>' : '<button class="pill" id="tourSkip">Skip tour</button>'}
    ${s.final ? '<button class="pill solid" id="tourGo">Start swiping ♥</button>' : `<button class="pill solid" id="tourNext">${tourStep ? 'Next' : 'Show me around'} →</button>`}</div>
    <button class="tclose" id="tourClose" aria-label="Close tour">✕</button>`;
  const el = s.el && document.querySelector(s.el);
  if(!el){ hole.style.display='none'; pop.classList.add('center'); pop.style.top=pop.style.left=''; $('#tour').classList.add('dim'); return; }
  $('#tour').classList.remove('dim'); pop.classList.remove('center'); hole.style.display='block';
  el.scrollIntoView({block:'center', inline:'center', behavior:'instant'});
  requestAnimationFrame(()=>placeTour(el));
}
function placeTour(el){
  if(!tourOpen()) return;
  const r = el.getBoundingClientRect(), pad = 8, hole = $('#tour-hole'), pop = $('#tour-pop');
  const top = Math.max(r.top - pad, 4), h = Math.min(r.height + pad*2, innerHeight - 8);
  Object.assign(hole.style, {top:top+'px', left:(r.left-pad)+'px', width:(r.width+pad*2)+'px', height:h+'px'});
  const pw = Math.min(340, innerWidth - 24); pop.style.width = pw+'px';
  const ph = pop.offsetHeight, below = top + h + 12, above = top - ph - 12;
  let y = below + ph < innerHeight ? below : above > 0 ? above : innerHeight - ph - 12;
  let x = Math.min(Math.max(r.left + r.width/2 - pw/2, 12), innerWidth - pw - 12);
  pop.style.top = y+'px'; pop.style.left = x+'px';
}
addEventListener('resize', ()=>{ if(tourOpen()) showTourStep(); });
document.addEventListener('click', e=>{
  if(e.target.closest('[data-tour]')){ e.preventDefault(); startTour(); return; }
  if(!tourOpen()) return;
  if(e.target.closest('#tourNext')){ tourStep++; showTourStep(); }
  else if(e.target.closest('#tourBack')){ tourStep--; showTourStep(); }
  else if(e.target.closest('#tourSkip') || e.target.closest('#tourClose')) endTour();
  else if(e.target.closest('#tourGo')) endTour(firstSwipeTab());
}, true);
document.addEventListener('keydown', e=>{
  if(!tourOpen()) return;
  e.stopImmediatePropagation(); e.preventDefault();
  if(e.key==='Escape') endTour();
  else if(e.key==='ArrowRight' || e.key==='Enter'){ if(TOUR[tourStep].final) endTour(firstSwipeTab()); else { tourStep++; showTourStep(); } }
  else if(e.key==='ArrowLeft' && tourStep){ tourStep--; showTourStep(); }
}, true);
