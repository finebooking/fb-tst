startPage('airbnb','settings','Settings').then(ctx => scopedCrud({el:document.getElementById('content'), ctx, col:'properties', title:'Property rules and fees', allowAdd:false, allowDelete:false,
  fields:[{k:'cleaningFee',label:'Cleaning fee (UGX)',type:'number'},{k:'houseRules',label:'House rules',type:'textarea'},{k:'checkInInstructions',label:'Check-in instructions',type:'textarea'},
    {k:'checkOutInstructions',label:'Check-out instructions',type:'textarea'},{k:'conditions',label:'Booking conditions',type:'textarea'}],
  rowInfo:d=>`<b>${esc(d.name)}</b><small>Cleaning fee: ${d.cleaningFee?ugx(d.cleaningFee):'none'} · ${d.houseRules?'rules set':'no rules yet'}</small>`}));
