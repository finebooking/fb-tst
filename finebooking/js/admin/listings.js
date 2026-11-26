startPage('admin','listings','Listings').then(async () => {
  const content = document.getElementById('content');
  const owners = {};     // listingId -> {businessId, businessName}
  let businesses = [];
  try{
    const s = await fbDb.collection('businesses').where('status','==','approved').limit(100).get();
    businesses = s.docs.map(d => ({id:d.id, name:d.data().name, ownerUid:d.data().ownerUid}));
  }catch(e){ /* dropdown stays empty */ }

  async function loadOwners(ids){
    for(const part of chunk(ids.filter(i => !(i in owners)), 10)){
      const s = await fbDb.collection('listingOwners').where(firebase.firestore.FieldPath.documentId(),'in',part).get();
      part.forEach(i => owners[i] = null);
      s.docs.forEach(d => owners[d.id] = d.data());
    }
  }
  const opts = cur => '<option value="">Unassigned</option>' + businesses.map(b => `<option value="${esc(b.id)}" ${cur===b.id?'selected':''}>${esc(b.name)}</option>`).join('');

  const list = pagedList({
    content, size:20,
    searchText: d => [d.name,d.location,d.category].join(' '),
    makeQuery: () => fbDb.collection('listings').orderBy('id','desc'),
    empty: 'No listings found.',
    rowHtml: (id,d) => `<div class="row"><div class="info"><b>${esc(d.name)} ${d.verified?'<span class="badge approved">verified</span>':''}</b>
      <small>${esc(d.category)} · ${esc(d.location)} · ${d.price?('UGX '+Number(d.price).toLocaleString()):'no price'} · ${d.hasOwnSystem?'own booking site':d.locationOnly?'location only':esc(d.bookingType||'stay')}</small>
      <small>Contact: ${esc(d.ownerEmail||d.ownerPhone||'—')}</small></div>
      <div class="acts"><label style="margin:0;font-size:13px">Managed by</label><select data-lid="${esc(id)}">${opts(owners[id]?.businessId)}</select></div></div>`
  });
  // Keep owner dropdowns correct as pages load.
  const origRedraw = list.redraw;
  const observer = new MutationObserver(async () => {
    const ids = list.all().map(r => r.id).filter(i => !(i in owners));
    if(ids.length){ try{ await loadOwners(ids); }catch(e){} origRedraw(); }
  });
  observer.observe(document.getElementById('rows'), {childList:true});

  content.addEventListener('change', async e => {
    const sel = e.target.closest('select[data-lid]'); if(!sel) return;
    const lid = sel.dataset.lid, bid = sel.value, b = businesses.find(x => x.id===bid);
    const row = list.all().find(r => r.id===lid), lname = row ? row.data.name : '', prev = owners[lid];
    sel.disabled = true;
    try{
      const batch = fbDb.batch(), ref = fbDb.collection('listingOwners').doc(lid), FV = firebase.firestore.FieldValue;
      if(prev && prev.ownerUid) batch.set(fbDb.collection('users').doc(prev.ownerUid), {listingNames: FV.arrayRemove(lname)}, {merge:true});
      if(b){
        batch.set(ref, {listingId:lid, businessId:b.id, businessName:b.name, ownerUid:b.ownerUid||'', assignedAt:Date.now()});
        if(b.ownerUid) batch.set(fbDb.collection('users').doc(b.ownerUid), {listingNames: FV.arrayUnion(lname)}, {merge:true});
      } else batch.delete(ref);
      await batch.commit();
      owners[lid] = b ? {businessId:b.id, ownerUid:b.ownerUid||''} : null;
      await audit(b?'listing.assign':'listing.unassign', 'listings/'+lid, b?b.name:'');
    }catch(err){ alert('Could not save: '+err.message); }
    sel.disabled = false;
  });
  const note = document.createElement('p'); note.className = 'err'; note.style.color = 'var(--soft)';
  note.textContent = 'To edit a listing\'s details or photos, keep using your current site admin for now. Assignments here are stored separately, so editing there will not erase them.';
  content.prepend(note);
});
