export const TEAM=[
 {id:"elena",name:"Elena",role:"organizer",title:"Organizadora comunitaria",icon:"E",color:"#e5bf73",move:3,skill:"Red vecinal",description:"Desvía patrullas y conecta refugios."},
 {id:"ines",name:"Inés",role:"medic",title:"Médica de barrio",icon:"+",color:"#83c9b7",move:3,skill:"Primeros auxilios",description:"Evacúa civiles y habilita corredores de ayuda."},
 {id:"manuel",name:"Manuel",role:"journalist",title:"Periodista",icon:"M",color:"#9db6e8",move:3,skill:"Documentación",description:"Recupera pruebas y verifica testimonios."},
 {id:"rafael",name:"Rafael",role:"negotiator",title:"Enlace diplomático",icon:"R",color:"#d69a9c",move:3,skill:"Mediación",description:"Negocia pasos seguros y reduce la tensión."}
];
const CITY_A=[
"#############",
"#...#.......#",
"#...#..##...#",
"#......+....#",
"#.##....#...#",
"#.....M.#...#",
"#....##..S..#",
"#A.........C#",
"#############"
];
const CITY_B=[
"#############",
"#...........#",
"#.##...#....#",
"#....#......#",
"#....+..##..#",
"#..M...#....#",
"#....#...S..#",
"#A........C.#",
"#############"
];
const CITY_C=[
"#############",
"#..#........#",
"#..#..##....#",
"#.....+.....#",
"#.##.....#..#",
"#..M..#.....#",
"#.....#..S..#",
"#A.........C#",
"#############"
];

const BANK_DISTRICT=["#############","#...........#","#.##...#....#","#....#......#","#....+..##..#","#..M...#....#","#....#...S..#","#A........C.#","#############"];
const BORDER_ROUTE=["#############","#...........#","#..##.......#","#......#....#","#..+...#....#","#....M......#","#..##...S...#","#A........C.#","#############"];
const ISLAND_GRID=["#############","#...........#","#..#.....#..#","#...........#","#..+...#....#","#....M......#","#..##...S...#","#A.........C#","#############"];
const HEALTH_DISTRICT=["#############","#...........#","#.##........#","#....#......#","#....+......#","#..M...#....#","#......#..S.#","#A.........C#","#############"];
const RIVER_BORDER=["#############","#...........#","#..#.....#..#","#...........#","#....+......#","#..M....#...#","#....#...S..#","#A.........C#","#############"];

