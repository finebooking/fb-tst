startPage('admin','users','Users').then(ctx => {
  const content = document.getElementById('content');
  const list = pagedList({
    content, filters:['all','pending','approved','suspended'],
    searchText: d => [d.email,d.businessName,d.businessType,d.role].join(' '),
    makeQuery: () => fbDb.collection('users').orderBy('createdAt','desc'),
    empty: 'No users in this view.',
    rowHtml: (id,d) => {
      const isMe = id === ctx.user.uid, isAdm = d.role === 'admin';
      const act = (isMe||isAdm) ? '<span class="badge">admin</span>'
        : d.status==='suspended' ? `<button class="btn" data-id="${esc(id)}" data-to="approved">Reactivate</button>`
        : `<button class="btn ghost" data-id="${esc(id)}" data-to="suspended">Suspend</button>`;
      return `<div class="row"><div class="info"><b>${esc(d.email||id)} ${badge(d.status)}</b>
        <small>${esc(d.businessName||'—')} · ${esc(d.businessType||d.role)} · joined ${fmt(d.createdAt)}</small></div><div class="acts">${act}</div></div>`;
    }
  });
  content.addEventListener('click', async e => {
    const btn = e.target.closest('button[data-to]'); if(!btn) return;
    const id = btn.dataset.id, to = btn.dataset.to, row = list.all().find(r => r.id===id); if(!row) return;
    if(!confirm(`Set ${row.data.email} to ${to}?`)) return;
    btn.disabled = true;
    try{
      await fbDb.collection('users').doc(id).update({status:to});
      await audit('user.'+to, 'users/'+id, row.data.email);
      row.data.status = to; list.redraw();
    }catch(err){ alert('Could not update: '+err.message); btn.disabled = false; }
  });
});
