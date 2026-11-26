startPage('businesses','overview','Overview').then(async ctx => {
  const c = document.getElementById('content'); c.textContent = 'Loading…';
  const listings = await myListings(ctx);
  let sub = null; try{ const d = await fbDb.collection('subscriptions').doc(ctx.profile.businessId).get(); sub = d.exists ? d.data() : null; }catch(e){}
  const state = !sub ? 'none' : (sub.endDate && sub.endDate < today()) ? 'expired' : 'active';
  c.innerHTML = `<div class="grid"><div class="stat card"><b>${listings.length}</b><span>Listing(s) on Fine Booking</span></div>
    <div class="stat card"><b>${state==='none'?'—':badge(state)}</b><span>Monthly listing plan${sub&&sub.endDate?` · renews ${esc(sub.endDate)}`:''}</span></div></div>
    <div class="card" style="margin-top:14px"><p>${listings.length?'Your listing is live. Open <a href="/pages/businesses/listing.html">My listing</a> to see it or ask for a change.':'Your listing has not been linked yet. Message us on WhatsApp and we will connect it.'}</p></div>`;
});
