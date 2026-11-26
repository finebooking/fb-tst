startPage('hotels','rooms','Rooms').then(ctx => {
  const c = document.getElementById('content'); c.innerHTML = '<div id="rt"></div><div id="rm" style="margin-top:14px"></div>';
  let types = [];
  scopedCrud({el:c.querySelector('#rt'), ctx, col:'roomTypes', title:'Room categories', addLabel:'Add category',
    fields:[{k:'name',label:'Category name (e.g. Deluxe)',type:'text',req:true},{k:'price',label:'Price per night (UGX)',type:'number',req:true},{k:'capacity',label:'Guests it fits',type:'number'},
      {k:'photo',label:'Photo link',type:'text'},{k:'amenities',label:'Amenities (comma separated)',type:'list'},{k:'description',label:'Description',type:'textarea'}],
    rowInfo:d=>`<b>${esc(d.name)}</b><small>${ugx(d.price)} / night · fits ${esc(d.capacity||'?')}</small>`, onChange:d=>types=d});
  scopedCrud({el:c.querySelector('#rm'), ctx, col:'rooms', title:'Rooms', addLabel:'Add room',
    fields:[{k:'number',label:'Room name or number',type:'text',req:true},{k:'roomTypeName',label:'Category',type:'select',opts:()=>['', ...types.map(t=>t.name)]},
      {k:'status',label:'Status',type:'select',opts:['available','occupied','blocked','maintenance'],def:'available'}],
    rowInfo:d=>`<b>${esc(d.number)} ${badge(d.status)}</b><small>${esc(d.roomTypeName||'No category')}</small>`});
});
