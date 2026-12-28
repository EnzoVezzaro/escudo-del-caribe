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
 briefing:"La ciudad está fragmentada. Tres familias esperan ayuda al otro lado de las calles vigiladas. Abre un corredor seguro y llévalas hasta el refugio. No puedes detener la crisis; sí puedes evitar que la población quede abandonada.",
 map:CITY_A,spawn:[[1,1],[2,1],[1,2],[2,2]],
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
 briefing:"La transición política no borró lo sucedido. Dos registros pueden desaparecer durante el traslado de archivos. El equipo debe documentarlos y publicar una cadena de custodia verificable antes de que la patrulla cierre la manzana.",
 map:CITY_B,spawn:[[1,1],[2,1],[1,2],[2,2]],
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
 id:"m3",year:"1968",chapter:"03",title:"Una ruta para el suministro",subtitle:"Cibao · logística civil y continuidad",
 briefing:"Las comunidades rurales reciben alimentos y medicinas de forma irregular. Recupera dos cargamentos y acompaña a quienes esperan en el camino. Las rutas son estrechas: mover al equipo en bloque puede llamar la atención.",
 map:CITY_C,spawn:[[1,1],[2,1],[1,2],[2,2]],
 guards:[{id:"g1",x:10,y:1,route:[[10,1],[10,2],[9,2],[8,2],[8,3],[9,3]]},{id:"g2",x:5,y:7,route:[[5,7],[6,7],[7,7],[8,7],[8,6],[8,5]]}],
 targets:[
  {id:"s1",type:"supply",x:5,y:2,label:"Depósito cooperativo",detail:"Medicinas y alimentos registrados.",role:"medic"},
  {id:"s2",type:"supply",x:10,y:5,label:"Punto de distribución",detail:"Un segundo cargamento espera autorización.",role:"organizer"},
  {id:"c1",type:"civilian",x:9,y:6,label:"Familia del camino",detail:"Necesita acompañamiento hasta el refugio.",role:"medic"},
  {id:"c2",type:"civilian",x:3,y:5,label:"Comunidad aislada",detail:"Pide un enlace de ayuda.",role:"organizer"},
  {id:"n1",type:"network",x:2,y:7,label:"Cooperativa local",detail:"Puede organizar la distribución.",role:"organizer"}
 ],
 goal:{supply:2,civilian:1},goalText:"Recupera 2 cargamentos y evacúa 1 grupo.",reward:4
 },
 {
 id:"m4",year:"1970",chapter:"04",title:"El precio del puerto",subtitle:"Santo Domingo · contratos y autonomía",
 briefing:"Un contrato de operación portuaria promete inversión rápida, pero deja las condiciones fuera del escrutinio público. Reúne los documentos, habla con quienes trabajan allí y consigue una mesa de negociación con garantías.",
 map:CITY_A,spawn:[[1,1],[2,1],[1,2],[2,2]],
 guards:[{id:"g1",x:10,y:1,route:[[10,1],[10,2],[11,2],[11,3],[10,3],[9,3]]},{id:"g2",x:5,y:7,route:[[5,7],[6,7],[7,7],[7,6],[7,5],[6,5]]}],
 targets:[
  {id:"e1",type:"evidence",x:2,y:6,label:"Borrador del contrato",detail:"Condiciones de exclusividad y control.",role:"journalist"},
  {id:"e2",type:"evidence",x:9,y:5,label:"Registro de concesiones",detail:"Pagos, plazos y obligaciones públicas.",role:"journalist"},
  {id:"n1",type:"network",x:3,y:6,label:"Asamblea de trabajadores",detail:"La comunidad necesita voz en la mesa.",role:"organizer"},
  {id:"k1",type:"checkpoint",x:10,y:7,label:"Oficina de negociación",detail:"Presenta una propuesta auditada.",role:"negotiator"}
 ],
 goal:{evidence:2,network:1,checkpoint:1},goalText:"Reúne 2 documentos, conecta a los trabajadores y negocia garantías.",reward:4
 },
 {
 id:"m5",year:"1972",chapter:"05",title:"La red que permanece",subtitle:"Caribe · cooperación sin subordinación",
 briefing:"Los gobiernos negocian por separado mientras las comunidades necesitan ayuda compartida. Establece tres enlaces civiles entre el refugio, el centro de salud y la cooperativa. Una red no sustituye al poder institucional, pero puede sostener a quienes quedan fuera.",
 map:CITY_B,spawn:[[1,1],[2,1],[1,2],[2,2]],
 guards:[{id:"g1",x:10,y:1,route:[[10,1],[9,1],[8,1],[8,2],[8,3],[9,3]]},{id:"g2",x:4,y:7,route:[[4,7],[5,7],[6,7],[7,7],[7,6],[7,5]]}],
 targets:[
  {id:"n1",type:"network",x:5,y:2,label:"Centro vecinal",detail:"Primer nodo de coordinación.",role:"organizer"},
  {id:"n2",type:"network",x:9,y:5,label:"Clínica comunitaria",detail:"Segundo nodo: asistencia y registros.",role:"organizer"},
  {id:"n3",type:"network",x:2,y:7,label:"Cooperativa del muelle",detail:"Tercer nodo: suministros compartidos.",role:"organizer"},
  {id:"c1",type:"civilian",x:10,y:6,label:"Familia sin transporte",detail:"Necesita llegar a un punto seguro.",role:"medic"},
  {id:"k1",type:"checkpoint",x:10,y:7,label:"Paso regional",detail:"Una tregua permite conectar la última ruta.",role:"negotiator"}
 ],
 goal:{network:3,civilian:1},goalText:"Conecta 3 nodos civiles y evacúa 1 grupo.",reward:5
 },
 {
 id:"m6",year:"28 DIC 2026",chapter:"06",title:"La noche en que cambió el Caribe",subtitle:"La Habana · protección civil y verificación pública",
 briefing:"28 de diciembre de 2026. Tras los ataques estadounidenses reportados contra objetivos en La Habana, la región entra en una nueva crisis. Las versiones oficiales de Washington y La Habana deben mantenerse atribuidas y separadas de lo que pueda verificarse. En esta operación ficticia de protección civil, preserva testimonios, ayuda a los vecinos a llegar a un lugar seguro y abre un canal independiente de observación. No puedes cambiar el ataque ni decidir el rumbo de los gobiernos; sí puedes impedir que la población y la evidencia desaparezcan de la historia.",
 map:CITY_C,spawn:[[1,1],[2,1],[1,2],[2,2]],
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
