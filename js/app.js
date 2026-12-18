const $=s=>document.querySelector(s);
const money=n=>'$ '+Math.round(n).toLocaleString('es-AR');
const fd=d=>new Date(d+'T12:00:00').toLocaleDateString('es-AR');
const cli=id=>clientes.find(c=>c.id==id).n;
const total=o=>o.items.reduce((s,i)=>s+i.q*i.p,0);
const days=d=>Math.ceil((new Date(d+'T12:00:00')-new Date())/864e5);
const sem=d=>{const n=days(d);return n<0?'bad':n<=5?'warn':'ok'};
const SEMT={ok:'Al día',warn:'Próximo a vencer',bad:'Vencido'};
const badge=s=>`<span class="sem ${s}">${SEMT[s]}</span>`;
const opts=(l,f)=>l.map(x=>`<option value="${x.id}">${f(x)}</option>`).join('');
const cuota=(t,n,i)=>i>0?t*(i/100)/(1-Math.pow(1+i/100,-n)):t/n;
let user=null,filtro='todos',tmp=[],ccSel=2;
const MENU=[['dashboard','fa-chart-pie','Cobranzas','admin adm'],['abonos','fa-traffic-light','Abonos','admin adm'],['clientes','fa-building','Clientes','admin adm'],['ordenes','fa-wrench','Órdenes de trabajo','admin adm tec'],['recibos','fa-receipt','Recibos','admin adm'],['cc','fa-book','Cuenta corriente','admin adm'],['creditos','fa-hand-holding-usd','Créditos','admin adm'],['catalogo','fa-boxes','Catálogo','admin']];
const NOMBRES={admin:'Administrador',adm:'Administrativa',tec:'Marcos Giménez (técnico)'};

function show(id){['login','shell','pub'].forEach(i=>$('#'+i).hidden=i!=id)}
function toast(m){const t=document.createElement('div');t.className='toast-lite';t.textContent=m;document.body.append(t);setTimeout(()=>t.remove(),2600)}
function login(){user=$('#rol').value;$('#quien').textContent=NOMBRES[user];
 $('#menu').innerHTML=MENU.filter(m=>m[3].includes(user)).map(m=>`<li class="nav-item"><a class="nav-link" href="#/${m[0]}" data-r="${m[0]}"><i class="nav-icon fas ${m[1]}"></i><p>${m[2]}</p></a></li>`).join('');
 location.hash=user=='tec'?'#/ordenes':'#/dashboard';route()}
function logout(){user=null;setTimeout(route,0)}

