startPage('airbnb','calendar','Calendar').then(ctx => calendarView({content:document.getElementById('content'), ctx, capacityOf: async () => 1}));
