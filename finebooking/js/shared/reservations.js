// Reservations for the business's own listings. mode: 'stay' (hotel/airbnb) | 'table' (restaurant)
async function reservationsView({content, ctx, mode, capacityOf}){
  content.innerHTML = 'Loading…';
  const [listings, settings] = await Promise.all([myListings(ctx), platformSettings()]);
  if(!listings.length) return notLinked(content);
  let all = (await myBookings(ctx, listings)).filter(b => mode==='table' ? b.bookingType==='table' : true);
  const cap = capacityOf ? await capacityOf() : 0;
  let chip = 'all';
  const STAT = ['pending','confirmed','declined'];
  function draw(){
    const rows = all.filter(b => chip==='all' || (b.status||'pending')===chip);
    content.innerHTML = `<div class="chips">${['all',...STAT].map(f => `<button class="chip ${f===chip?'on':''}" data-f="${f}">${f}</button>`).join('')}</div>
      <div class="rows">${rows.length ? rows.map(row).join('') : '<div class="card empty"><p>No reservations in this view.</p></div>'}</div>`;
  }
  function row(b){
    const isTable = b.bookingType==='table', wa = waLink(b.guestPhone);
    const when = isTable ? `${esc(b.checkIn)} ${esc(b.reservationTime||'')}` : `${esc(b.checkIn)} → ${esc(b.checkOut)} (${nightsBetween(b.checkIn,b.checkOut)} night${nightsBetween(b.checkIn,b.checkOut)>1?'s':''})`;
    const stay = !isTable && b.status==='confirmed';
    return `<div class="row"><div class="info"><b>${esc(b.guestName)} ${badge(b.status)} ${b.stayStatus?badge(b.stayStatus):''}</b>
      <small>${esc(b.reference)} · ${esc(b.listingName)} · ${when} · ${esc(b.guests)} guest(s)${b.rooms?` · ${esc(b.rooms)} room(s)`:''}</small>
      <small>${esc(b.guestPhone)} ${b.guestEmail?'· '+esc(b.guestEmail):''}</small>
      ${!isTable?`<small>Value: ${b.amount?ugx(b.amount):'not set'} ${b.paid?`· paid · Finebooking commission ${ugx(b.commission)}`:''}</small>`:''}</div>
      <div class="acts"><select data-ref="${esc(b.id)}">${STAT.map(s=>`<option ${(b.status||'pending')===s?'selected':''}>${s}</option>`).join('')}</select>
      ${stay && b.stayStatus!=='checked_in' && b.stayStatus!=='checked_out' ? `<button class="btn ghost" data-stay="checked_in" data-ref="${esc(b.id)}">Check in</button>`:''}
      ${stay && b.stayStatus==='checked_in' ? `<button class="btn ghost" data-stay="checked_out" data-ref="${esc(b.id)}">Check out</button>`:''}
      ${!isTable?`<button class="btn ghost" data-money="${esc(b.id)}">Value / paid</button>`:''}
      ${wa?`<a class="btn ghost" href="${wa}" target="_blank" rel="noopener">WhatsApp</a>`:''}</div></div>`;
  }
  async function upd(b, fields){
    await fbDb.collection('bookings').doc(b.id).update(fields); Object.assign(b, fields); draw();
  }
  content.addEventListener('click', async e => {
    const f = e.target.closest('.chip'); if(f){ chip = f.dataset.f; return draw(); }
    const st = e.target.closest('[data-stay]');
    if(st){ const b = all.find(x => x.id===st.dataset.ref); try{ await upd(b,{stayStatus:st.dataset.stay}); }catch(err){ alert(err.message); } return; }
    const mo = e.target.closest('[data-money]');
    if(mo){
      const b = all.find(x => x.id===mo.dataset.money);
      const v = prompt('Total booking value in UGX (what the guest pays you):', b.amount || ''); if(v===null) return;
      const amount = Number(v); if(!(amount>=0)) return alert('Enter a number.');
      const paid = confirm('Has the guest paid you for this booking?\nOK = paid, Cancel = not paid yet');
      const fields = {amount, paid, businessId: ctx.profile.businessId, commission: paid ? Math.floor(amount * settings.commissionRate / 100) : 0};
      if(paid) fields.paidAt = Date.now();
      try{ await upd(b, fields); }catch(err){ alert('Could not save: ' + err.message); }
    }
  });
  content.addEventListener('change', async e => {
    const sel = e.target.closest('select[data-ref]'); if(!sel) return;
    const b = all.find(x => x.id===sel.dataset.ref), to = sel.value;
    if(to==='confirmed' && b.bookingType!=='table' && cap){
      const clash = all.filter(o => o.id!==b.id && o.listingName===b.listingName && o.status==='confirmed' && o.bookingType!=='table' && o.checkIn < b.checkOut && b.checkIn < o.checkOut);
      const used = clash.reduce((n,o) => n + (Number(o.rooms)||1), 0);
      if(used + (Number(b.rooms)||1) > cap){ alert(`Cannot confirm: those dates are already full (${used} of ${cap} booked). Decline it or change the other booking first.`); sel.value = b.status||'pending'; return; }
    }
    try{ await upd(b,{status:to}); }catch(err){ alert('Could not update: ' + err.message); sel.disabled = false; }
  });
  draw();
  return { bookings: () => all, listings, settings };
}