const V={
dashboard:['Qué cobrar',()=>{
 const vc=abonos.filter(a=>sem(a.v)=='bad'),px=abonos.filter(a=>sem(a.v)=='warn'),
 ot=ordenes.filter(o=>o.est==4),sum=l=>l.reduce((s,a)=>s+(a.m||total(a)),0);
 const cq=c=>creditos.filter(k=>k.c==c&&days(k.prox)<=7).reduce((s,k)=>s+cuota(k.total,k.n,k.int),0);
 const rows=clientes.map(c=>{const v=sum(vc.filter(a=>a.c==c.id)),p=sum(px.filter(a=>a.c==c.id)),o=sum(ot.filter(x=>x.c==c.id)),q=cq(c.id);return{c,v,p,o,q,t:v+p+o+q}}).filter(r=>r.t>0).sort((a,b)=>b.t-a.t);
 return `<div class="row"><div class="col-6 col-lg-3"><div class="kpi bad">Abonos vencidos<b>${money(sum(vc))}</b>${vc.length} abonos</div></div>
 <div class="col-6 col-lg-3"><div class="kpi warn">Vencen en 5 días<b>${money(sum(px))}</b>${px.length} abonos</div></div>
 <div class="col-6 col-lg-3"><div class="kpi">Órdenes sin cobrar<b>${money(sum(ot))}</b>${ot.length} terminadas</div></div>
 <div class="col-6 col-lg-3"><div class="kpi ok">Cobrado este mes<b>${money(recibos.reduce((s,r)=>s+r.m,0))}</b>${recibos.length} recibos</div></div></div>
 <div class="card"><div class="card-header"><b>A cobrar por cliente</b></div><div class="table-responsive"><table class="table table-hover mb-0"><thead><tr><th>Cliente</th><th>Vencido</th><th>Próximo</th><th>Órdenes</th><th>Cuotas</th><th>Total</th></tr></thead><tbody>
 ${rows.map(r=>`<tr><td>${r.c.n}</td><td>${r.v?money(r.v):'-'}</td><td>${r.p?money(r.p):'-'}</td><td>${r.o?money(r.o):'-'}</td><td>${r.q?money(r.q):'-'}</td><td><b>${money(r.t)}</b></td></tr>`).join('')}</tbody></table></div></div>`}],
abonos:['Abonos mensuales',()=>{
 const l=abonos.filter(a=>filtro=='todos'||sem(a.v)==filtro).sort((a,b)=>a.v.localeCompare(b.v));
 const b=(k,t)=>`<button class="btn btn-sm ${filtro==k?'btn-dark':'btn-outline-dark'} mr-1 mb-1" onclick="filtro='${k}';route()">${t}</button>`;
 return `<div class="mb-2">${b('todos','Todos')}${b('bad','Vencidos')}${b('warn','Próximos')}${b('ok','Al día')}</div>
 <div class="card"><div class="table-responsive"><table class="table mb-0"><thead><tr><th>Cliente y edificio</th><th>Monto</th><th>Vence</th><th>Estado</th><th></th></tr></thead><tbody>
 ${l.map(a=>`<tr class="f-${sem(a.v)}"><td><b>${cli(a.c)}</b><br><small>${a.ed}</small></td><td>${money(a.m)}</td><td>${fd(a.v)}</td><td>${badge(sem(a.v))}</td><td><button class="btn btn-sm btn-warning" onclick="cobrar(${a.id})">Cobrar</button></td></tr>`).join('')}</tbody></table></div></div>`}],
clientes:['Clientes',()=>`<div class="card"><div class="table-responsive"><table class="table mb-0"><thead><tr><th>Cliente</th><th>Teléfono</th><th>Abonos</th><th>Total mensual</th></tr></thead><tbody>
 ${clientes.map(c=>{const a=abonos.filter(x=>x.c==c.id);return `<tr><td><b>${c.n}</b><br><small>${a.map(x=>x.ed).join(' / ')}</small></td><td>${c.tel}</td><td>${a.length}</td><td>${money(a.reduce((s,x)=>s+x.m,0))}</td></tr>`}).join('')}</tbody></table></div></div>`],
ordenes:['Órdenes de trabajo',()=>{
 const l=ordenes.filter(o=>user!='tec'||o.tec.startsWith('Marcos'));
 return `<a class="btn btn-warning mb-3" href="#/orden"><i class="fas fa-plus"></i> Nueva orden</a>
 <div class="card"><div class="table-responsive"><table class="table mb-0"><thead><tr><th>Orden</th><th>Cliente</th><th>Estado</th>${user!='tec'?'<th>Total</th>':''}<th></th></tr></thead><tbody>
 ${l.map(o=>`<tr><td><b>${o.id}</b><br><small>${fd(o.f)}</small></td><td>${cli(o.c)}<br><small>${o.ed}</small></td><td><span class="badge badge-secondary">${ESTADOS[o.est]}</span></td>${user!='tec'?`<td>${money(total(o))}</td>`:''}
 <td class="text-nowrap">${o.est<5?`<button class="btn btn-sm btn-outline-dark" onclick="avanzar('${o.id}')">Pasar a ${ESTADOS[o.est+1]}</button> `:''}<a class="btn btn-sm btn-light" target="_blank" href="#/p/${o.id}" title="Link público"><i class="fas fa-link"></i></a></td></tr>`).join('')}</tbody></table></div></div>`}],
orden:['Nueva orden de trabajo',()=>{tmp=[];return `<div class="card"><div class="card-body">
 <div class="form-group"><label>Cliente</label><select id="oc" class="form-control">${opts(clientes,c=>c.n)}</select></div>
 <div class="form-group"><label>Edificio o ascensor</label><input id="oe" class="form-control"></div>
 <div class="form-group"><label>Trabajo realizado</label><textarea id="od" class="form-control" rows="2"></textarea></div>
 <label>Materiales y mano de obra</label>
 <div class="input-group mb-2"><select id="ok" class="form-control">${opts(catalogo,c=>`${c.n} (${money(c.p)})`)}</select><input id="oq" type="number" value="1" min="1" class="form-control" style="max-width:80px"><div class="input-group-append"><button class="btn btn-dark" onclick="addItem()">Agregar</button></div></div>
 <div id="oi" class="mb-3"></div>
 <div class="form-group"><label>Fotos del trabajo</label><input type="file" accept="image/*" capture="environment" multiple class="form-control-file"></div>
 <div class="form-group"><label>Conformidad del cliente (firma)</label><canvas id="firma"></canvas><button class="btn btn-sm btn-light" onclick="initSign()">Borrar firma</button></div>
 <div class="form-group"><label>Estado</label><select id="oes" class="form-control">${ESTADOS.map((e,i)=>`<option value="${i}" ${i==3?'selected':''}>${e}</option>`).join('')}</select></div>
 <button class="btn btn-warning btn-block" onclick="saveOrden()">Guardar orden</button></div></div>`}],
recibos:['Recibos',()=>`<div class="card"><div class="card-header"><b>Registrar pago</b></div><div class="card-body"><div class="form-row">
 <div class="col-md-3 mb-2"><select id="rc" class="form-control">${opts(clientes,c=>c.n)}</select></div>
 <div class="col-md-2 mb-2"><input id="rm" type="number" placeholder="Monto" class="form-control"></div>
 <div class="col-md-2 mb-2"><select id="rmed" class="form-control"><option>Efectivo</option><option>Transferencia</option><option>Cheque</option></select></div>
 <div class="col-md-2 mb-2"><input id="rcon" placeholder="Concepto" class="form-control"></div>
 <div class="col-md-2 mb-2"><input id="rf" placeholder="N° de factura" class="form-control"></div>
 <div class="col-md-1 mb-2"><button class="btn btn-warning btn-block" onclick="saveRecibo()">Emitir</button></div></div></div></div>
 <div class="card"><div class="table-responsive"><table class="table mb-0"><thead><tr><th>Recibo</th><th>Cliente</th><th>Concepto</th><th>Medio</th><th>Factura</th><th>Monto</th></tr></thead><tbody>
 ${[...recibos].reverse().map(r=>`<tr><td><b>${r.id}</b><br><small>${fd(r.f)}</small></td><td>${cli(r.c)}</td><td>${r.con}</td><td>${r.med}</td><td>${r.fac||'-'}</td><td>${money(r.m)}</td></tr>`).join('')}</tbody></table></div></div>`],
cc:['Cuenta corriente',()=>{let s=0;const l=movs.filter(m=>m.c==ccSel).sort((a,b)=>a.f.localeCompare(b.f));
 const rows=l.map(m=>{s+=m.d-m.h;return `<tr><td>${fd(m.f)}</td><td>${m.con}</td><td>${m.d?money(m.d):''}</td><td>${m.h?money(m.h):''}</td><td><b>${money(s)}</b></td></tr>`}).join('');
 return `<select class="form-control mb-3" onchange="ccSel=this.value;route()">${clientes.map(c=>`<option value="${c.id}" ${c.id==ccSel?'selected':''}>${c.n}</option>`).join('')}</select>
 <div class="kpi ${s>0?'bad':'ok'}">${s>0?'Saldo deudor':'Saldo a favor'}<b>${money(Math.abs(s))}</b></div>
 <div class="card"><div class="table-responsive"><table class="table mb-0"><thead><tr><th>Fecha</th><th>Concepto</th><th>Debe</th><th>Haber</th><th>Saldo</th></tr></thead><tbody>${rows||'<tr><td colspan=5>Sin movimientos.</td></tr>'}</tbody></table></div></div>`}],
creditos:['Créditos en cuotas',()=>`<div class="card"><div class="table-responsive"><table class="table mb-0"><thead><tr><th>Crédito</th><th>Cuotas</th><th>Cuota</th><th>Próxima</th></tr></thead><tbody>
 ${creditos.map(k=>{const sm=sem(k.prox);return `<tr class="f-${sm}"><td><b>${cli(k.c)}</b><br><small>${k.con} · ${money(k.total)} · interés ${k.int}% mensual</small></td><td>${k.pag} de ${k.n}<div class="progress" style="height:5px"><div class="progress-bar bg-warning" style="width:${k.pag/k.n*100}%"></div></div></td><td>${money(cuota(k.total,k.n,k.int))}</td><td>${fd(k.prox)}<br>${badge(sm)}</td></tr>`}).join('')}</tbody></table></div></div>
 <div class="card"><div class="card-header"><b>Simulador de financiación</b></div><div class="card-body"><div class="form-row">
 <div class="col-md-4 mb-2"><input id="sm" type="number" value="600000" class="form-control" oninput="sim()"></div>
 <div class="col-md-4 mb-2"><input id="sn" type="number" value="6" min="1" class="form-control" oninput="sim()"></div>
 <div class="col-md-4 mb-2"><input id="si" type="number" value="0" min="0" step="0.5" class="form-control" oninput="sim()"></div></div>
 <small class="text-muted">Monto, cantidad de cuotas e interés mensual (%). Con 0% la cuota es el monto dividido en partes iguales.</small><h4 id="sr" class="mt-2"></h4></div></div>`],
catalogo:['Catálogo de productos y servicios',()=>`<div class="card"><div class="table-responsive"><table class="table mb-0"><thead><tr><th>Código</th><th>Nombre</th><th>Tipo</th><th>Precio</th></tr></thead><tbody>
 ${catalogo.map(c=>`<tr><td>${c.cod}</td><td>${c.n}</td><td>${c.t}</td><td>${money(c.p)}</td></tr>`).join('')}</tbody></table></div></div>`]
};

