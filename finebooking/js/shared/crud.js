// Generic add / edit / delete list for a collection owned by the signed-in business.
function scopedCrud({el, ctx, col, title, fields, rowInfo, allowAdd=true, allowDelete=true, addLabel='Add', onChange}){
  el.innerHTML = `<div class="card"><div class="head"><h2>${esc(title)}</h2>${allowAdd?`<button class="btn" data-add>${esc(addLabel)}</button>`:''}</div>
    <div class="rows" data-rows>Loading…</div></div><div class="card formcard" data-form hidden></div>`;
  const rowsEl = el.querySelector('[data-rows]'), formEl = el.querySelector('[data-form]');
  let docs = [];
  async function load(){
    try{ docs = await myDocs(col, ctx); }catch(e){ rowsEl.innerHTML = `<div class="err">Could not load: ${esc(e.message)}</div>`; return; }
    docs.sort((a,b) => (a.createdAt||0)-(b.createdAt||0));
    rowsEl.innerHTML = docs.length ? docs.map(d => `<div class="row"><div class="info">${rowInfo(d)}</div>
      <div class="acts"><button class="btn ghost" data-edit="${esc(d.id)}">Edit</button>${allowDelete?`<button class="btn ghost" data-del="${esc(d.id)}">Delete</button>`:''}</div></div>`).join('')
      : '<p style="color:var(--soft)">Nothing here yet.</p>';
    if(onChange) onChange(docs);
  }
  function openForm(d){
    const v = d || {};
    formEl.hidden = false;
    formEl.innerHTML = `<h2>${d?'Edit':'New'}</h2>` + fields.map(f => {
      const val = Array.isArray(v[f.k]) ? v[f.k].join(', ') : (v[f.k] ?? f.def ?? '');
      const id = 'f_'+f.k;
      let input;
      if(f.type==='select') input = `<select id="${id}">${(typeof f.opts==='function'?f.opts():f.opts).map(o => { const [ov,ol] = Array.isArray(o)?o:[o,o]; return `<option value="${esc(ov)}" ${String(val)===String(ov)?'selected':''}>${esc(ol)}</option>`; }).join('')}</select>`;
      else if(f.type==='textarea') input = `<textarea id="${id}" rows="3">${esc(val)}</textarea>`;
      else input = `<input id="${id}" type="${f.type==='number'?'number':f.type==='date'?'date':'text'}" value="${esc(val)}">`;
      return `<label for="${id}">${esc(f.label)}</label>${input}`;
    }).join('') + `<div class="acts" style="margin-top:14px"><button class="btn" data-save>Save</button><button class="btn ghost" data-cancel>Cancel</button></div><div class="err" data-err></div>`;
    formEl.scrollIntoView({behavior:'smooth', block:'nearest'});
    formEl.querySelector('[data-cancel]').onclick = () => formEl.hidden = true;
    formEl.querySelector('[data-save]').onclick = async e => {
      const out = {}; let bad = '';
      fields.forEach(f => {
        const raw = formEl.querySelector('#f_'+f.k).value.trim();
        if(f.req && !raw) bad = f.label + ' is required.';
        out[f.k] = f.type==='number' ? (raw===''?null:Number(raw)) : f.type==='list' ? raw.split(',').map(s=>s.trim()).filter(Boolean) : raw;
      });
      if(bad){ formEl.querySelector('[data-err]').textContent = bad; return; }
      e.target.disabled = true;
      try{
        const base = {ownerUid: ctx.user.uid, businessId: ctx.profile.businessId, updatedAt: Date.now()};
        if(d) await fbDb.collection(col).doc(d.id).update({...out, updatedAt: Date.now()});
        else await fbDb.collection(col).add({...base, ...out, createdAt: Date.now()});
        formEl.hidden = true; await load();
      }catch(err){ formEl.querySelector('[data-err]').textContent = 'Could not save: ' + err.message; e.target.disabled = false; }
    };
  }
  el.addEventListener('click', async e => {
    if(e.target.closest('[data-add]')) return openForm(null);
    const ed = e.target.closest('[data-edit]'); if(ed) return openForm(docs.find(x => x.id===ed.dataset.edit));
    const dl = e.target.closest('[data-del]');
    if(dl && confirm('Delete this? This cannot be undone.')){ try{ await fbDb.collection(col).doc(dl.dataset.del).delete(); await load(); }catch(err){ alert(err.message); } }
  });
  load();
  return { reload: load, docs: () => docs };
}
