function esc(s){ return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function comingSoon(el, what, round){
  el.innerHTML = `<div class="card empty"><h2>${esc(what)}</h2><p>This page is set up and protected. The tools arrive in ${esc(round)}.</p></div>`;
}

function fmt(ts){ return ts ? new Date(ts).toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}) : '—'; }
function badge(s){ s = s || 'pending'; return `<span class="badge ${esc(String(s).replace(/_/g,' '))}">${esc(String(s).replace(/_/g,' '))}</span>`; }
function waLink(p){ const n = String(p||'').replace(/[^0-9]/g,''); return n ? `https://wa.me/${n}` : ''; }
function chunk(a,n){ const o=[]; for(let i=0;i<a.length;i+=n) o.push(a.slice(i,i+n)); return o; }
function today(){ return new Date().toISOString().slice(0,10); }
function ugx(n){ return 'UGX ' + Number(n||0).toLocaleString(); }
