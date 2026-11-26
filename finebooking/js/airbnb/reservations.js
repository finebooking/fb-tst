startPage('airbnb','reservations','Reservations').then(ctx => reservationsView({content:document.getElementById('content'), ctx, mode:'stay', capacityOf: async () => 1}));
