// Cada término debe coincidir con la misma ficha. Nunca se propone un diagnóstico.
const ignored = new Set(('el la los las de del en por para como que cual al un una con mi me lo le se es esta este tengo quiero necesito donde puedo hay hace sirve significa pongo poner quito quitar activar desactivar encender apagar enciendo apago funciona usar utilizo utilizo ha encendido del coche golf y a').split(' '))
const normalize = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\ba\s*\/\s*c\b/g,'aire acondicionado')
const tokens = s => normalize(s).match(/[a-z0-9]+/g) || []
// Detecta la intención sin exigir que cada palabra de la pregunta esté en el título.
function asksAboutAutoHeat(words){
 const has=pattern=>words.some(w=>pattern.test(w))
 const wheel=has(/^(volan.*|timon)$/)||words.some(w=>near(w,'volante'))
 const heat=has(/^(calef.*|calient.*|calor|calentar|termico)$/)||words.some(w=>near(w,'calefaccion'))
 const temperature=has(/^(temp.*|grados?|frio|fria|umbral)$/)
 const automatic=has(/^(cuando|sol[ao]|automatic.*|arranc.*)$/)
 return wheel&&(temperature||heat&&automatic)&&!has(/^(motor|aceite|refrigerante|asientos?|direccion|averia|rojo|roja|testigo|luz|apaga.*|desactiva.*)$/)
}
const aliases = {
 calorVolante:'calentar volante calefactable calefactado caliente manos frias calentar manos calor timon climatizacion',
 calor:'calefacción asiento calefactable calefactado caliente asientos calor',
 temp:'clima climatizador frio calor calentar enfriar aire acondicionado temperatura calefaccion ventilador',
 vaho:'cristal empañado parabrisas empañado desempañar vaho niebla luneta delantera',
 modo:'luces automaticas faros cortas luces bajas auto mode iluminacion',
 largas:'luces altas faros rafagas carretera',giro:'direccionales giro flechas',lluvia:'limpia lluvia limpiacristales limpiavidrios escobillas',
 freno:'freno estacionamiento electronico soltar quitar freno mano',hold:'autohold retener coche',
 ruedas:'llantas neumaticos inflar aire rueda presion',movil:'bluetooth conectar telefono celular iphone android vincular emparejar',
 apps:'movil iphone car play android auto conectar telefono',espejo:'espejos laterales retrovisor',ruta:'gps mapas navegador direccion',
 maleta:'baul maletero porton',gas:'gasolina repostar combustible deposito',volante:'altura timon subir bajar regular volante',
 l177:'calefactable calefactado calentar volante caliente calor manos timon',l69:'neumatico llanta rueda pinchada pinchazo aire',
 l132:'altas largas faro azul',l89:'motor amarillo check engine',l13:'temperatura agua refrigerante caliente'
}
const groups=['calefaccion caliento calienta calentar calefactable calefactado caliente calor','volante timon','amarilla amarillo amarillas amarillos ambar naranja','roja rojo rojas rojos','azul azules','blanco blanca blancos blancas','verde verdes','rueda ruedas neumatico neumaticos llanta llantas','movil celular telefono','faro faros luces luz','asiento asientos','cristal cristales vidrio vidrios','desempano desempanar desempana vaho']
const synonyms=new Map()
for(const group of groups){
 const set=group.split(' ')
 for(const word of set)synonyms.set(word,set)
}
function near(a,b){
 if(a.length<5||b.length<5||Math.abs(a.length-b.length)>1||a[0]!==b[0])return false
 let i=0
 while(i<a.length&&a[i]===b[i])i++
 if(a.length!==b.length)return a.slice(i+(a.length>b.length?1:0))===b.slice(i+(b.length>a.length?1:0))
 return a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2))
}
export function createSearch(records){
 const index=records.map(r=>({...r,fields:[r.title,[aliases[r.id],r.tags].join(' '),r.body||''].map(s=>[...new Set(tokens(s))])}))
 return function find(text,only=false,filter=5){
  const words=[...new Set(tokens(text).filter(w=>!ignored.has(w)))].slice(0,20)
  const wantsLight=words.some(w=>['testigo','testigos','simbolo','indicador','luz'].includes(w))
  const terms=words.filter(w=>!['testigo','testigos','simbolo','indicador','boton','botones'].includes(w)&&!(words.length>1&&['luces','luz'].includes(w)))
  const autoHeat=asksAboutAutoHeat(words)
  const pool=index.filter(r=>(!only||r.kind==='light')&&(filter===5||r.color===filter)&&(r.id!=='autoVolante'||autoHeat))
  if(autoHeat){
   const result=pool.find(r=>r.id===(only?'l177':'autoVolante'))
   if(result)return {hits:[{...result,score:100}],approx:false}
  }
  if(!terms.length)return {hits:only||wantsLight?pool.filter(r=>r.kind==='light'):[],approx:false}
  function rank(fuzzy,partial=false){
   const hits=[]
   for(const r of pool){
    let score=0, matched=0, strong=0
    for(const word of terms){
     let best=0
     for(const [i,field] of r.fields.entries()){
      const weight=[12,8,2][i]
      if(field.includes(word))best=Math.max(best,weight+2)
      else if(field.some(t=>t.startsWith(word)))best=Math.max(best,weight)
      else if(field.some(t=>synonyms.get(word)?.includes(t)))best=Math.max(best,weight*.88)
      else if(word.length>=4&&field.some(t=>t.includes(word)))best=Math.max(best,weight*.5)
      else if(fuzzy&&i<2&&field.some(t=>near(word,t)))best=Math.max(best,1)
     }
     if(!best){if(partial)continue;score=0;break}
     matched++
     if(best>=8)strong++
     score+=best
    }
    if(partial&&(strong<2||matched<Math.ceil(terms.length*0.55)))continue
    if(score&&r.id==='l89'&&terms.includes('motor')&&terms.some(w=>synonyms.get(w)?.includes('amarillo')))score+=4
    if(score)hits.push({...r,score:score+(r.kind==='light'?(wantsLight?10:0):1)})
   }
   return hits.sort((a,b)=>b.score-a.score)
  }
  const exact=rank(false)
  if(exact.length)return {hits:exact,approx:false}
  let hits=rank(true)
  if(!hits.length&&!only&&terms.length>=3&&!wantsLight)hits=rank(true,true)
  return {hits,approx:hits.length>0}
 }
}
