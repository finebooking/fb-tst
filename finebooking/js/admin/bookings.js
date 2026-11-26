startPage('admin','bookings','Bookings').then(() => {
  const content = document.getElementById('content');
  const STATUSES = ['pending','confirmed','declined'];
  const list = pagedList({
    content, filters:['all',...STATUSES],
    searchText: d => [d.reference,d.listingName,d.guestName,d.guestPhone,d.location].join(' '),
    makeQuery: () => fbDb.collection('bookings').orderBy('createdAt','desc'),
    empty: 'No bookings in this view.',
    rowHtml: (id,d) => {
      const when = d.bookingType==='table' ? `${esc(d.checkIn)} ${esc(d.reservationTime||'')}` : `${esc(d.checkIn)} → ${esc(d.checkOut)}`;
      const wa = waLink(d.guestPhone);
      return `<div class="row"><div class="info"><b>${esc(d.listingName)} ${badge(d.status)}</b>
        <small>${esc(d.reference)} · ${d.bookingType==='table'?'Table':'Stay'} · ${when} · ${esc(d.guests)} guest(s)</small>
        <small>${esc(d.guestName)} · ${esc(d.guestPhone)} · requested ${fmt(d.createdAt)}</small></div>
        <div class="acts"><select data-ref="${esc(id)}">${STATUSES.map(s=>`<option value="${s}" ${(d.status||'pending')===s?'selected':''}>${s}</option>`).join('')}</select>
        ${wa?`<a class="btn ghost" href="${wa}" target="_blank" rel="noopener">WhatsApp</a>`:''}</div></div>`;
    }
  });
  content.addEventListener('change', async e => {
    const sel = e.target.closest('select[data-ref]'); if(!sel) return;
    const ref = sel.dataset.ref, to = sel.value, row = list.all().find(r => r.id===ref); if(!row) return;
    sel.disabled = true;
    try{
      await fbDb.collection('bookings').doc(ref).update({status:to});   // same single field the current site's admin updates
      await audit('booking.'+to, 'bookings/'+ref, row.data.listingName);
      row.data.status = to; list.redraw();
    }catch(err){ alert('Could not update: '+err.message); sel.disabled = false; }
  });
});
