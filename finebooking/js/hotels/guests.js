startPage('hotels','guests','Guests').then(async ctx => {
  const c = document.getElementById('content'); c.textContent = 'Loading…';
  const listings = await myListings(ctx); if(!listings.length) return notLinked(c);
  const bk = (await myBookings(ctx, listings)).filter(b => b.bookingType !== 'table'), g = {}, t = today();
  bk.forEach(b => { const k = String(b.guestPhone||b.guestName).replace(/\s/g,''); (g[k] = g[k] || {name:b.guestName, phone:b.guestPhone, email:b.guestEmail, stays:[]}).stays.push(b); });
  const rows = Object.values(g).map(x => ({...x, past:x.stays.filter(s=>s.status==='confirmed'&&s.checkOut<t).length, next:x.stays.filter(s=>s.status==='confirmed'&&s.checkIn>=t).sort((a,b)=>a.checkIn<b.checkIn?-1:1)[0]}));
  c.innerHTML = `<input class="search" id="gq" placeholder="Search guests"><div class="rows" id="gr"></div>`;
  const draw = q => { document.getElementById('gr').innerHTML = rows.filter(r => !q || (r.name+r.phone).toLowerCase().includes(q)).map(r => `<div class="row"><div class="info"><b>${esc(r.name)}</b>
    <small>${esc(r.phone)} ${r.email?'· '+esc(r.email):''}</small><small>${r.stays.length} request(s) · ${r.past} past stay(s)${r.next?` · next: ${esc(r.next.checkIn)}`:''}</small></div>
    <div class="acts">${waLink(r.phone)?`<a class="btn ghost" href="${waLink(r.phone)}" target="_blank" rel="noopener">WhatsApp</a>`:''}</div></div>`).join('') || '<div class="card empty"><p>No guests yet.</p></div>'; };
  draw(''); document.getElementById('gq').oninput = e => draw(e.target.value.trim().toLowerCase());
});
