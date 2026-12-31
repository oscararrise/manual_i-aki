const $=id=>document.getElementById(id), main=$('main')
const paths={
 home:'M3 11 12 3l9 8v10h-6v-7H9v7H3z',
 back:'M20 12H4m7-7-7 7 7 7',
 read:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
 luces:'M12 3 1.8 21h20.4z M12 9v5m0 3v.2',
 mapa:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M3 10q9-3 18 0M2 12q8 0 8 9m12-9q-8 0-8 9M12 11a1.5 1.5 0 1 1-.01 3 1.5 1.5 0 1 1 .01-3',
 guias:'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15',
 problemas:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 .4-1 2m0 3v.2',
 cuidado:'M21 5a6 6 0 0 1-7 8L6 21a2.2 2.2 0 0 1-3-3l8-8a6 6 0 0 1 8-7l-4 4 2 2z',
 golf:'M3 10l2-5h14l2 5 1 2v7h-3v-2H5v2H2v-7zM3 10h18M6 13h2m8 0h2',
 fav:'M12 21 3 12C-3 4 7 0 12 7c5-7 15-3 9 5z',
 practicar:'M6 3v18l15-9z',buscar:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0m-2 6 6 6'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
for(const k of ['home','back','read'])$(k).insertAdjacentHTML('afterbegin',icon(k))
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{$('msg').textContent='El navegador no permite guardar preferencias.'}}
function get(k,v){try{return JSON.parse(localStorage.getItem(k))??v}catch{return v}}
let fav=get('fav',[]), synth=window.speechSynthesis,rate=get('speed',.88), utter, recognition
function prefs(){
 document.documentElement.style.fontSize=$('size').value+'px'
 document.documentElement.classList.toggle('big',+$('size').value>=40)
 document.body.dataset.theme=$('theme').value
}
for(const k of ['size','theme']){
 $(k).value=get(k,$(k).value)
 $(k).onchange=()=>{save(k,$(k).value);prefs()}
}
prefs()
$('style').onclick=$('close').onclick=()=>{$('options').hidden=!$('options').hidden;$('style').setAttribute('aria-expanded',!$('options').hidden);if($('options').hidden)$('style').focus()}
function stop(){utter=null;synth?.cancel();$('speech').hidden=true;$('pause').textContent='Pausar';$('msg').textContent=''}
function speak(){
 stop()
 if(!synth){$('msg').textContent='Este navegador no dispone de lectura en voz alta.';return}
 const u=utter=new SpeechSynthesisUtterance((main.querySelector('#results')&&main.innerText.includes(' resultados')?main.innerText.split('resultados')[0]+' resultados. Elige un símbolo o busca por nombre.':main.innerText).slice(0,3500).replace(/\n+/g,'. '))
 u.lang='es-ES';u.rate=rate
 const voice=synth.getVoices().find(v=>v.lang.replace('_','-')==='es-ES'&&v.localService)
 if(voice)u.voice=voice
 u.onend=()=>{if(utter===u)stop()}
 u.onerror=()=>{if(utter===u){stop();$('msg').textContent='Voz no disponible. Comprueba las voces en español de tu dispositivo.'}}
 $('speech').hidden=false;synth.speak(u)
}
$('read').onclick=$('repeat').onclick=speak
$('pause').onclick=()=>{const p=$('pause').textContent==='Pausar';p?synth.pause():synth.resume();$('pause').textContent=p?'Continuar':'Pausar'}
$('stop').onclick=stop
$('slow').onclick=()=>{rate=rate===.65?.88:.65;save('speed',rate);$('slow').textContent=rate===.65?'Velocidad normal':'Más despacio';speak()}
const names=['testigos','avisos','guias','golf','cuidado','mapa','mandos','problemas','ayuda']
const [lights,tips,guides,golf,care,maps,controls,problems,help]=await Promise.all(names.map(n=>fetch('data/'+n+'.json').then(r=>r.json()))).catch(()=>{main.innerHTML='No se ha podido abrir la guía. <a href="./">Volver a intentar</a>';throw Error('Datos no disponibles')})
const all={...guides,...golf,...care,...controls,...help}
const sections={luces:['Se me ha encendido una luz','Identificar un testigo'],mapa:['¿Para qué sirve este botón?','Explorar los mandos'],guias:['Aprender a usar mi coche','Guías paso a paso'],problemas:['Tengo un problema','Buscar una solución'],cuidado:['Cuidar mi coche','Revisiones y mantenimiento'],golf:['Conocer mi Golf R','Perfiles y cambio de marchas']}
const link=(k,s,c='')=>'<a class="'+c+'" href="#'+k+'">'+s+'</a>',btn=(id,t)=>'<button id="'+id+'">'+t+'</button>',row=s=>'<div class="row">'+s+'</div>',note=s=>'<div class="note">'+s+'</div>',h=s=>'<h1>'+s+'</h1>',ref=s=>'<p><small>Manual del Golf · págs. '+s+'</small></p>',list=(k,t)=>link(k,'<span>'+t+'</span>','item'),grid=(s,c='')=>'<div class="grid '+c+'">'+s+'</div>'
const entries=(o,fn)=>Object.entries(o).map(([k,v],i)=>fn(k,v,i)).join('')
const lamp=n=>'<span aria-hidden="true" class="lamp" style="background-position:'+n%10*100/9+'% '+Math.floor(n/10)*100/17+'%"></span>'
const title=n=>tips[n]?.[0]||lights[n][1][0].replace('¡No continúe la marcha! ','')
const colors=['Rojas','Amarillas','Verdes','Azules','Blancas y otras'],color=n=>n<35?0:n<113?1:n<132||+n===140?2:n<134?3:4
const swatches=['#f22a40','#ffcf00','#24bd6d','#1583ff','#eee']
const normal=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const alias={0:'triangulo peligro',11:'jarra olas',12:'jarra tetera',13:'agua temperatura caliente',19:'pila',33:'cafe taza sueño',35:'triangulo',50:'derrape coche patina',57:'jarra',60:'gasolina combustible',69:'herradura pinchazo rueda llanta',89:'check motor gases',132:'largas faro rayas',142:'hielo nieve copo',143:'herramienta taller'}
function home(){
 return '<section class="hero"><div>'+h('Hola, Iñaki')+'<p>¿Qué quieres aprender de tu <strong>Golf R</strong>?</p><small class="safety">Úsala solo con el coche aparcado.</small></div><img src="assets/golf.webp" alt="Ilustración orientativa de un Golf R azul"></section>'+grid(entries(sections,(k,[t,d])=>link(k,'<i>'+icon(k)+'</i>'+t+'<small>'+d+'</small>','card')),'home')+row(link('fav',icon('fav')+'Mis favoritos')+link('practicar',icon('practicar')+'Practicar')+link('buscar',icon('buscar')+'Buscar'))
}
const Rec=window.SpeechRecognition||window.webkitSpeechRecognition
function search(only){
 return h(only?'¿Qué luz ves?':'Buscar en la guía')+(only?'<p>Elige el color o busca por la forma del símbolo.</p>'+row(colors.map((c,i)=>'<button data-color="'+i+'" aria-pressed="false"><i class="dot" style="background:'+swatches[i]+'"></i>'+c+'</button>').join('')+'<button data-color="5" aria-pressed="true">No sé el color</button>'):'')+row('<input id="q" type="search" aria-label="Buscar" placeholder="'+(only?'Ej. rueda, aceite, triángulo':'Ej. calefacción, freno')+'">'+(Rec?btn('mic','Buscar por voz'):'')+btn('clear','Borrar'))+'<div role="status" id="count"></div><div id="results"></div>'
}
let lastSearch=null
function setupSearch(only){
 let filter=lastSearch?.only===only?lastSearch.filter:5
 if(lastSearch?.only===only)$('q').value=lastSearch.q
 document.querySelectorAll('[data-color]').forEach(c=>c.setAttribute('aria-pressed',+c.dataset.color===filter))
 function run(){
 lastSearch={filter,only,q:$('q').value}
 const words=normal($('q').value).split(/[^a-z0-9]+/).filter(w=>w.length>2&&!['que','significa','del','las','los','luz','como','una','para','sirve','pongo','quito','boton','esta','del','testigo'].includes(w))
 const match=s=>words.every(w=>normal(s).includes(w))
 const results=Object.keys(lights).filter(n=>(filter===5||filter===color(n))&&match([alias[n],title(n),...lights[n][1],colors[color(n)]].join(' ')))
 const items=only?[]:Object.keys(all).filter(k=>match(all[k][0]))
 const count=results.length+items.length
 $('count').textContent=count?count+(count===1?' resultado':' resultados'):'Sin coincidencias. Prueba otra palabra o borra la búsqueda.'
 $('results').innerHTML=grid(items.map(k=>list(k,all[k][0])).join(''))+grid(results.map(n=>link('l'+n,lamp(n)+title(n))).join(''),'lights')
 }
 $('q').oninput=run
 document.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{filter=+b.dataset.color;document.querySelectorAll('[data-color]').forEach(c=>c.setAttribute('aria-pressed',c===b));run()})
 $('clear').onclick=()=>{$('q').value='';$('q').focus();run()}
 if(Rec)$('mic').onclick=()=>{
 try{recognition=new Rec();recognition.lang='es-ES';$('count').textContent='Escuchando…';recognition.onresult=e=>{$('q').value=e.results[0][0].transcript;run()};recognition.onerror=()=>{if($('count'))$('count').textContent='No he podido oírte. Escribe una palabra.'};recognition.start()}catch{$('count').textContent='Micrófono no disponible.'}
 }
 run()
}
function favorite(k){return '<button id="favorite" aria-pressed="'+fav.includes(k)+'">'+icon('fav')+(fav.includes(k)?'Quitar de favoritos':'Guardar en favoritos')+'</button>'}
function light(n,choice){
 const [p,meanings]=lights[n],tip=tips[n],danger=meanings.some(t=>t.includes('No continúe')),choices=tip?.slice(3)||[]
 let body=h(title(n))+(danger?'<p class="danger">No continúes la marcha. Detente en cuanto sea posible y seguro.</p>':'')+'<div class="detail">'+lamp(n)+'</div>'
 body+='<div class="panel">'+(tip?'<p>'+tip[2]+'</p>':'')+(meanings.length>1?'<h2>¿Qué mensaje aparece?</h2>':'')+meanings.map(t=>'<p>'+t+'</p>').join('')+'</div>'
 if(choices.length&&choice)body=h(title(n))+(n==='69'?'<p>Detente inmediatamente en cuanto sea seguro. Si hay daños o dudas, no circules.</p>':'')+note(choices[choice]?.split('|')[1]||'Si no puedes distinguir el aviso, no sigas y pide asistencia.')+body.slice(h(title(n)).length)
 if(choices.length)body+=h2('¿Cómo se enciende?')+row(choices.map((s,i)=>link('l'+n+'/'+i,s.split('|')[0],choice==i?'primary':'')).join('')+link('l'+n+'/duda','No lo sé'))
 if(!tip)body+=note('Identificación orientativa. Comprueba el mensaje del cuadro y el manual de tu coche. Si hay una avería, solicita ayuda especializada.')
 body+=note('Al arrancar, algunas luces se encienden brevemente. Si hay varios avisos, léelos todos. Si hay peligro o no sabes si es seguro circular, detente en cuanto sea seguro y pide asistencia.')
 return body+ref(p+', 21'+(tip?', '+tip[1]:''))+row(link('luces','Ver otras luces')+favorite('l'+n))
}
const h2=t=>'<h2>'+t+'</h2>'
function guide(k,step){
 const [name,p,img,...steps]=all[k],i=Math.min(+step||0,steps.length-1)
 return h(name)+'<small>Paso '+(i+1)+' de '+steps.length+' · Según equipamiento</small><section class="panel"><p>'+steps[i]+'</p>'+(+img?'<img class="photo" src="assets/'+img+'.webp" alt="Ilustración del manual para '+name+'">':'')+'</section>'+row((i?link(k+'/'+(i-1),'Anterior'):'')+(i+1<steps.length?link(k+'/'+(i+1),'Siguiente →','primary'):'')+btn('again','Repetir')+link('inicio','Terminar'))+ref(p)+favorite(k)
}
function map(id){
 const keys=Object.keys(maps),[img,...points]=maps[keys[id]]||maps[keys[0]]
 return h('¿Dónde está el botón?')+row(keys.map((k,i)=>link('mapa/'+i,k,i==id?'primary':'')).join(''))+'<p>Pulsa un número azul o elige su nombre en la lista.</p><div class="map"><img src="assets/'+img+'.webp" alt="'+keys[id]+' del manual, según equipamiento">'+points.map(([n,x,y,k])=>'<a href="#'+k+'" aria-label="'+n+' '+all[k][0]+'" class="pin" style="left:'+x+'%;top:'+y+'%">'+n+'</a>').join('')+'</div>'+grid(points.map(([n,,,k])=>list(k,n+' · '+all[k][0])).join(''))+h2('Otras zonas')+grid(['techo','asiento','maleta','giro','levas','camara','perfiles','vaho'].map(k=>list(k,all[k][0])).join(''))+ref(img)
}
function problem(i,answer){
 const name=Object.keys(problems)[i]
 if(!name)return h('¿Qué ocurre?')+grid(list('luces','Se enciende una luz')+entries(problems,(t,v,j)=>list('problemas/'+j,t)))
 const [q,yes,no,p,target]=problems[name]
 return h(name)+h2(q)+row(link(yes,'Sí')+link('problemas/'+i+'/no','No')+link('problemas/'+i+'/duda','No lo sé'))+(answer?note(answer==='no'?no:'No sigas si hay dudas de seguridad. Consulta el mensaje y solicita asistencia si no puedes identificarlo.')+(answer==='no'&&target?list(target,'Ver guía'):'')+ref(p):'')
}
function practice(id=0,on=false){
 const options=[['Luces largas',132,173,'Empuja la palanca izquierda','Tira de la palanca hacia ti'],['Intermitentes',115,170,'Sube la palanca izquierda','Vuelve al centro'],['Freno de mano',2,344,'Tira de la tecla','Pisa el freno y pulsa la tecla']]
 const [t,n,p,a,b]=options[id]||options[0]
 return h('Modo práctica')+'<p>Simulación en casa. No controla el coche.</p>'+row(options.map(([s],i)=>link('practicar/'+i,s,i==id?'primary':'')).join(''))+'<section class="dashboard"><strong>0 km/h</strong>'+(on?lamp(n):'<div style="height:144px"></div>')+t+(on?' · Activado':' · Desactivado')+'</section>'+row(link('practicar/'+id+(on?'':'/on'),on?b:a,'primary')+link('l'+n,'Entender la luz'))+ref(p)
}
let trail=[],previous=''
function render(){
 stop();recognition?.abort();$('options').hidden=true;$('style').setAttribute('aria-expanded','false')
 const path=location.hash.slice(1)||'inicio',[k,arg,extra]=path.split('/'),v=/^\d{1,2}$/.test(arg)?arg:undefined
 if(previous&&previous!==path){if(path==='inicio')trail=[];else if(trail.at(-1)===path)trail.pop();else trail.push(previous)}
 if(path==="inicio")lastSearch=null
 previous=path
 let body
 if(Object.hasOwn(all,k))body=guide(k,v)
 else if(/^l\d+$/.test(k)&&lights[k.slice(1)])body=light(k.slice(1),arg)
 else if(k==='luces'||k==='buscar')body=search(k==='luces')
 else if(k==='mapa')body=map(v||0)
 else if(k==='problemas')body=problem(v,extra)
 else if(k==='practicar')body=practice(v,extra==='on')
 else if(k==='fav')body=h('Mis favoritos')+(fav.length?grid(fav.map(id=>list(id,all[id]?.[0]||title(id.slice(1)))).join('')):note('Abre una guía o un testigo y pulsa «Guardar en favoritos».'))+row(link('guias','Ver guías')+link('luces','Ver luces'))
 else if(['guias','golf','cuidado'].includes(k))body=h(sections[k][0])+(k==='golf'?note('Estas funciones son del manual general. Comprueba si aparecen en tu coche. El botón R y los modos deportivos específicos están pendientes de verificar.'):'')+grid(entries(({guias:guides,golf,cuidado:care})[k],(id,[t])=>list(id,t)))+row(link('practicar','Modo práctica'))
 else if(k==='info')body=h('Sobre Mi Golf R')+note('Guía educativa independiente. El manual del Golf de 794 páginas incluye distintas versiones y sistemas híbridos. Los dibujos son orientativos y la portada es una ilustración. Tu equipamiento puede ser distinto.')+'<p>El manual de tu coche y los mensajes del cuadro tienen prioridad. Esta guía no diagnostica averías.</p><p>Los favoritos se guardan en este navegador. La voz depende del dispositivo. La búsqueda hablada puede enviar audio al proveedor del navegador.</p><p>Para instalarla, abre el menú del navegador y elige Instalar o Añadir a pantalla de inicio. En iPhone, usa Compartir en Safari.</p><a href="https://www.volkswagen.es/es/clientes/informacion-sobre-tu-coche/luces-advertencia.html">Consultar Volkswagen España</a>'
 else body=home()
 main.innerHTML=body
 if($('q'))setupSearch(k==='luces')
 if($('favorite'))$('favorite').onclick=()=>{fav=fav.includes(k)?fav.filter(x=>x!==k):[...fav,k];save('fav',fav);const y=scrollY;render();$('favorite').focus({preventScroll:true});scrollTo(0,y)}
 if($('again'))$('again').onclick=speak
 main.focus({preventScroll:true});scrollTo(0,0)
 document.title=main.querySelector('h1').textContent+' · Mi Golf R'
}
$('back').onclick=()=>location.hash=trail.at(-1)||'inicio'
window.onhashchange=render
render()
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{$('offline').textContent='Guía disponible sin conexión'}).catch(()=>{$('offline').textContent='Sin conexión no disponible'})
