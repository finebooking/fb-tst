startPage('airbnb','overview','Overview').then(async ctx => {
  const c = document.getElementById('content'); c.textContent = 'Loading…';
  const [listings, props] = await Promise.all([myListings(ctx), myDocs('properties', ctx)]);
  if(!listings.length) return notLinked(c);
  const bk = (await myBookings(ctx, listings)).filter(b => b.bookingType !== 'table'), t = today(), cf = bk.filter(b => b.status==='confirmed');
  const cards = [['Properties', props.length],['Active', props.filter(p=>p.status!=='inactive').length],['Staying now', cf.filter(b=>b.checkIn<=t&&t<b.checkOut).length],
    ['Check-ins today', cf.filter(b=>b.checkIn===t).length],['Check-outs today', cf.filter(b=>b.checkOut===t).length],['Upcoming', cf.filter(b=>b.checkIn>t).length],['Pending requests', bk.filter(b=>!b.status||b.status==='pending').length]];
  const earned = bk.filter(b=>b.paid).reduce((n,b)=>n+(b.amount||0),0);
  c.innerHTML = `<div class="grid">${cards.map(([l,v]) => `<div class="stat card"><b>${v}</b><span>${l}</span></div>`).join('')}${earned?`<div class="stat card"><b>${ugx(earned)}</b><span>Paid bookings</span></div>`:''}</div>
    <div class="card" style="margin-top:14px"><h2>Recent activity</h2><ul class="list-plain">${bk.slice(0,6).map(b=>`<li><b>${esc(b.guestName)}</b> · ${esc(b.checkIn)} → ${esc(b.checkOut)} ${badge(b.status)}</li>`).join('')||'<li>No bookings yet.</li>'}</ul></div>`;
});
