startPage('businesses','listing','My listing').then(async ctx => {
  const c = document.getElementById('content'); c.textContent = 'Loading…';
  const listings = await myListings(ctx); if(!listings.length) return notLinked(c);
  c.innerHTML = listings.map(l => `<div class="card" style="margin-bottom:14px"><h2>${esc(l.name)}</h2><p style="color:var(--soft)">${esc(l.category)} · ${esc(l.location)}</p>
    <p>${esc(l.description||'')}</p><p><b>Contact:</b> ${esc(l.ownerPhone||l.ownerEmail||'—')}</p>
    ${(l.images||[]).slice(0,3).map(u=>`<img src="${esc(u)}" alt="" style="width:30%;border-radius:10px;margin-right:2%" loading="lazy">`).join('')}</div>`).join('') +
    `<div class="card"><h2>Ask for a change</h2><p style="color:var(--soft)">Tell us what to update (opening hours, photos, phone number...). We will make the change for you.</p>
    <textarea id="req" rows="4"></textarea><div class="acts" style="margin-top:10px"><button class="btn" id="sendReq">Send request</button></div><div class="msg" id="rm"></div></div>`;
  document.getElementById('sendReq').onclick = async e => {
    const t = document.getElementById('req').value.trim(), m = document.getElementById('rm'); if(!t) return;
    e.target.disabled = true;
    try{ await fbDb.collection('changeRequests').add({ownerUid:ctx.user.uid, businessId:ctx.profile.businessId, businessName:ctx.profile.businessName, text:t, status:'open', createdAt:Date.now()}); m.className='msg ok'; m.textContent='Sent. We will get back to you.'; document.getElementById('req').value=''; }
    catch(err){ m.className='msg'; m.textContent='Could not send: ' + err.message; }
    e.target.disabled = false;
  };
});
