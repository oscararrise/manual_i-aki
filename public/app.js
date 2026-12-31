import {createSearch} from './search.js'
import {questionFor,chatURL} from './chat.js'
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
 return '<section class="hero"><div>'+h('Hola, Iñaki')+'<p>¿Qué quieres aprender de tu <strong>Golf R</strong>?</p><small class="safety">Úsala solo con el coche aparcado.</small></div><img src="assets/golf.webp" alt="Ilustración orientativa de un Golf R azul"></section>'+field()+'<div id="tiles">'+grid(entries(sections,(k,[t,d])=>link(k,'<i>'+icon(k)+'</i>'+t+'<small>'+d+'</small>','card')),'home')+row(link('fav',icon('fav')+'Mis favoritos')+link('practicar',icon('practicar')+'Practicar')+link('buscar',icon('buscar')+'Buscar'))+'</div>'
}
const Rec=window.SpeechRecognition||window.webkitSpeechRecognition
const find=createSearch([
 ...Object.entries(all).map(([id,[title,,, ...steps]])=>({id,title,body:steps.join(' '),kind:'guide'})),
 ...Object.entries(problems).map(([title,[question]],i)=>({id:'problemas/'+i,title,body:question,kind:'problem'})),
 ...Object.keys(lights).map(n=>({id:'l'+n,n,title:title(n),kind:'light',color:color(n),tags:[alias[n],...lights[n][1],colors[color(n)]].join(' '),body:tips[n]?.[2]}))
])
function field(only=false){
 return '<div class="row find">'+icon('buscar')+'<input id="q" type="search" enterkeyhint="search" autocomplete="off" maxlength="160" aria-label="Buscar en la guía" placeholder="'+(only?'Rueda, aceite, triángulo…':'Buscar en la guía…')+'">'+(Rec?btn('mic','Voz'):'')+btn('clear','Borrar')+'</div><div role="status" id="count"></div><div id="results"></div>'
}
function search(only){
 return h(only?'¿Qué luz ves?':'Buscar en la guía')+(only?'<p>Elige el color o busca por la forma del símbolo.</p>'+row(colors.map((c,i)=>'<button data-color="'+i+'" aria-pressed="false"><i class="dot" style="background:'+swatches[i]+'"></i>'+c+'</button>').join('')+'<button data-color="5" aria-pressed="true">No sé el color</button>'):'<p>Escribe unas letras, por ejemplo «calef vol».</p>')+field(only)
}
const suggested=['calorVolante','vaho','modo','freno','movil','ruedas']
function result(r){
 const label=r.kind==='light'?'Testigo':r.kind==='problem'?'Problema':'Guía paso a paso'
 return link(r.id,(r.n?lamp(r.n):icon(r.kind==='problem'?'problemas':'guias'))+'<span><small>'+label+'</small>'+r.title+'</span>','item hit')
}
const memory={}
function dictate(input,done,status){
 if(!Rec)return
 $('mic').onclick=()=>{
  try{
   recognition=new Rec();recognition.lang='es-ES';status.textContent='Escuchando…'
   recognition.onresult=e=>{if(input===$(input.id)){input.value=e.results[0][0].transcript.slice(0,input.maxLength);done()}}
   recognition.onerror=()=>{status.textContent='No he podido oírte. Puedes escribir la pregunta.'}
   recognition.start()
  }catch{status.textContent='Micrófono no disponible.'}
 }
}
function setupSearch(page){
 const only=page==='luces',homePage=page==='inicio',q=$('q'),out=$('results')
 let filter=memory[page]?.filter??5
 q.value=memory[page]?.q||''
 function run(){
  const raw=q.value.trim()
  memory[page]={filter,q:q.value}
  $('clear').hidden=!raw
  if(homePage)$('tiles').hidden=!!raw
  document.querySelectorAll('[data-color]').forEach(c=>c.setAttribute('aria-pressed',+c.dataset.color===filter))
  if(!only&&!raw){
   $('count').textContent=''
   out.innerHTML=homePage?'':h2('Preguntas frecuentes')+grid(suggested.map(k=>list(k,all[k][0])).join(''))
   return
  }
  const {hits,approx}=find(raw,only,filter)
  $('count').textContent=approx?'¿Querías decir esto? Comprueba la coincidencia.':hits.length?hits.length+(hits.length===1?' resultado':' resultados'):'Sin coincidencias. Prueba con menos palabras o cambia el color.'
  const show=only?hits:hits.slice(0,8)
  out.innerHTML=only?grid(show.map(r=>link(r.id,lamp(r.n)+r.title)).join(''),'lights'):show.map(result).join('')+(hits.length>8?btn('more','Ver más resultados'):'')
  if(!only){
   if(hits[0]?.id==='autoVolante')out.insertAdjacentHTML('afterbegin',note(guides.autoVolante[3]+'<br><small>Manual del Golf · pág. 217</small>'))
   if(hits.length>8)$('more').onclick=()=>{$('more').remove();out.insertAdjacentHTML('beforeend',hits.slice(8).map(result).join(''));out.children[8].focus()}
   if(!hits.length)out.innerHTML=grid(suggested.map(k=>list(k,all[k][0])).join(''))
   out.insertAdjacentHTML('beforeend',row(link('preguntar','Hacer una pregunta')))
  }
 }
 q.oninput=run
 q.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();out.querySelector('a')?.focus()}}
 document.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{filter=+b.dataset.color;run()})
 $('clear').onclick=()=>{q.value='';q.focus();run()}
 dictate(q,run,$('count'))
 run()
}
let draft='',topicId=''
function askPage(){
 return h('Preguntar sobre mi Golf R')+'<p>Escribe o dicta tu pregunta. Primero buscaremos en la guía. Después puedes continuar en ChatGPT.</p>'+
 '<label for="question">¿Qué quieres saber?</label><textarea id="question" rows="2" maxlength="400" placeholder="¿Cómo caliento el volante?"></textarea>'+
 row((Rec?btn('mic','Dictar'):'')+btn('answer','Buscar respuesta')+btn('erase','Borrar'))+
 '<div id="feedback" role="status"></div><div id="answerBox"></div><div id="examples">'+h2('Prueba con una pregunta')+
 ['¿A qué temperatura se enciende la calefacción del volante?','¿Cómo caliento el volante?','¿Cómo desempaño el parabrisas?','¿Qué significa la luz amarilla del motor?'].map((q,i)=>'<button class="item" data-example="'+i+'">'+q+'</button>').join('')+'</div>'+
 '<section class="panel" id="external" hidden>'+h2('Continuar en ChatGPT')+
 '<p>Se abrirá ChatGPT con tu pregunta, el modelo y el resumen que ves aquí. No se envía el PDF completo.</p><p><small>No incluyas matrícula, bastidor ni datos personales. El texto viaja en el enlace y puede quedar en el historial. ChatGPT puede equivocarse y tiene límites de uso.</small></p>'+
 '<details><summary>Ver el texto que se compartirá</summary><p id="preview"></p></details>'+
 row('<a class="primary" id="openAI" target="_blank" rel="noopener noreferrer">Abrir ChatGPT con mi pregunta ↗</a>'+btn('copy','Copiar pregunta y contexto'))+
 '<div id="copied" role="status"></div><small>Si se abre un chat vacío, copia el texto, pégalo en ChatGPT y pulsa Enviar. Para seguir hablando del coche, usa esa misma conversación.</small></section>'
}
function contextFor(r){
 if(!r)return ''
 if(r.n){
  const tip=tips[r.n]
  return r.title+' · págs. '+lights[r.n][0]+', 21'+(tip?', '+tip[1]:'')+'\n'+lights[r.n][1].join('. ')+(tip?'\n'+tip.slice(2).join(' ').replaceAll('|',' — '):'')
 }
 if(all[r.id]){
  const [title,p,,...steps]=all[r.id]
  return title+' · págs. '+p+'\n'+steps.map((s,i)=>(i+1)+'. '+s).join('\n')
 }
 return r.title+' · pregunta de comprobación: '+problems[r.title][0]
}
function setupChat(){
 const input=$('question'),box=$('answerBox'),feedback=$('feedback')
 input.value=draft
 function invalidate(){
  draft=input.value
  $('examples').hidden=!!draft.trim();$('external').hidden=true
  $('openAI').removeAttribute('href');$('preview').textContent='';$('copied').textContent=''
  box.innerHTML='';feedback.textContent=''
 }
 function answer(skip=false){
  invalidate()
  if(!draft.trim()){feedback.textContent='Escribe una pregunta o elige un ejemplo.';input.focus();return}
  const {hits,approx}=find(draft)
  const r=topicId?find('',true).hits.find(x=>x.id===topicId)|| (all[topicId]?{id:topicId,title:all[topicId][0],kind:'guide'}:null):null
  const best=skip?null:hits[0]?.id==='autoVolante'?hits[0]:r||(!approx&&hits[0]?.kind==='guide'&&hits[0].score>=10&&hits[0].score>(hits[1]?.score||0)?hits[0]:null)
  const context=contextFor(best)
  feedback.textContent=best?'Tema de la guía':hits.length?'Elige el tema si coincide con tu pregunta.':'No encontré ese tema en la guía.'
  if(best){
   box.innerHTML='<section class="note"><div id="summary"></div>'+row(link(best.id,'Ver ficha')+btn('unlink','Quitar tema'))+'</section>'
   $('summary').textContent=context
   $('unlink').onclick=()=>{topicId='';answer(true)}
  }else if(hits.length){
   box.innerHTML=hits.slice(0,3).map((x,i)=>'<button class="item" data-topic="'+i+'">'+(x.n?lamp(x.n):'')+'<span>'+x.title+'</span></button>').join('')
   box.querySelectorAll('[data-topic]').forEach(b=>b.onclick=()=>{const hit=hits[+b.dataset.topic];if(hit.kind==='problem'){location.hash=hit.id;return}topicId=hit.id;answer()})
  }
  const prompt=questionFor(draft.trim(),context)
  $('preview').textContent=prompt
  $('openAI').href=chatURL(prompt)
  $('external').hidden=false
  $('copy').onclick=async()=>{
   try{await navigator.clipboard.writeText(prompt);$('copied').textContent='Copiado. Pégalo en ChatGPT.'}
   catch{$('preview').parentElement.open=true;const sel=window.getSelection();sel.selectAllChildren($('preview'));$('copied').textContent='Selecciona Copiar en tu dispositivo.'}
  }
 }
 input.oninput=()=>{if(!input.value.trim())topicId='';invalidate()}
 $('erase').onclick=()=>{input.value='';topicId='';invalidate();input.focus()}
 $('answer').onclick=()=>answer()
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();answer()}}
 main.querySelectorAll('[data-example]').forEach(b=>b.onclick=()=>{topicId='';input.value=b.textContent;answer()})
 dictate(input,answer,feedback)
 if(draft.trim())answer()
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
 if(n==='177')body+=note(guides.autoVolante[3])+row(link('calorVolante','Cómo encenderla y apagarla','primary'))
 return body+ref(p+', 21'+(tip?', '+tip[1]:''))+row(link('luces','Ver otras luces')+favorite('l'+n)+link('preguntar/l'+n,'Preguntar sobre esta luz'))
}
const h2=t=>'<h2>'+t+'</h2>'
function guide(k,step){
 const [name,p,img,...steps]=all[k],i=Math.min(+step||0,steps.length-1)
 return h(name)+'<small>Paso '+(i+1)+' de '+steps.length+' · Según equipamiento</small><section class="panel">'+(['calorVolante','autoVolante'].includes(k)?'<div class="detail">'+lamp(177)+'</div>':'')+'<p>'+steps[i]+'</p>'+(+img?'<img class="photo" src="assets/'+img+'.webp" alt="Ilustración del manual para '+name+'">':'')+'</section>'+row((i?link(k+'/'+(i-1),'Anterior'):'')+(i+1<steps.length?link(k+'/'+(i+1),'Siguiente →','primary'):'')+btn('again','Repetir')+link('inicio','Terminar'))+ref(p)+(k==='autoVolante'?list('calorVolante','Cómo encenderla y apagarla'):k==='calorVolante'?list('autoVolante',guides.autoVolante[0]):'')+row(favorite(k)+link('preguntar/'+k,'Preguntar sobre esta guía'))
}
function map(id){
 const keys=Object.keys(maps),[img,...points]=maps[keys[id]]||maps[keys[0]]
 return h('¿Dónde está el botón?')+row(keys.map((k,i)=>link('mapa/'+i,k,i==id?'primary':'')).join(''))+'<p>Pulsa un número azul o elige su nombre en la lista.</p><div class="map"><img src="assets/'+img+'.webp" alt="'+keys[id]+' del manual, según equipamiento">'+points.map(([n,x,y,k])=>'<a href="#'+k+'" aria-label="'+n+' '+all[k][0]+'" class="pin" style="left:'+x+'%;top:'+y+'%">'+n+'</a>').join('')+'</div>'+grid(points.map(([n,,,k])=>list(k,n+' · '+all[k][0])).join(''))+h2('Otras zonas')+grid(['calorVolante','techo','asiento','maleta','giro','levas','camara','perfiles','vaho'].map(k=>list(k,all[k][0])).join(''))+ref(img)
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
 const returning=trail.at(-1)===path
 if(previous&&previous!==path){if(returning)trail.pop();else if(path==='inicio')trail=[];else trail.push(previous)}
 if(path==='inicio'&&!returning&&previous!=='')delete memory.inicio
 if(k==='preguntar'&&!arg&&!['inicio','buscar'].includes(previous)&&!returning){draft='';topicId=''}
 if(k==='preguntar'&&arg&&Object.hasOwn(all,arg)){topicId=arg;draft='¿Cómo se usa esta función?'}
 else if(k==='preguntar'&&/^l[0-9]+$/.test(arg)&&lights[arg.slice(1)]){topicId=arg;draft='¿Qué significa este símbolo?'}
 else if(k==='preguntar'&&['inicio','buscar'].includes(previous)){
  draft=memory[previous]?.q||'';topicId=''
 }
 previous=path
 let body
 if(k==='preguntar')body=askPage()
 else if(Object.hasOwn(all,k))body=guide(k,v)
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
 if(k==='preguntar')setupChat()
 if(['luces','buscar','inicio'].includes(k))setupSearch(k)
 if($('favorite'))$('favorite').onclick=()=>{fav=fav.includes(k)?fav.filter(x=>x!==k):[...fav,k];save('fav',fav);const y=scrollY;render();$('favorite').focus({preventScroll:true});scrollTo(0,y)}
 if($('again'))$('again').onclick=speak
 main.focus({preventScroll:true});scrollTo(0,0)
 document.title=main.querySelector('h1').textContent+' · Mi Golf R'
}
$('home').onclick=()=>{delete memory.inicio;if(previous==='inicio')render()}
$('back').onclick=()=>location.hash=trail.at(-1)||'inicio'
window.onhashchange=render
render()
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{$('offline').textContent='Guía disponible sin conexión'}).catch(()=>{$('offline').textContent='Sin conexión no disponible'})
