startPage('admin','payments','Payments').then(async () => {
  const c = document.getElementById('content'); c.textContent = 'Loading…';
  try{
    const [bs, ps, bz, ss] = await Promise.all([
      fbDb.collection('bookings').where('paid','==',true).limit(500).get(),
      fbDb.collection('payments').orderBy('at','desc').limit(200).get(),
      fbDb.collection('businesses').where('status','==','approved').limit(200).get(),
      fbDb.collection('subscriptions').limit(200).get()]);
    const biz = bz.docs.map(d => ({id:d.id, ...d.data()})), pay = ps.docs.map(d => ({id:d.id, ...d.data()})), subs = {}; ss.docs.forEach(d => subs[d.id] = d.data());
    const earned = {}, paid = {}; bs.docs.forEach(d => { const b = d.data(); if(b.businessId) earned[b.businessId] = (earned[b.businessId]||0) + (b.commission||0); });
    pay.filter(p => p.type==='commission').forEach(p => paid[p.businessId] = (paid[p.businessId]||0) + p.amount);
    const owed = biz.map(b => ({...b, earned:earned[b.id]||0, paid:paid[b.id]||0})).filter(b => b.earned || b.paid);
    const totalOut = owed.reduce((n,b) => n + Math.max(0,b.earned-b.paid), 0);
    const loc = biz.filter(b => ['cafe','bar'].includes(b.type));
    c.innerHTML = `<div class="grid"><div class="stat card"><b>${ugx(Object.values(earned).reduce((a,b)=>a+b,0))}</b><span>Commission earned (paid bookings)</span></div>
      <div class="stat card"><b>${ugx(totalOut)}</b><span>Outstanding to collect</span></div></div>
      <div class="cols"><div class="card"><h2>Commission by business</h2><ul class="list-plain">${owed.map(b=>`<li><b>${esc(b.name)}</b><br>Earned ${ugx(b.earned)} · received ${ugx(b.paid)} · <b>owes ${ugx(Math.max(0,b.earned-b.paid))}</b></li>`).join('')||'<li>No paid bookings recorded yet.</li>'}</ul></div>
      <div class="card"><h2>Record a payment received</h2><label for="pb">Business</label><select id="pb">${biz.map(b=>`<option value="${esc(b.id)}">${esc(b.name)}</option>`).join('')}</select>
        <label for="pt">For</label><select id="pt"><option value="commission">Commission</option><option value="subscription">Monthly listing fee</option></select>
        <label for="pa">Amount (UGX)</label><input id="pa" type="number" min="1"><label for="pm">Method</label><select id="pm"><option>MTN Mobile Money</option><option>Airtel Money</option><option>Bank</option><option>Cash</option></select>
        <label for="pn">Reference / note</label><input id="pn"><div class="acts" style="margin-top:12px"><button class="btn" id="pay">Record payment</button></div><div class="msg" id="pm2"></div></div></div>
      <div class="card" style="margin-top:14px"><h2>Recent payments</h2><ul class="list-plain">${pay.slice(0,15).map(p=>`<li>${fmt(p.at)} · <b>${esc(p.businessName)}</b> · ${ugx(p.amount)} · ${esc(p.type)} · ${esc(p.method)} ${p.note?'· '+esc(p.note):''}</li>`).join('')||'<li>None yet.</li>'}</ul></div>
      <div class="card" style="margin-top:14px"><h2>Monthly listing plans (cafes, bars, lounges)</h2><ul class="list-plain">${loc.map(b=>{const s=subs[b.id], st=!s?'none':(s.endDate&&s.endDate<today())?'expired':'active';
        return `<li><b>${esc(b.name)}</b> ${st==='none'?'<span class="badge">no plan</span>':badge(st)} ${s?`· ${ugx(s.fee)} · ${esc(s.startDate||'?')} to ${esc(s.endDate||'?')}`:''}
        <button class="btn ghost" style="padding:4px 10px;font-size:13px" data-sub="${esc(b.id)}">Set plan</button></li>`;}).join('')||'<li>No cafe or bar accounts yet.</li>'}</ul></div>`;
    document.getElementById('pay').onclick = async e => {
      const id = document.getElementById('pb').value, b = biz.find(x => x.id===id), amt = Number(document.getElementById('pa').value), m = document.getElementById('pm2');
      if(!b || !(amt>0)){ m.className='msg'; m.textContent='Choose a business and enter an amount.'; return; }
      e.target.disabled = true;
      try{ await fbDb.collection('payments').add({businessId:id, businessName:b.name, amount:amt, type:document.getElementById('pt').value, method:document.getElementById('pm').value, note:document.getElementById('pn').value.trim(), at:Date.now()});
        await audit('payment.record','payments',b.name+' '+amt); location.reload(); }
      catch(err){ m.className='msg'; m.textContent='Could not save: '+err.message; e.target.disabled = false; }
    };
    c.addEventListener('click', async e => {
      const bt = e.target.closest('[data-sub]'); if(!bt) return;
      const b = biz.find(x => x.id===bt.dataset.sub), s = subs[b.id] || {};
      const fee = prompt('Monthly fee (UGX) for '+b.name+':', s.fee ?? ''); if(fee===null) return;
      const start = prompt('Start date (YYYY-MM-DD):', s.startDate || today()); if(start===null) return;
      const end = prompt('Paid until (YYYY-MM-DD):', s.endDate || ''); if(end===null) return;
      try{ await fbDb.collection('subscriptions').doc(b.id).set({businessId:b.id, businessName:b.name, fee:Number(fee)||0, startDate:start, endDate:end, updatedAt:Date.now()}, {merge:true}); await audit('subscription.set','subscriptions/'+b.id,b.name); location.reload(); }
      catch(err){ alert('Could not save: '+err.message); }
    });
  }catch(err){ c.innerHTML = `<div class="card empty"><h2>Could not load payments</h2><p>${esc(err.message)}</p></div>`; }
});
