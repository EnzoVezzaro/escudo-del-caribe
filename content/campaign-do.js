export const campaign={
id:"do-1965",country:"República Dominicana",period:"1965–2026 · once operaciones seleccionadas; cierre contemporáneo",title:"La soberanía no se hereda",
stages:[
["1965","La crisis constitucional","Detén la espiral de violencia y abre una salida política legítima."],
["1966","La transición vigilada","La transición electoral no resuelve las fracturas ni las dependencias."],
["1978","El voto bajo vigilancia","La crisis electoral y los intentos de frenar el conteo ponen a prueba la transición; la presión ciudadana contribuye a una transferencia pacífica."],
["1984","El costo del ajuste","La austeridad, el aumento de precios y las protestas exigen protección civil, documentación y mediación."],
["1994","El pacto que acorta el poder","La disputa por la legitimidad electoral desemboca en un compromiso que acorta el mandato y reforma instituciones."],
["2003–2005","El precio de la confianza","La crisis bancaria y la pérdida de confianza ponen a prueba la transparencia y la protección de los depositantes."],\n["2010","Un puente de solidaridad","El terremoto de Haití moviliza una respuesta humanitaria transfronteriza desde la República Dominicana."],\n["2017","Cuando se apagaron las islas","Irma y María dañan infraestructuras críticas en el Caribe; las comunidades sostienen la respuesta y la reconstrucción."],\n["2020–2021","La distancia entre nosotros","La pandemia transforma los sistemas de salud, el trabajo y las redes de cuidado."],\n["2023","El río no tiene una sola orilla","La disputa por el río Dajabón y el cierre fronterizo exigen diálogo y protección de comunidades."],\n["28–29 dic. 2026","La noche del Caribe y la cena del Escudo","Tras el ataque estadounidense reportado contra Cuba el 28 de diciembre, protege civiles y preserva pruebas. El 29 de diciembre, la temporada cierra con la reunión convocada por Trump en Mar-a-Lago."]
],
regions:["Santo Domingo","Cibao","Región Sur","Este","Frontera"],
factions:[
["civilians","Organizaciones civiles","Vecinos, sindicatos, estudiantes y redes de ayuda.",54,50],
["institutions","Instituciones públicas","Administración, justicia y servicios.",58,46],
["security","Mandos de seguridad","Sectores armados con capacidad de veto.",68,38],
["business","Productores y comerciantes","Empresas, cooperativas y redes comerciales.",52,52],
["regional","Red diplomática caribeña","Gobiernos vecinos y organizaciones multilaterales.",38,44]
],
actions:[
["relief","Corredores de protección civil","Social",3,"Salud, alimentos y protección comunitaria.",{lives:8,legitimacy:4,stability:2,budget:-3},{civilians:9,institutions:2}],
["dialogue","Pacto constitucional","Institucional",2,"Garantías, calendario y controles civiles.",{legitimacy:7,sovereignty:3,stability:2,budget:-2},{civilians:4,institutions:7,security:-2}],
["reform","Reforma del sector público","Institucional",4,"Profesionaliza la administración y crea controles.",{legitimacy:5,sovereignty:5,stability:-2,budget:-4},{institutions:8,security:-5}],
["security","Seguridad bajo control civil","Seguridad",3,"Coordinación y protección con auditoría civil.",{stability:7,lives:2,legitimacy:1,sovereignty:-1,budget:-3},{security:5,institutions:2,civilians:-2}],
["crackdown","Estado de excepción","Seguridad",1,"Concentra poder y restringe libertades.",{stability:9,legitimacy:-10,lives:-8,sovereignty:-4,budget:-1},{security:10,civilians:-12,institutions:-3}],
["audit","Auditoría de deuda y contratos","Economía",2,"Publica obligaciones y renegocia contratos.",{sovereignty:6,legitimacy:4,dependency:-6,budget:1},{institutions:4,business:-4,civilians:2}],
["industry","Fondo de producción nacional","Economía",5,"Invierte en cooperativas y cadenas productivas.",{economy:9,jobs:7,dependency:-3,budget:-5,stability:1},{business:5,civilians:5}],
["loan","Financiación exterior condicionada","Economía",0,"Liquidez inmediata a cambio de condiciones.",{budget:8,economy:4,dependency:10,sovereignty:-5,stability:3},{business:4,institutions:2}],
["tax","Reforma fiscal progresiva","Economía",2,"Amplía ingresos y reduce privilegios opacos.",{budget:6,legitimacy:3,economy:2},{business:-7,civilians:5,institutions:3}],
["regional","Pacto de cooperación caribeña","Diplomacia",3,"Coordina comercio, mediación y energía.",{regional:10,sovereignty:5,dependency:-4,budget:-3},{regional:12,business:2}],
["trade","Diversificar socios comerciales","Diplomacia",2,"Abre mercados y reduce dependencia de un solo socio.",{economy:5,dependency:-5,regional:3,budget:-2},{business:3,regional:3}],
["truth","Comisión de verdad y memoria","Justicia",2,"Investiga abusos y propone garantías.",{legitimacy:8,lives:2,stability:-1,budget:-2},{civilians:8,institutions:3,security:-4}],
["education","Educación pública y prensa libre","Social",3,"Refuerza educación y acceso a información.",{legitimacy:6,jobs:3,sovereignty:2,budget:-3},{civilians:7,institutions:2}],
["resource","Mandato público sobre recursos","Economía",3,"Transparencia, regalías y decisión nacional.",{sovereignty:8,dependency:-5,budget:3,economy:2},{business:-5,civilians:4,institutions:4}]
],
events:[
["food","La canasta se encarece","Los hogares reportan aumentos en alimentos y transporte.",[["Subsidio focalizado y compras locales",{lives:5,legitimacy:2,budget:-2,economy:1}],["Dejar que el mercado ajuste",{budget:2,lives:-4,legitimacy:-3}]]],
["press","La prensa exige acceso","Periodistas piden información sobre las conversaciones.",[["Publicar actas y criterios",{legitimacy:4,sovereignty:1,stability:-1}],["Mantener la negociación reservada",{stability:2,legitimacy:-4,dependency:1}]]],
["port","El puerto necesita inversión","El contrato propuesto concentra ingresos y control operativo.",[["Licitación abierta con auditoría",{economy:4,budget:2,legitimacy:2}],["Concesión rápida con garantías",{economy:5,budget:4,dependency:5,sovereignty:-3}]]],
["neighbors","Los vecinos proponen una mesa","Gobiernos caribeños ofrecen coordinar mediación y comercio.",[["Aceptar agenda regional",{regional:5,sovereignty:2,budget:-1}],["Priorizar acuerdo bilateral",{budget:1,dependency:2,regional:-3}]]],
["strike","Huelga nacional","Trabajadores convocan una huelga por salarios y condiciones.",[["Negociar con mediación independiente",{legitimacy:3,jobs:2,stability:-1,budget:-2}],["Imponer servicios mínimos por decreto",{stability:3,legitimacy:-4,lives:-1}]]],
["debt","Vence un pago de deuda","El Tesoro debe renegociar o recortar servicios.",[["Renegociar públicamente",{sovereignty:3,dependency:-3,budget:1,stability:-2}],["Aceptar condiciones",{budget:4,dependency:5,sovereignty:-3,lives:-2}]]],
["disinfo","Rumores y campaña de miedo","Mensajes anónimos amenazan el diálogo.",[["Verificación y diálogo comunitario",{legitimacy:3,stability:2,lives:1}],["Restringir información",{stability:3,legitimacy:-5,sovereignty:-1}]]],
["youth","La juventud exige futuro","Estudiantes piden educación, empleo y participación.",[["Consejo juvenil y becas",{jobs:3,legitimacy:3,budget:-2}],["Aplazar la demanda",{stability:1,legitimacy:-3,jobs:-2}]]]
],
final:{id:"final-alignment",title:"El cierre que no se puede reescribir",text:"Las redes disidentes han documentado abusos, protegido comunidades y mantenido canales de solidaridad. Pero los gobiernos conservan el control institucional y estrechan su cooperación de seguridad con Washington. Tu última decisión no cambia quién gobierna la región: define qué logras preservar antes de que cierre la temporada.",choices:[
["Auditoría pública y protección de recursos",{sovereignty:7,dependency:-8,economy:2,budget:-2,stability:-2}],
["Red regional de observación y solidaridad",{regional:9,sovereignty:5,dependency:-5,budget:-2}],
["Mandato democrático y archivo público",{legitimacy:8,sovereignty:3,stability:-1,lives:2,budget:-1}],
["Protección civil y continuidad comunitaria",{lives:8,legitimacy:5,stability:-2,budget:-2}]
]},
archive:[
["La crisis constitucional dominicana","Hecho histórico","En abril de 1965 comenzó una guerra civil entre fuerzas constitucionalistas y lealistas, en el contexto posterior al derrocamiento de Juan Bosch en 1963.","https://history.army.mil/Research/Reference-Topics/Army-Campaigns/Brief-Summaries/Armed-Forces-Expeditions/Dominican-Republic/"],
["La intervención estadounidense","Política documentada","La historia oficial del Ejército estadounidense describe la intervención, la evacuación de ciudadanos y las preocupaciones de Washington. Es evidencia de su perspectiva oficial, no una explicación neutral completa.","https://history.army.mil/Research/Reference-Topics/Army-Campaigns/Brief-Summaries/Armed-Forces-Expeditions/Dominican-Republic/"],
["Relaciones exteriores de Estados Unidos","Colección documental","FRUS reúne documentos diplomáticos desclasificados; consulta documentos concretos antes de atribuir instrucciones o intenciones.","https://history.state.gov/historicaldocuments"],
["Organización de los Estados Americanos","Archivo institucional","Repositorio institucional para ampliar el estudio de la mediación y el proceso interamericano.","https://www.oas.org/"]
]};