startPage('admin','overview','Overview').then(async () => {
  const c = document.getElementById('content');
  c.innerHTML = `<div class="grid">
    <a class="stat card" href="/pages/admin/businesses.html"><b id="sBiz">…</b><span>Businesses waiting for approval</span></a>
    <a class="stat card" href="/pages/admin/bookings.html"><b id="sBk">…</b><span>Booking requests pending</span></a>
    <a class="stat card" href="/pages/admin/listings.html"><b id="sSub">…</b><span>Host listing submissions waiting</span></a></div>
    <div class="cols"><div class="card"><h2>Latest booking requests</h2><ul class="list-plain" id="rb"><li>Loading…</li></ul></div>
    <div class="card"><h2>Recent admin activity</h2><ul class="list-plain" id="ra"><li>Loading…</li></ul></div></div>`;
  const count = async (q, el) => { try{ const s = await q.limit(50).get(); document.getElementById(el).textContent = s.size >= 50 ? '50+' : s.size; }
    catch(e){ document.getElementById(el).textContent = '—'; } };
  count(fbDb.collection('businesses').where('status','==','pending'),'sBiz');
  count(fbDb.collection('bookings').where('status','==','pending'),'sBk');
  count(fbDb.collection('submissions').where('status','==','pending'),'sSub');
  const fill = async (q, el, fn, none) => { try{ const s = await q.get(); document.getElementById(el).innerHTML = s.empty ? `<li>${none}</li>` : s.docs.map(d => `<li>${fn(d.data())}</li>`).join(''); }
    catch(e){ document.getElementById(el).innerHTML = '<li>Could not load.</li>'; } };
  fill(fbDb.collection('bookings').orderBy('createdAt','desc').limit(5),'rb', d => `<b>${esc(d.listingName)}</b> · ${esc(d.guestName)} · ${fmt(d.createdAt)} ${badge(d.status)}`, 'No bookings yet.');
  fill(fbDb.collection('auditLogs').orderBy('at','desc').limit(5),'ra', d => `${esc(d.action)} · ${esc(d.detail)} · ${fmt(d.at)}`, 'No admin actions yet.');
});
