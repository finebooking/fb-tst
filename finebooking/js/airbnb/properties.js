startPage('airbnb','properties','Properties').then(ctx => scopedCrud({el:document.getElementById('content'), ctx, col:'properties', title:'My properties', addLabel:'Add property',
  fields:[{k:'name',label:'Property name',type:'text',req:true},{k:'location',label:'Location',type:'text'},{k:'nightlyPrice',label:'Nightly price (UGX)',type:'number',req:true},
    {k:'maxGuests',label:'Max guests',type:'number'},{k:'bedrooms',label:'Bedrooms',type:'number'},{k:'photo',label:'Photo link',type:'text'},{k:'amenities',label:'Amenities (comma separated)',type:'list'},
    {k:'description',label:'Description',type:'textarea'},{k:'status',label:'Status',type:'select',opts:['active','inactive'],def:'active'}],
  rowInfo:d=>`<b>${esc(d.name)} ${badge(d.status||'active')}</b><small>${esc(d.location||'')} · ${ugx(d.nightlyPrice)} / night · up to ${esc(d.maxGuests||'?')} guests</small>`}));
