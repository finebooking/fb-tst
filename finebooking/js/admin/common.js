// Shared helpers for Super Admin pages.
async function audit(action, target, detail){
  try{ await fbDb.collection('auditLogs').add({action, target, detail: detail || '', by: fbAuth.currentUser.uid, at: Date.now()}); }
  catch(e){ console.warn('audit log not saved', e); }
}
function fmt(ts){
  return ts ? new Date(ts).toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}) : '—';
}
function badge(s){ s = s || 'pending'; return `<span class="badge ${esc(s)}">${esc(s)}</span>`; }
function waLink(phone){ const n = String(phone||'').replace(/[^0-9]/g,''); return n ? `https://wa.me/${n}` : ''; }
function chunk(arr, n){ const out=[]; for(let i=0;i<arr.length;i+=n) out.push(arr.slice(i,i+n)); return out; }

// Generic "load 25 at a time" list. makeQuery() returns a Firestore query; render(rows) -> HTML for one row.
function pagedList({content, makeQuery, rowHtml, size=25, filters=null, searchText=null, empty='Nothing here yet.'}){
  content.innerHTML = '<div id="tools"></div><div class="rows" id="rows"></div><div class="err" id="err"></div><div class="more"><button class="btn ghost" id="more">Load more</button></div>';
  const rowsEl = content.querySelector('#rows'), moreBtn = content.querySelector('#more'), errEl = content.querySelector('#err'), tools = content.querySelector('#tools');
  let all = [], last = null, done = false, chip = 'all', q = '';
  if(filters){
    tools.innerHTML = '<div class="chips">' + filters.map((f,i)=>`<button class="chip ${i?'':'on'}" data-f="${esc(f)}">${esc(f)}</button>`).join('') + '</div>';
  }
  if(searchText){ tools.insertAdjacentHTML('beforeend','<input class="search" id="q" placeholder="Search this list">'); }
  function draw(){
    const rows = all.filter(r => (chip==='all' || (r.data.status||'pending')===chip) && (!q || searchText(r.data).toLowerCase().includes(q)));
    rowsEl.innerHTML = rows.length ? rows.map(r => rowHtml(r.id, r.data)).join('') : `<div class="card empty"><p>${esc(empty)}</p></div>`;
    moreBtn.style.display = done ? 'none' : '';
  }
  async function load(){
    moreBtn.disabled = true; errEl.textContent = '';
    try{
      let qry = makeQuery().limit(size); if(last) qry = qry.startAfter(last);
      const snap = await qry.get();
      snap.docs.forEach(d => all.push({id:d.id, data:d.data()}));
      if(snap.docs.length) last = snap.docs[snap.docs.length-1];
      if(snap.docs.length < size) done = true;
    }catch(e){ errEl.textContent = 'Could not load: ' + e.message + ' (check your Firestore rules allow admin to read this).'; }
    moreBtn.disabled = false; draw();
  }
  tools.addEventListener('click', e => { const b = e.target.closest('.chip'); if(!b) return;
    tools.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c===b)); chip = b.dataset.f; draw(); });
  tools.addEventListener('input', e => { if(e.target.id==='q'){ q = e.target.value.trim().toLowerCase(); draw(); } });
  moreBtn.onclick = load;
  load();
  return { all: () => all, redraw: draw, reload: () => { all=[]; last=null; done=false; return load(); } };
}
