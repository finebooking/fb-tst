startPage('admin','settings','Settings').then(async () => {
  const c = document.getElementById('content'), s = await platformSettings();
  c.innerHTML = `<div class="card" style="max-width:520px"><h2>Platform settings</h2>
    <label for="cr">Commission on paid accommodation bookings (%)</label><input id="cr" type="number" min="0" max="100" value="${esc(s.commissionRate)}">
    <label for="sf">Monthly listing fee for cafes, bars and lounges (UGX)</label><input id="sf" type="number" min="0" value="${esc(s.subscriptionFee ?? '')}" placeholder="Not decided yet">
    <label for="cat">Business categories (comma separated)</label><input id="cat" value="${esc((s.categories||['Hotel','Guesthouse','Motel','Airbnb','Restaurant','Cafe','Bar']).join(', '))}">
    <div class="acts" style="margin-top:14px"><button class="btn" id="sv">Save settings</button></div><div class="msg" id="m"></div></div>`;
  document.getElementById('sv').onclick = async e => {
    const rate = Number(document.getElementById('cr').value), m = document.getElementById('m');
    if(!(rate>=0 && rate<=100)){ m.className='msg'; m.textContent='Commission must be between 0 and 100.'; return; }
    e.target.disabled = true;
    try{
      const fee = document.getElementById('sf').value;
      await fbDb.collection('settings').doc('platform').set({commissionRate:rate, subscriptionFee: fee===''?null:Number(fee), categories:document.getElementById('cat').value.split(',').map(x=>x.trim()).filter(Boolean), updatedAt:Date.now()}, {merge:true});
      await audit('settings.save','settings/platform','commission '+rate+'%'); m.className='msg ok'; m.textContent='Saved. New paid bookings use this rate.';
    }catch(err){ m.className='msg'; m.textContent='Could not save: '+err.message; }
    e.target.disabled = false;
  };
});
