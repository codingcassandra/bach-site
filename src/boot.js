// ---------- boot ----------
renderQuick(); renderTable(); renderFilters(); renderDests(); renderDates(); renderAcct(); renderBanner();
me = null;
go((location.hash||'#overview').slice(1), false);
if(!lsGet('bvTourDone', false)) setTimeout(()=>{ if(!document.querySelector('.modal-bg.on')) startTour(); }, 600);
initCloud();