// Month calendar: confirmed bookings + blocked dates per listing.
async function calendarView({content, ctx, capacityOf}){
  content.innerHTML = 'Loading…';
  const listings = await myListings(ctx); if(!listings.length) return notLinked(content);
  const [bookings, cap] = [await myBookings(ctx, listings), capacityOf ? await capacityOf() : 1];
  let blocked = await myDocs('blockedDates', ctx), cur = new Date(), li = 0;
  const pad = n => String(n).padStart(2,'0');
  function draw(){
    const y = cur.getFullYear(), m = cur.getMonth(), name = listings[li].name;
    const days = new Date(y,m+1,0).getDate(), first = (new Date(y,m,1).getDay()+6)%7;
    const bk = bookings.filter(b => b.listingName===name && b.status==='confirmed' && b.bookingType!=='table');
    const bl = blocked.filter(b => b.listingName===name);
    let cells = '<div class="dow">Mon</div><div class="dow">Tue</div><div class="dow">Wed</div><div class="dow">Thu</div><div class="dow">Fri</div><div class="dow">Sat</div><div class="dow">Sun</div>' + '<div></div>'.repeat(first);
    for(let d=1; d<=days; d++){
      const iso = `${y}-${pad(m+1)}-${pad(d)}`;
      const used = bk.filter(b => b.checkIn <= iso && iso < b.checkOut).reduce((n,b) => n + (Number(b.rooms)||1), 0);
      const isBl = bl.some(b => b.from <= iso && iso <= b.to);
      const cls = isBl ? 'blk' : (cap && used>=cap) ? 'full' : used ? 'part' : '';
      cells += `<div class="day ${cls}"><b>${d}</b><small>${isBl?'blocked':used?`${used}/${cap||'?'}`:''}</small></div>`;
    }
    content.querySelector('#calbox').innerHTML = `<div class="calhead"><button class="btn ghost" data-m="-1">‹</button><b>${cur.toLocaleString('en-GB',{month:'long',year:'numeric'})}</b><button class="btn ghost" data-m="1">›</button></div><div class="cal">${cells}</div>
      <p class="legend"><span class="day part"></span> some booked <span class="day full"></span> full <span class="day blk"></span> blocked</p>`;
  }
  content.innerHTML = `<div class="card"><label for="calListing">Listing</label><select id="calListing">${listings.map((l,i)=>`<option value="${i}">${esc(l.name)}</option>`).join('')}</select><div id="calbox"></div></div><div id="blk"></div>`;
  content.querySelector('#calListing').onchange = e => { li = Number(e.target.value); draw(); };
  content.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if(b){ cur = new Date(cur.getFullYear(), cur.getMonth()+Number(b.dataset.m), 1); draw(); } });
  scopedCrud({el:content.querySelector('#blk'), ctx, col:'blockedDates', title:'Blocked dates', addLabel:'Block dates',
    fields:[{k:'listingName',label:'Listing',type:'select',opts:()=>listings.map(l=>l.name),req:true},{k:'from',label:'From',type:'date',req:true},{k:'to',label:'To (included)',type:'date',req:true},{k:'reason',label:'Reason (optional)',type:'text'}],
    rowInfo:d=>`<b>${esc(d.listingName)}</b><small>${esc(d.from)} to ${esc(d.to)} ${d.reason?'· '+esc(d.reason):''}</small>`,
    onChange: docs => { blocked = docs; draw(); }});
  draw();
}
