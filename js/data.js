const D=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)};
const clientes=[
 {id:1,n:'Consorcio Torre Belgrano',tel:'381 555-0101'},
 {id:2,n:'Administración Rivadavia',tel:'381 555-0102'},
 {id:3,n:'Inmobiliaria del Norte',tel:'381 555-0103'},
 {id:4,n:'Clínica San Lucas',tel:'381 555-0104'}];
const abonos=[
 {id:1,c:1,ed:'Torre Belgrano, 2 ascensores',m:185000,v:D(-9)},
 {id:2,c:2,ed:'Av. Mate de Luna 1450',m:92000,v:D(-2)},
 {id:3,c:2,ed:'San Martín 780',m:78000,v:D(3)},
 {id:4,c:3,ed:'Edificio Los Aromos',m:120000,v:D(4)},
 {id:5,c:3,ed:'Edificio Cerro Alto',m:110000,v:D(12)},
 {id:6,c:4,ed:'Clínica San Lucas, montacamillas',m:210000,v:D(20)},
 {id:7,c:1,ed:'Torre Belgrano, cochera',m:64000,v:D(25)}];
const catalogo=[
 {id:1,t:'Producto',cod:'REP-014',n:'Botonera de cabina',p:48000},
 {id:2,t:'Producto',cod:'REP-021',n:'Operador de puertas',p:215000},
 {id:3,t:'Producto',cod:'REP-033',n:'Cable de tracción (metro)',p:9500},
 {id:4,t:'Servicio',cod:'SRV-001',n:'Hora técnica',p:18000},
 {id:5,t:'Servicio',cod:'SRV-002',n:'Visita de urgencia',p:35000},
 {id:6,t:'Servicio',cod:'SRV-010',n:'Instalación de ascensor (por piso)',p:950000}];
const ESTADOS=['Pedido','Presupuestado','Aprobado','En curso','Terminado','Cobrado'];
const ordenes=[
 {id:'OT-1001',c:2,ed:'San Martín 780',tec:'Marcos Giménez',est:3,f:D(-3),desc:'Cambio de botonera de cabina y ajuste de nivelación.',items:[{n:'Botonera de cabina',q:1,p:48000},{n:'Hora técnica',q:3,p:18000}]},
 {id:'OT-1002',c:1,ed:'Torre Belgrano',tec:'Marcos Giménez',est:4,f:D(-6),desc:'Reparación de operador de puertas, piso 8.',items:[{n:'Operador de puertas',q:1,p:215000},{n:'Hora técnica',q:4,p:18000}]},
 {id:'OT-1003',c:4,ed:'Clínica San Lucas',tec:'Lucía Paz',est:1,f:D(-1),desc:'Presupuesto por cambio de cables de tracción.',items:[{n:'Cable de tracción (metro)',q:40,p:9500}]},
 {id:'OT-1004',c:3,ed:'Edificio Los Aromos',tec:'Marcos Giménez',est:5,f:D(-15),desc:'Visita de urgencia por cabina detenida.',items:[{n:'Visita de urgencia',q:1,p:35000}]}];
const recibos=[
 {id:'R-0001',c:3,f:D(-6),m:120000,med:'Transferencia',con:'Abono mensual',fac:'0003-00001245'},
 {id:'R-0002',c:3,f:D(-5),m:35000,med:'Efectivo',con:'OT-1004',fac:'0003-00001251'}];
const creditos=[
 {id:'CR-01',c:2,con:'OT-0998 Cambio de motor',total:900000,n:6,pag:2,int:0,prox:D(5)},
 {id:'CR-02',c:4,con:'OT-0990 Modernización de cabina',total:1800000,n:12,pag:5,int:3,prox:D(-4)}];
const movs=[
 {c:2,f:D(-40),con:'Anticipo OT-0998',d:0,h:300000},
 {c:2,f:D(-35),con:'OT-0998 Cambio de motor',d:900000,h:0},
 {c:2,f:D(-20),con:'Pago cuota 1 de crédito',d:0,h:150000},
 {c:2,f:D(-2),con:'Abono mensual vencido',d:92000,h:0},
 {c:1,f:D(-9),con:'Abono mensual vencido',d:185000,h:0},
 {c:1,f:D(-6),con:'OT-1002 Operador de puertas',d:287000,h:0},
 {c:3,f:D(-6),con:'Pago abono',d:0,h:120000}];