export const MISSIONS=[
 {
 id:"m1",year:"1965",chapter:"01",title:"Un corredor para la ciudad",subtitle:"Santo Domingo · proteger antes que prevalecer",
 briefing:"Abril de 1965. Tras el golpe militar de 1963 contra el gobierno de Juan Bosch, una crisis constitucional y militar desemboca en una guerra civil. La intervención estadounidense comienza el 28 de abril. Esta operación dramatizada se concentra en el coste humano en Santo Domingo: abre un corredor civil, acompaña a familias hasta un refugio y conecta ayuda vecinal. No es una recreación literal de una operación militar.",
 map:CITY_A,spawn:[[1,1],[5,1],[1,3],[4,3]],
 guards:[{id:"g1",x:10,y:1,route:[[10,1],[10,2],[11,2],[11,3],[10,3],[9,3]]},{id:"g2",x:5,y:7,route:[[5,7],[6,7],[7,7],[7,6],[7,5],[6,5]]}],
 targets:[
  {id:"c1",type:"civilian",x:9,y:5,label:"Familia en la calle del puerto",detail:"Necesita acompañamiento médico.",role:"medic"},
  {id:"c2",type:"civilian",x:10,y:6,label:"Vecinos en el callejón",detail:"Un grupo espera instrucciones.",role:"organizer"},
  {id:"c3",type:"civilian",x:8,y:7,label:"Familia junto al archivo",detail:"No puede cruzar sola.",role:"medic"},
  {id:"n1",type:"network",x:3,y:6,label:"Punto de enlace vecinal",detail:"Una red local puede coordinar el corredor.",role:"organizer"},
  {id:"k1",type:"checkpoint",x:10,y:7,label:"Puesto de control",detail:"Una mediación puede abrir el paso.",role:"negotiator"}
 ],
 goal:{civilian:2,network:1},goalText:"Evacúa 2 grupos y establece 1 enlace vecinal.",reward:3
 },
 {
 id:"m2",year:"1966",chapter:"02",title:"Lo que debe quedar escrito",subtitle:"Santo Domingo · memoria, pruebas y verificación",
 briefing:"Junio de 1966. Joaquín Balaguer gana las elecciones celebradas tras la crisis y comienza un período de doce años en el poder. La transición electoral no borra las restricciones a la oposición ni las consecuencias de la intervención. Documenta registros, verifica testimonios y negocia acceso a los archivos. Los documentos y personajes de esta operación son dramatizados; no atribuyas órdenes o diálogos inventados a personas reales.",
 map:CITY_B,spawn:[[1,1],[2,1],[1,2],[4,1]],
 guards:[{id:"g1",x:10,y:1,route:[[10,1],[9,1],[8,1],[8,2],[8,3],[9,3]]},{id:"g2",x:4,y:7,route:[[4,7],[5,7],[6,7],[6,6],[7,6],[8,6]]}],
 targets:[
  {id:"e1",type:"evidence",x:2,y:6,label:"Libro de guardia",detail:"Registro con fecha, firmas y entradas.",role:"journalist"},
  {id:"e2",type:"evidence",x:10,y:4,label:"Acta de suministros",detail:"Documento que permite seguir el destino de la ayuda.",role:"journalist"},
  {id:"c1",type:"civilian",x:5,y:2,label:"Archivista del barrio",detail:"Puede identificar el origen del registro.",role:"medic"},
  {id:"k1",type:"checkpoint",x:10,y:7,label:"Control del depósito",detail:"Solicita acceso con una mediación pública.",role:"negotiator"}
 ],
 goal:{evidence:2,checkpoint:1},goalText:"Documenta 2 pruebas y negocia el acceso al depósito.",reward:3
 },
 {
 id:"m3",year:"1978",chapter:"03",title:"El voto bajo vigilancia",subtitle:"República Dominicana · transición y garantías electorales",
 briefing:"Mayo de 1978. La oposición desafía la continuidad de Joaquín Balaguer y los resultados apuntan a la victoria de Antonio Guzmán. Protege los registros electorales, conecta observadores civiles y facilita una salida institucional. La misión dramatiza la protección de la evidencia y la presión ciudadana; no altera el resultado histórico ni inventa un operativo real.",
 map:CITY_C,spawn:[[1,1],[5,1],[1,3],[4,3]],
 guards:[{id:"g1",x:10,y:1,route:[[10,1],[10,2],[9,2],[8,2],[8,3],[9,3]]},{id:"g2",x:5,y:7,route:[[5,7],[6,7],[7,7],[8,7],[8,6],[8,5]]}],
 targets:[
  {id:"e1",type:"evidence",x:5,y:2,label:"Acta del escrutinio",detail:"Registro que debe conservarse y verificarse.",role:"journalist"},
  {id:"e2",type:"evidence",x:10,y:5,label:"Copia de resultados",detail:"Una segunda copia para cotejar el conteo.",role:"journalist"},
  {id:"c1",type:"civilian",x:9,y:6,label:"Delegados electorales",detail:"Necesitan llegar a un lugar seguro.",role:"medic"},
  {id:"n1",type:"network",x:2,y:7,label:"Red de observación ciudadana",detail:"Coordina la verificación pública.",role:"organizer"},
  {id:"k1",type:"checkpoint",x:3,y:5,label:"Mesa de garantías",detail:"Negocia acceso y preservación de las actas.",role:"negotiator"}
 ],
 goal:{evidence:2,network:1},goalText:"Preserva 2 registros electorales y establece 1 red de observación.",reward:4
 },
 {
 id:"m4",year:"1984",chapter:"04",title:"El costo del ajuste",subtitle:"Santo Domingo · austeridad, protesta y protección civil",
 briefing:"Abril de 1984. El aumento de los precios básicos y la incertidumbre alrededor de las medidas de austeridad provocan protestas y disturbios. Protege a residentes, facilita suministros esenciales y documenta de forma independiente lo ocurrido. No conviertas a quienes protestan en enemigos ni presentes cifras de víctimas sin fuente.",
 map:CITY_A,spawn:[[1,1],[5,1],[1,3],[4,3]],
 guards:[{id:"g1",x:10,y:1,route:[[10,1],[10,2],[11,2],[11,3],[10,3],[9,3]]},{id:"g2",x:5,y:7,route:[[5,7],[6,7],[7,7],[7,6],[7,5],[6,5]]}],
 targets:[
  {id:"e1",type:"evidence",x:2,y:6,label:"Registro de precios básicos",detail:"Documenta los cambios que afectan a los hogares.",role:"journalist"},
  {id:"e2",type:"evidence",x:9,y:5,label:"Actas de respuesta pública",detail:"Registra decisiones oficiales y su justificación.",role:"journalist"},
  {id:"n1",type:"network",x:3,y:6,label:"Red de ayuda vecinal",detail:"Organiza asistencia sin criminalizar la protesta.",role:"organizer"},
  {id:"k1",type:"checkpoint",x:10,y:7,label:"Mesa de mediación",detail:"Negocia corredores para asistencia y observación.",role:"negotiator"}
 ],
 goal:{evidence:2,network:1,checkpoint:1},goalText:"Documenta 2 registros, conecta la red de ayuda y negocia acceso humanitario.",reward:4
 },
 {
 id:"m5",year:"1994",chapter:"05",title:"El pacto que acorta el poder",subtitle:"República Dominicana · crisis electoral y compromiso constitucional",
 briefing:"La elección presidencial de 1994 queda marcada por denuncias de fraude y una profunda disputa sobre la legitimidad del resultado. La presión política e internacional conduce a un compromiso que acorta el mandato y abre reformas institucionales. Protege copias de los registros, conecta observadores y facilita una mesa de mediación. No decidas el resultado electoral: el desenlace histórico está fijado.",
 map:CITY_B,spawn:[[1,1],[2,1],[1,2],[4,1]],
 guards:[{id:"g1",x:10,y:1,route:[[10,1],[9,1],[8,1],[8,2],[8,3],[9,3]]},{id:"g2",x:4,y:7,route:[[4,7],[5,7],[6,7],[7,7],[7,6],[8,5]]}],
 targets:[
  {id:"n1",type:"network",x:5,y:2,label:"Observadores electorales",detail:"Primer nodo: cotejo de registros.",role:"organizer"},
  {id:"n2",type:"network",x:9,y:5,label:"Organizaciones cívicas",detail:"Segundo nodo: seguimiento público y garantías.",role:"organizer"},
  {id:"n3",type:"network",x:2,y:7,label:"Mesa de mediación",detail:"Tercer nodo: interlocución para el compromiso institucional.",role:"organizer"},
  {id:"c1",type:"civilian",x:10,y:6,label:"Personal electoral amenazado",detail:"Necesita llegar a un lugar seguro.",role:"medic"},
  {id:"k1",type:"checkpoint",x:10,y:7,label:"Comisión de diálogo",detail:"Negocia el acceso y la preservación de los documentos.",role:"negotiator"}
 ],
 goal:{network:3,civilian:1,checkpoint:1},goalText:"Conecta 3 nodos cívicos, protege a 1 grupo y negocia acceso a los registros.",reward:5
 },

 {
 id:"m6",year:"2003–2005",chapter:"06",title:"El precio de la confianza",subtitle:"Santo Domingo · crisis bancaria, depósitos y rendición de cuentas",
 briefing:"2003–2005. La intervención de Baninter tras revelarse un fraude y pasivos ocultos desencadena una crisis bancaria, depreciación, inflación y una profunda pérdida de confianza. La crisis se extiende y el país negocia apoyo y reestructuración financiera. Esta operación dramatizada protege registros de depositantes, verifica documentos, conecta asistencia vecinal y facilita una audiencia pública. No atribuyas delitos a personas no condenadas ni inventes operaciones reales.",
 map:BANK_DISTRICT,spawn:[[1,1],[5,1],[1,3],[4,3]],
 guards:[{id:"g1",x:10,y:1,route:[[10,1],[10,2],[9,2],[8,2],[8,3],[9,3]]},{id:"g2",x:5,y:7,route:[[5,7],[6,7],[7,7],[8,7],[9,7],[9,6]]}],
 targets:[{id:"e1",type:"evidence",x:2,y:6,label:"Registro de depositantes",detail:"Conserva una copia verificable de las cuentas y reclamaciones.",role:"journalist"},{id:"e2",type:"evidence",x:10,y:4,label:"Libro de operaciones",detail:"Documenta la trazabilidad de las decisiones financieras.",role:"journalist"},{id:"n1",type:"network",x:3,y:6,label:"Red de orientación a depositantes",detail:"Conecta a las familias con información y asesoría independiente.",role:"organizer"},{id:"c1",type:"civilian",x:5,y:2,label:"Familias ahorradoras",detail:"Necesitan acompañamiento y orientación segura.",role:"medic"},{id:"k1",type:"checkpoint",x:10,y:7,label:"Audiencia de transparencia",detail:"Negocia acceso a registros y garantías de información.",role:"negotiator"}],
 goal:{evidence:2,network:1,civilian:1,checkpoint:1},goalText:"Preserva 2 registros, conecta a depositantes, protege a 1 grupo y consigue una audiencia pública.",reward:4
 },
 {
 id:"m7",year:"2010",chapter:"07",title:"Un puente de solidaridad",subtitle:"Jimaní · asistencia humanitaria transfronteriza",
 briefing:"12 de enero de 2010. Un terremoto devastador golpea Haití. La República Dominicana se convierte en un corredor fundamental de asistencia médica, logística y humanitaria. Organizaciones de ambos lados de la isla coordinan el paso de suministros, transporte y atención en la frontera. La misión dramatiza el trabajo civil de respuesta: organiza carga, habilita rutas, atiende a personas desplazadas y evita que los trámites bloqueen la ayuda. No presenta a Haití como un territorio sin agencia ni reduce la respuesta a un solo gobierno.",
 map:BORDER_ROUTE,spawn:[[1,1],[5,1],[1,3],[4,3]],
 guards:[{id:"g1",x:10,y:1,route:[[10,1],[10,2],[9,2],[8,2],[8,3],[9,3]]},{id:"g2",x:5,y:7,route:[[5,7],[6,7],[7,7],[8,7],[9,7],[9,6]]}],
 targets:[{id:"s1",type:"supply",x:2,y:2,label:"Centro de acopio",detail:"Clasifica medicamentos, agua y materiales de refugio.",role:"medic"},{id:"s2",type:"supply",x:9,y:4,label:"Carga humanitaria",detail:"Prepara el envío y registra su destino.",role:"medic"},{id:"c1",type:"civilian",x:10,y:6,label:"Familias en tránsito",detail:"Necesitan atención y acompañamiento en la frontera.",role:"medic"},{id:"n1",type:"network",x:2,y:7,label:"Coordinación binacional",detail:"Conecta organizaciones haitianas y dominicanas.",role:"organizer"},{id:"k1",type:"checkpoint",x:10,y:7,label:"Paso humanitario",detail:"Negocia el tránsito de ayuda y personal médico.",role:"negotiator"}],
 goal:{supply:2,civilian:1,network:1,checkpoint:1},goalText:"Organiza 2 cargamentos, protege a familias, conecta la coordinación binacional y abre el paso humanitario.",reward:5
 },
 {
 id:"m8",year:"2017",chapter:"08",title:"Cuando se apagaron las islas",subtitle:"Puerto Rico · huracanes, comunicaciones y reconstrucción",
 briefing:"Septiembre de 2017. Tras el paso de Irma, el huracán María golpea Dominica y Puerto Rico. Las redes eléctricas y de comunicación quedan gravemente dañadas; comunidades quedan aisladas y las rutas terrestres se vuelven difíciles. La misión se sitúa en una localidad puertorriqueña compuesta y dramatizada. Reconecta puntos de comunicación, lleva suministros a zonas aisladas, ayuda a residentes y documenta necesidades para una recuperación transparente. No simules el huracán como espectáculo ni inventes cifras de víctimas.",
 map:ISLAND_GRID,spawn:[[1,1],[5,1],[1,3],[4,3]],
 guards:[{id:"g1",x:10,y:1,route:[[10,1],[10,2],[10,3],[11,3],[11,4],[10,4]]},{id:"g2",x:5,y:7,route:[[5,7],[6,7],[7,7],[8,7],[9,7],[9,6]]}],
 targets:[{id:"s1",type:"supply",x:2,y:2,label:"Depósito de agua y medicinas",detail:"Distribuye recursos esenciales a los sectores aislados.",role:"medic"},{id:"s2",type:"supply",x:9,y:4,label:"Puesto de energía temporal",detail:"Organiza baterías y equipos de emergencia.",role:"medic"},{id:"n1",type:"network",x:2,y:7,label:"Radio comunitaria",detail:"Restablece comunicación entre comunidades aisladas.",role:"organizer"},{id:"e1",type:"evidence",x:6,y:2,label:"Registro de daños",detail:"Documenta necesidades verificables para la reconstrucción.",role:"journalist"},{id:"c1",type:"civilian",x:10,y:6,label:"Vecinos incomunicados",detail:"Necesitan llegar al punto de asistencia.",role:"medic"},{id:"k1",type:"checkpoint",x:10,y:7,label:"Centro de coordinación",detail:"Negocia acceso para equipos y suministros.",role:"negotiator"}],
 goal:{supply:2,network:1,evidence:1,civilian:1,checkpoint:1},goalText:"Entrega 2 suministros, restablece la radio, documenta daños, protege a vecinos y coordina el acceso.",reward:5
 },
 {
 id:"m9",year:"2020–2021",chapter:"09",title:"La distancia entre nosotros",subtitle:"Santo Domingo · pandemia, salud pública y redes de cuidado",
 briefing:"2020–2021. La pandemia de COVID-19 transforma la vida cotidiana en el Caribe. La República Dominicana confirma su primer caso en marzo de 2020; las restricciones de movilidad, la presión sobre los servicios sanitarios y la pérdida de ingresos afectan de forma desigual a las comunidades. La misión es una dramatización de respuesta comunitaria: coordina suministros, protege al personal sanitario, verifica información pública y mantiene redes de apoyo a distancia. No conviertas la enfermedad en un enemigo visible ni presentes decisiones sanitarias complejas como simples elecciones morales.",
 map:HEALTH_DISTRICT,spawn:[[1,1],[5,1],[1,3],[4,3]],
 guards:[{id:"g1",x:10,y:1,route:[[10,1],[10,2],[9,2],[8,2],[8,3],[9,3]]},{id:"g2",x:5,y:7,route:[[5,7],[6,7],[7,7],[8,7],[9,7],[9,6]]}],
 targets:[{id:"s1",type:"supply",x:1,y:2,label:"Puesto de equipos médicos",detail:"Distribuye equipos de protección y suministros esenciales.",role:"medic"},{id:"s2",type:"supply",x:9,y:4,label:"Centro de medicamentos",detail:"Organiza entregas a hogares con movilidad limitada.",role:"medic"},{id:"n1",type:"network",x:2,y:7,label:"Red de cuidado vecinal",detail:"Conecta voluntarios y hogares que necesitan apoyo.",role:"organizer"},{id:"n2",type:"network",x:9,y:6,label:"Canal de información verificada",detail:"Distribuye avisos fiables y corrige rumores.",role:"organizer"},{id:"e1",type:"evidence",x:6,y:2,label:"Boletín epidemiológico",detail:"Verifica datos y separa evidencia de especulación.",role:"journalist"},{id:"c1",type:"civilian",x:10,y:6,label:"Hogar en aislamiento",detail:"Necesita una entrega segura y apoyo comunitario.",role:"medic"},{id:"k1",type:"checkpoint",x:10,y:7,label:"Mesa de coordinación sanitaria",detail:"Negocia acceso y cooperación con los servicios locales.",role:"negotiator"}],
 goal:{supply:2,network:2,evidence:1,civilian:1,checkpoint:1},goalText:"Entrega 2 lotes médicos, conecta 2 redes, verifica información, protege un hogar y coordina con salud pública.",reward:5
 },
 {
 id:"m10",year:"2023",chapter:"10",title:"El río no tiene una sola orilla",subtitle:"Dajabón · agua compartida, frontera y diálogo",
 briefing:"2023. La construcción de un canal haitiano en el río Dajabón o Masacre provoca una disputa entre Haití y la República Dominicana. El río y sus recursos son compartidos; la controversia se agrava en un contexto de sequía, tensiones fronterizas y cierres de frontera que afectan a comunidades y comercio. La OEA pide diálogo y recuerda los derechos de ambos países sobre el uso del río. La misión dramatiza una mediación civil: documenta necesidades de agua, conecta agricultores y residentes de ambas orillas, protege a comerciantes y facilita una mesa de diálogo. No presentes a haitianos o dominicanos como bloques homogéneos ni resuelvas por la fuerza una disputa internacional.",
 map:RIVER_BORDER,spawn:[[1,1],[5,1],[1,3],[4,3]],
 guards:[{id:"g1",x:10,y:1,route:[[10,1],[10,2],[10,3],[11,3],[11,4],[10,4]]},{id:"g2",x:5,y:7,route:[[5,7],[6,7],[7,7],[8,7],[9,7],[9,6]]}],
 targets:[{id:"e1",type:"evidence",x:2,y:6,label:"Acuerdo sobre el río",detail:"Verifica los compromisos y documentos disponibles.",role:"journalist"},{id:"e2",type:"evidence",x:9,y:4,label:"Registro de necesidades de agua",detail:"Documenta el impacto en hogares y productores de ambas orillas.",role:"journalist"},{id:"n1",type:"network",x:2,y:7,label:"Comité de usuarios del agua",detail:"Conecta comunidades y agricultores sin borrar sus diferencias.",role:"organizer"},{id:"n2",type:"network",x:9,y:6,label:"Red de comerciantes fronterizos",detail:"Registra necesidades y mantiene comunicación civil.",role:"organizer"},{id:"c1",type:"civilian",x:6,y:5,label:"Familias de la frontera",detail:"Necesitan acceso seguro a agua y servicios.",role:"medic"},{id:"k1",type:"checkpoint",x:10,y:7,label:"Mesa de diálogo binacional",detail:"Facilita una conversación basada en tratados y derechos compartidos.",role:"negotiator"}],
 goal:{evidence:2,network:2,civilian:1,checkpoint:1},goalText:"Documenta 2 registros, conecta a ambas comunidades, protege a familias y facilita el diálogo binacional.",reward:6
 },
 {
 id:"m11",year:"28 DIC 2026",chapter:"11",title:"La noche en que cambió el Caribe",subtitle:"La Habana · protección civil y verificación pública",
 briefing:"28 de diciembre de 2026. Tras los ataques estadounidenses reportados contra objetivos en La Habana, la región entra en una nueva crisis. Las versiones oficiales de Washington y La Habana deben mantenerse atribuidas y separadas de lo que pueda verificarse. En esta operación ficticia de protección civil, preserva testimonios, ayuda a los vecinos a llegar a un lugar seguro y abre un canal independiente de observación. No puedes cambiar el ataque ni decidir el rumbo de los gobiernos; sí puedes impedir que la población y la evidencia desaparezcan de la historia.",
 map:CITY_C,spawn:[[1,1],[5,1],[1,3],[4,3]],
 guards:[{id:"g1",x:10,y:1,route:[[10,1],[10,2],[9,2],[8,2],[8,3],[9,3]]},{id:"g2",x:5,y:7,route:[[5,7],[6,7],[7,7],[8,7],[8,6],[8,5]]}],
 targets:[
  {id:"e1",type:"evidence",x:2,y:6,label:"Testimonio de los residentes",detail:"Un relato directo sobre las consecuencias del ataque que debe preservarse.",role:"journalist"},
  {id:"e2",type:"evidence",x:10,y:4,label:"Registro independiente",detail:"Una cadena de custodia para verificar hechos y atribuir declaraciones.",role:"journalist"},
  {id:"c1",type:"civilian",x:9,y:6,label:"Familias del barrio",detail:"Necesitan asistencia y un corredor civil seguro.",role:"medic"},
  {id:"k1",type:"checkpoint",x:10,y:7,label:"Centro de coordinación civil",detail:"Negocia acceso para observadores y personal de ayuda.",role:"negotiator"}
 ],
 goal:{evidence:2,civilian:1,checkpoint:1},goalText:"Preserva 2 registros, evacúa 1 grupo y abre un canal independiente de observación.",reward:6
 }
];
export const TERRAIN={
 "#":{name:"Edificios",kind:"wall"},
 ".":{name:"Calle",kind:"street"},
 "+":{name:"Plaza",kind:"plaza"},
 "S":{name:"Refugio",kind:"safe"},
 "A":{name:"Archivo",kind:"archive"},
 "C":{name:"Puesto",kind:"checkpoint"},
 "M":{name:"Clínica",kind:"clinic"}
};
export const OBJECTIVE_LABELS={civilian:"Civil",evidence:"Prueba",supply:"Suministro",network:"Enlace",checkpoint:"Mediación"};
