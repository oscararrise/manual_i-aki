// El contenido se prepara en memoria. Solo se comparte al elegir el enlace externo.
export function questionFor(text,topic){
 const intro='Mi consulta es sobre un Volkswagen Golf R, modelo de referencia 2026, España. El manual general del Golf incluye otras versiones e híbridos. El equipamiento concreto no está verificado.'
 const rules='Responde en español de España, con frases breves y pasos numerados. Explica dónde está el mando si procede. Distingue lo confirmado de lo opcional. No inventes botones ni cifras ni extrapoles instrucciones de otras versiones. Ante un aviso pide el mensaje exacto, color y si parpadea. Prioriza la seguridad y el manual del coche. No autorices circular ante una avería dudosa. Si falta información, pregunta.'
 return [intro,rules,topic?'Contexto de la guía, resumen del manual (no es el PDF completo)\n'+topic:'', 'Mi pregunta: '+text].filter(Boolean).join('\n\n')
}
export const chatURL=prompt=>'https://chatgpt.com/?q='+encodeURIComponent(prompt)
