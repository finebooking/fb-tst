startPage('restaurants','overview','Overview').then(async ctx => {
  const c = document.getElementById('content'); c.textContent = 'Loading…';
  const listings = await myListings(ctx); if(!listings.length) return notLinked(c);
  const bk = (await myBookings(ctx, listings)).filter(b => b.bookingType==='table'), t = today();
  const cards = [["Today's reservations", bk.filter(b=>b.status==='confirmed'&&b.checkIn===t).length],['Upcoming confirmed', bk.filter(b=>b.status==='confirmed'&&b.checkIn>t).length],['Pending requests', bk.filter(b=>!b.status||b.status==='pending').length]];
  c.innerHTML = `<div class="grid">${cards.map(([l,v])=>`<div class="stat card"><b>${v}</b><span>${l}</span></div>`).join('')}</div>
    <div class="card" style="margin-top:14px"><h2>Latest requests</h2><ul class="list-plain">${bk.slice(0,6).map(b=>`<li><b>${esc(b.guestName)}</b> · ${esc(b.checkIn)} ${esc(b.reservationTime||'')} · ${esc(b.guests)} people ${badge(b.status)}</li>`).join('')||'<li>No reservations yet.</li>'}</ul></div>`;
});
