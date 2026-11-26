const NAV = {
  hotels:[['Overview','overview'],['Rooms','rooms'],['Reservations','reservations'],['Calendar','calendar'],['Guests','guests']],
  airbnb:[['Overview','overview'],['Properties','properties'],['Calendar','calendar'],['Reservations','reservations'],['Settings','settings']],
  restaurants:[['Overview','overview'],['Reservations','reservations']],
  businesses:[['Overview','overview'],['My listing','listing']],
  admin:[['Overview','overview'],['Listings','listings'],['Businesses','businesses'],['Users','users'],['Bookings','bookings'],['Payments','payments'],['Settings','settings']]
};
const NAV_ICON = {Overview:'🏠',Rooms:'🛏️',Reservations:'📅',Calendar:'🗓️',Guests:'👥',Properties:'🏘️',Settings:'⚙️','My listing':'📋',Listings:'📋',Businesses:'🏢',Users:'👥',Bookings:'📅',Payments:'💳'};
const STAT_ICONS = [[/pending|waiting/i,'⏳'],[/room/i,'🛏️'],[/check-?in/i,'🔑'],[/check-?out/i,'🚪'],[/occup/i,'📈'],[/revenue|payment|commission|paid|amount|earn/i,'💰'],[/rating|review/i,'⭐'],[/user/i,'👥'],[/business/i,'🏢'],[/listing|propert/i,'🏠'],[/book|reserv|request|table/i,'📅']];
function trendCard(bk){
  const days=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));return d;});
  const key=t=>new Date(t).toISOString().slice(0,10);
  const counts=days.map(d=>bk.filter(b=>b.createdAt&&key(b.createdAt)===key(d)).length), max=Math.max(1,...counts);
  return `<section class="card" id="trendCard"><h2>Booking requests, last 7 days</h2><div class="bars">${counts.map((c,i)=>`<div class="bar"><b>${c}</b><i style="height:${Math.max(4,Math.round(c/max*110))}px"></i><span>${days[i].toLocaleDateString('en-GB',{weekday:'short'})}</span></div>`).join('')}</div></section>`;
}
function decorateOverview(){
  document.querySelectorAll('.list-plain li:not([data-av])').forEach(li=>{const b=li.querySelector('b'); if(b) li.dataset.av=(b.textContent.trim().charAt(0)||'?').toUpperCase();});
  const sec=document.body.dataset.section, cols=document.querySelector('#content .cols');
  if(cols && window.__bk && ['hotels','airbnb','restaurants'].includes(sec) && !document.getElementById('trendCard')) cols.insertAdjacentHTML('beforebegin', trendCard(window.__bk));
}
function decorateStats(){ document.querySelectorAll('.stat:not([data-i])').forEach(el => { const t = (el.querySelector('span')||{}).textContent || ''; const m = STAT_ICONS.find(([re]) => re.test(t)); el.dataset.i = m ? m[1] : '📊'; }); }
const SECTION_LABEL = {hotels:'Hotel Manager',airbnb:'Host Manager',restaurants:'Restaurant Manager',businesses:'Business Manager',admin:'Super Admin'};

// Loads the shared sidebar + header once, so no page copies them.
async function mountShell(section, activeKey, title){
  const [sb, hd] = await Promise.all([fetch('/components/sidebar.html').then(r=>r.text()), fetch('/components/header.html').then(r=>r.text())]);
  document.getElementById('shell').innerHTML = sb + '<div class="main">' + hd + '<main id="content"></main></div><div class="scrim" id="scrim"></div>';
  document.body.dataset.section = section;
  document.getElementById('navTitle').textContent = SECTION_LABEL[section];
  document.getElementById('pageTitle').textContent = title;
  document.getElementById('navLinks').innerHTML = NAV[section].map(([label,key]) =>
    `<a href="/pages/${section}/${key}.html" data-i="${NAV_ICON[label]||'•'}" class="${key===activeKey?'active':''}">${label}</a>`).join('');
  new MutationObserver(()=>{decorateStats();decorateOverview();}).observe(document.getElementById('content'), {childList:true, subtree:true});
  const toggle = () => document.body.classList.toggle('nav-open');
  document.getElementById('menuBtn').onclick = toggle;
  document.getElementById('scrim').onclick = toggle;
  document.getElementById('signOutBtn').onclick = signOut;
}
// One call per protected page.
async function startPage(section, activeKey, title){
  const ctx = await requireSection([section]);
  await mountShell(section, activeKey, title);
  document.getElementById('userName').textContent = ctx.profile.businessName || ctx.user.email;
  return ctx;
}