function route(){
 const h=location.hash||'#/';
 if(h.startsWith('#/p/')){show('pub');$('#pub').innerHTML=pubView(decodeURIComponent(h.slice(4)));return}
 if(!user){show('login');return}
 show('shell');
 let n=h.slice(2);if(!V[n])n=user=='tec'?'ordenes':'dashboard';
 if(!MENU.find(m=>m[0]==(n=='orden'?'ordenes':n)&&m[3].includes(user)))n=user=='tec'?'ordenes':'dashboard';
 $('#titulo').textContent=V[n][0];$('#view').innerHTML=V[n][1]();
 document.querySelectorAll('#menu a').forEach(a=>a.classList.toggle('active',a.dataset.r==(n=='orden'?'ordenes':n)));
 if(n=='orden')initSign();if(n=='creditos')sim();window.scrollTo(0,0)}
function pubView(id){const o=ordenes.find(x=>x.id.toLowerCase()==id.toLowerCase());
 const back='<p class="mt-3 mb-0"><a href="#/">Volver al ingreso</a></p>';
 if(!o)return `<div class="pub-card"><h4>No encontramos ese pedido</h4><p>Revisá el número (por ejemplo OT-1001).</p>${back}</div>`;
 return `<div class="pub-card"><h4><i class="fas fa-arrows-alt-v text-warning"></i> Pedido ${o.id}</h4><p class="text-muted mb-1">${cli(o.c)}, ${o.ed}</p>
 <div class="steps">${ESTADOS.map((e,i)=>`<div class="${i<o.est?'on':i==o.est?'now':''}">${e}</div>`).join('')}</div>
 <p><b>Estado actual:</b> ${ESTADOS[o.est]}<br><b>Fecha de inicio:</b> ${fd(o.f)}<br><b>Técnico:</b> ${o.tec}</p><p>${o.desc}</p>${back}</div>`}

