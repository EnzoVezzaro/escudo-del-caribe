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
 id:"m6",year:"28 DIC 2026",chapter:"06",title:"La noche en que cambió el Caribe",subtitle:"La Habana · protección civil y verificación pública",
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
