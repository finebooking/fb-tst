// Everything a business sees is scoped to listings an admin linked to it (listingOwners).
async function myListings(ctx){
  const s = await fbDb.collection('listingOwners').where('ownerUid','==',ctx.user.uid).get();
  const ids = s.docs.map(d => d.id), out = [];
  for(const part of chunk(ids,10)){
    const q = await fbDb.collection('listings').where(firebase.firestore.FieldPath.documentId(),'in',part).get();
    q.docs.forEach(d => out.push({id:d.id, ...d.data()}));
  }
  return out;
}
async function myBookings(ctx, listings){
  const names = [...new Set(listings.map(l => l.name))], res = [];
  await Promise.all(names.map(async n => {
    const s = await fbDb.collection('bookings').where('listingName','==',n).limit(200).get();
    s.docs.forEach(d => res.push({id:d.id, ...d.data()}));
  }));
  const out = res.sort((a,b) => (b.createdAt||0)-(a.createdAt||0)); window.__bk = out; return out;
}
async function myDocs(col, ctx){
  const s = await fbDb.collection(col).where('ownerUid','==',ctx.user.uid).limit(300).get();
  return s.docs.map(d => ({id:d.id, ...d.data()}));
}
async function platformSettings(){
  try{ const d = await fbDb.collection('settings').doc('platform').get(); return Object.assign({commissionRate:10}, d.exists ? d.data() : {}); }
  catch(e){ return {commissionRate:10}; }
}
function nightsBetween(a,b){ return Math.max(1, Math.round((new Date(b)-new Date(a))/864e5)); }
function notLinked(el){
  el.innerHTML = '<div class="card empty"><h2>No listing linked yet</h2><p>Your account is approved, but Fine Booking has not linked your listing to it yet. Message us on WhatsApp and we will connect it.</p></div>';
}
