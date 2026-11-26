// Account types -> which dashboard section they get.
const SECTION_BY_TYPE = {
  hotel:'hotels', guesthouse:'hotels', motel:'hotels',
  airbnb:'airbnb', restaurant:'restaurants', cafe:'businesses', bar:'businesses'
};
const HOME_BY_SECTION = {
  hotels:'/pages/hotels/overview.html', airbnb:'/pages/airbnb/overview.html',
  restaurants:'/pages/restaurants/overview.html', businesses:'/pages/businesses/overview.html',
  admin:'/pages/admin/overview.html'
};

function waitForUser(){
  return new Promise(res => { const off = fbAuth.onAuthStateChanged(u => { off(); res(u); }); });
}
async function getProfile(uid){
  const d = await fbDb.collection('users').doc(uid).get();
  return d.exists ? d.data() : null;
}
function sectionOf(profile){
  return profile.role === 'admin' ? 'admin' : SECTION_BY_TYPE[profile.businessType];
}
// Call at the top of every protected page. Returns {user, profile, section} or redirects.
async function requireSection(allowed){
  const user = await waitForUser();
  if(!user){ location.replace('/login.html'); return new Promise(()=>{}); }
  const profile = await getProfile(user.uid);
  if(!profile){ location.replace('/login.html?err=noprofile'); return new Promise(()=>{}); }
  if(profile.role !== 'admin' && profile.status !== 'approved'){
    location.replace('/login.html?err=' + (profile.status || 'pending')); return new Promise(()=>{});
  }
  const section = sectionOf(profile);
  if(!allowed.includes(section)){ location.replace('/dashboard.html'); return new Promise(()=>{}); }
  return { user, profile, section };
}
async function signOut(){ await fbAuth.signOut(); location.replace('/login.html'); }
