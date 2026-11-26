startPage('admin','businesses','Businesses').then(() => {
  const content = document.getElementById('content');
  const list = pagedList({
    content, filters:['all','pending','approved','rejected','suspended'],
    searchText: d => [d.name,d.type,d.phone].join(' '),
    makeQuery: () => fbDb.collection('businesses').orderBy('createdAt','desc'),
    empty: 'No businesses in this view.',
    rowHtml: (id,d) => `<div class="row"><div class="info"><b>${esc(d.name)} ${badge(d.status)}</b>
      <small>${esc(d.type)} · ${esc(d.phone)} · registered ${fmt(d.createdAt)}</small></div>
      <div class="acts">${actions(id,d.status)}${d.phone?`<a class="btn ghost" href="${waLink(d.phone)}" target="_blank" rel="noopener">WhatsApp</a>`:''}</div></div>`
  });
  function actions(id,s){
    const b = (to,label,cls='') => `<button class="btn ${cls}" data-id="${esc(id)}" data-to="${to}">${label}</button>`;
    if(s==='approved') return b('suspended','Suspend','ghost');
    if(s==='suspended'||s==='rejected') return b('approved','Approve');
    return b('approved','Approve') + b('rejected','Reject','ghost');
  }
  content.addEventListener('click', async e => {
    const btn = e.target.closest('button[data-to]'); if(!btn) return;
    const id = btn.dataset.id, to = btn.dataset.to, row = list.all().find(r => r.id===id);
    if(!row) return;
    if(!confirm(`Set "${row.data.name}" to ${to}?`)) return;
    btn.disabled = true;
    try{
      const batch = fbDb.batch();
      batch.update(fbDb.collection('businesses').doc(id), {status:to, reviewedAt:Date.now()});
      if(row.data.ownerUid) batch.update(fbDb.collection('users').doc(row.data.ownerUid), {status:to});
      await batch.commit();
      await audit('business.'+to, 'businesses/'+id, row.data.name);
      row.data.status = to; list.redraw();
    }catch(err){ alert('Could not update: '+err.message); btn.disabled = false; }
  });
});