function cobrar(id){const a=abonos.find(x=>x.id==id);
 recibos.push({id:'R-'+String(recibos.length+1).padStart(4,'0'),c:a.c,f:D(0),m:a.m,med:'Efectivo',con:'Abono, '+a.ed,fac:''});
 const d=new Date(a.v+'T12:00:00');d.setMonth(d.getMonth()+1);a.v=d.toISOString().slice(0,10);
 movs.push({c:a.c,f:D(0),con:'Pago abono, '+a.ed,d:0,h:a.m});toast('Cobro registrado y recibo emitido');route()}
function avanzar(id){const o=ordenes.find(x=>x.id==id);o.est++;toast('Orden '+id+' en estado: '+ESTADOS[o.est]);route()}
function addItem(){const c=catalogo.find(x=>x.id==$('#ok').value);tmp.push({n:c.n,q:+$('#oq').value||1,p:c.p});drawItems()}
function drawItems(){$('#oi').innerHTML=tmp.length?`<ul class="list-group">${tmp.map(i=>`<li class="list-group-item d-flex justify-content-between">${i.q} x ${i.n}<span>${money(i.q*i.p)}</span></li>`).join('')}<li class="list-group-item d-flex justify-content-between"><b>Total</b><b>${money(tmp.reduce((s,i)=>s+i.q*i.p,0))}</b></li></ul>`:'<small class="text-muted">Todavía no agregaste materiales ni horas.</small>'}
function saveOrden(){if(!tmp.length||!$('#oe').value.trim()){toast('Completá el edificio y agregá al menos un ítem');return}
 const id='OT-'+(1001+ordenes.length);ordenes.push({id,c:+$('#oc').value,ed:$('#oe').value,tec:user=='tec'?'Marcos Giménez':'Lucía Paz',est:+$('#oes').value,f:D(0),desc:$('#od').value||'Sin descripción',items:[...tmp]});
 toast('Orden '+id+' guardada');location.hash='#/ordenes'}
function saveRecibo(){const m=+$('#rm').value;if(!m){toast('Ingresá el monto');return}
 const c=+$('#rc').value;recibos.push({id:'R-'+String(recibos.length+1).padStart(4,'0'),c,f:D(0),m,med:$('#rmed').value,con:$('#rcon').value||'Pago a cuenta',fac:$('#rf').value});
 movs.push({c,f:D(0),con:'Pago '+($('#rcon').value||'a cuenta'),d:0,h:m});toast('Recibo emitido');route()}
function sim(){const m=+$('#sm').value,n=+$('#sn').value||1,i=+$('#si').value,q=cuota(m,n,i);$('#sr').textContent=`${n} cuotas de ${money(q)} (total ${money(q*n)})`}
function initSign(){const c=$('#firma');if(!c)return;const x=c.getContext('2d');c.width=c.offsetWidth;c.height=140;x.lineWidth=2;x.lineCap='round';let on=0;
 const p=e=>{const r=c.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 c.onpointerdown=e=>{on=1;x.beginPath();x.moveTo(...p(e))};c.onpointermove=e=>{if(on){x.lineTo(...p(e));x.stroke()}};c.onpointerup=c.onpointerleave=()=>on=0}
window.addEventListener('hashchange',route);route();
