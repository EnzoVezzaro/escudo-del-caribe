import {navieros} from "./cast.js";
// Escudo del Caribe — datos de la demo HD-2D.
// Cronología canónica: 11 capítulos de public/game-data.js (EnzoVezzaro/escudo-del-caribe)
// + 2 interludios contextuales (1996 y Georges 1998) que NO sustituyen m4–m8.

export const TAG_INFO = {
  fuerza: { label: 'Fuerza', icon: '⚓', color: '#e47a5f', skill: 'Empuje de marea', desc: 'Golpe en área que aparta a las criaturas.' },
  cuidado: { label: 'Cuidado', icon: '✚', color: '#63c7b7', skill: 'Vendaje de emergencia', desc: 'Recupera 2 corazones.' },
  tecnica: { label: 'Técnica', icon: '✦', color: '#e8bb69', skill: 'Chispa de radio', desc: 'Aturde y daña a los ecos cercanos.' },
  archivo: { label: 'Archivo', icon: '▤', color: '#9db6e8', skill: 'Sello de verdad', desc: 'Inmoviliza y vuelve vulnerables a los ecos.' },
  negociacion: { label: 'Diálogo', icon: '◈', color: '#e09aa6', skill: 'Tregua', desc: 'Calma a las criaturas unos segundos.' },
};

export const SKILL_BY_TAG = {
  fuerza: { name: 'Empuje de marea', type: 'aoe', cd: 8, damage: 2, radius: 2.6, knockback: 4 },
  cuidado: { name: 'Vendaje de emergencia', type: 'heal', cd: 9, heal: 2 },
  tecnica: { name: 'Chispa de radio', type: 'chain', cd: 8, damage: 1.5, radius: 4.2, stun: 2 },
  archivo: { name: 'Sello de verdad', type: 'root', cd: 10, radius: 5, stun: 2.6, vuln: 4 },
  negociacion: { name: 'Tregua', type: 'calm', cd: 10, radius: 5, calm: 3.6 },
};

const members = (list) => list.map((m) => ({ ...m, id: m.id }));

// Tres generaciones por familia. La edad se deriva del año de nacimiento y del año en curso.
export const FAMILIES = [
  {
    id: 'marin',
    name: 'Marín Valera',
    short: 'Marín',
    emblem: '⚓',
    className: 'Trabajadora · puerto y muelle',
    tagline: 'Gente de muelle: redes, motores y memoria compartida.',
    color: '#e7a45d',
    color2: '#3b9a9a',
    home: { name: 'Casa del muelle', value: 18 },
    business: { name: 'Cooperativa de redes La Caleta', value: 12 },
    cash: 14,
    debt: 5,
    relations: 5,
    knowledge: 2,
    passive: 'Gente de muelle: +1 corazón y +1 material por victoria.',
    special: { hp: 1, lootMult: 1.0 },
    story: 'En 1965 los Marín Valera viven junto al muelle de Santo Domingo. Tomás carga redes, Lucía cura en el patio y Samuel escucha el mundo por una radio vieja. La crisis les debe favores al vecindario, no a los poderosos. Cada generación hereda la casa del muelle, la cooperativa y una libreta de deudas que se paga con trabajo.',
    parents: [null, null, null],
    generations: [
      members([
        { id: 'tomas', name: 'Tomás', surname: 'Marín', birth: 1938, role: 'Estibador y timonel', tags: ['fuerza', 'tecnica'], look: 'hat', bio: 'Carga fardos como si fueran plumas y conoce cada corriente del puerto.' },
        { id: 'lucia', name: 'Lucía', surname: 'Valera', birth: 1942, role: 'Curandera del barrio', tags: ['cuidado', 'negociacion'], look: 'bandana', bio: 'Sana con hierbas y palabras; nadie discute con ella en la plaza.' },
        { id: 'samuel', name: 'Samuel', surname: 'Marín', birth: 1946, role: 'Radioaficionado', tags: ['archivo', 'tecnica'], look: 'glasses', bio: 'Anota frecuencias y noticias en cuadernos que nadie más conserva.' },
      ]),
      members([
        { id: 'elena', name: 'Elena', surname: 'Marín', birth: 1962, role: 'Maestra y sindicalista', tags: ['negociacion', 'archivo'], look: 'bun', bio: 'Hija de Lucía. Organiza asambleas y guarda actas con celo.' },
        { id: 'nicolas', name: 'Nicolás', surname: 'Marín', birth: 1966, role: 'Mecánico naval', tags: ['fuerza', 'tecnica'], look: 'cap', bio: 'Hijo de Tomás. Resucita motores que otros dan por perdidos.' },
        { id: 'rosa', name: 'Rosa', surname: 'Valera', birth: 1969, role: 'Enfermera comunitaria', tags: ['cuidado', 'archivo'], look: 'scarf', bio: 'Sobrina de Lucía. Lleva un botiquín y un registro de cada casa.' },
      ]),
      members([
        { id: 'diego', name: 'Diego', surname: 'Marín', birth: 1988, role: 'Buzo y rescatista', tags: ['fuerza', 'cuidado'], look: 'short', bio: 'Hijo de Nicolás. Baja al agua turbia sin dudar.' },
        { id: 'lua', name: 'Lua', surname: 'Marín', birth: 1993, role: 'Ingeniera de redes', tags: ['tecnica', 'archivo'], look: 'long', bio: 'Hija de Elena. Conecta antenas y respalda archivos comunitarios.' },
        { id: 'amara', name: 'Amara', surname: 'Valera', birth: 1999, role: 'Gestora cultural', tags: ['negociacion', 'cuidado'], look: 'curly', bio: 'Nieta de Rosa. Teje acuerdos entre vecinos y visitantes.' },
      ]),
    ],
  },
  {
    id: 'montalvo',
    name: 'Montalvo Arvelo',
    short: 'Montalvo',
    emblem: '⚖',
    className: 'Comerciante · bodega y crédito',
    tagline: 'La bodega del balcón: crédito, olfato y palabra empeñada.',
    color: '#e0b45e',
    color2: '#c45a4d',
    home: { name: 'Casa de balcón', value: 34 },
    business: { name: 'Bodega El Ancla', value: 26 },
    cash: 38,
    debt: 16,
    relations: 4,
    knowledge: 3,
    passive: 'Crédito de barrio: +25 % de solarios en botín.',
    special: { hp: 0, lootMult: 1.25 },
    story: 'Los Montalvo Arvelo atienden la bodega El Ancla bajo un balcón cubierto de buganvillas. Valentina fía arroz y anota cada peso; Efraín lleva los libros; Camila cose y escucha. Su casa vale más de lo que deben, pero la crisis bancaria y las malas rachas enseñan que un negocio familiar también puede quebrar si nadie lo cuida.',
    parents: [null, null, null],
    generations: [
      members([
        { id: 'valentina', name: 'Valentina', surname: 'Montalvo', birth: 1936, role: 'Bodeguera', tags: ['negociacion', 'fuerza'], look: 'bun', bio: 'Lleva las cuentas de la bodega en la cabeza y los bultos en los brazos.' },
        { id: 'efrain', name: 'Efraín', surname: 'Arvelo', birth: 1940, role: 'Contador', tags: ['archivo', 'tecnica'], look: 'glasses', bio: 'Revisa libros ajenos con la misma paciencia con que remienda los propios.' },
        { id: 'camila', name: 'Camila', surname: 'Montalvo', birth: 1944, role: 'Costurera y mediadora', tags: ['cuidado', 'negociacion'], look: 'redhead', bio: 'Remienda vestidos y enemistades con la misma aguja.' },
      ]),
      members([
        { id: 'hector', name: 'Héctor', surname: 'Montalvo', birth: 1958, role: 'Comerciante y concejal', tags: ['negociacion', 'archivo'], look: 'hat', bio: 'Hijo de Valentina. Aprendió a negociar entre arrobas de arroz y actas municipales.' },
        { id: 'teresa', name: 'Teresa', surname: 'Arvelo', birth: 1964, role: 'Farmacéutica', tags: ['cuidado', 'tecnica'], look: 'scarf', bio: 'Hija de Camila. Sabe qué medicina falta antes de que se acabe.' },
        { id: 'oscar', name: 'Óscar', surname: 'Montalvo', birth: 1968, role: 'Transportista', tags: ['fuerza', 'negociacion'], look: 'cap', bio: 'Sobrino de Efraín. Mueve camiones y contactos por toda la isla.' },
      ]),
      members([
        { id: 'ines', name: 'Inés', surname: 'Montalvo', birth: 1987, role: 'Abogada comunitaria', tags: ['archivo', 'negociacion'], look: 'long', bio: 'Hija de Héctor. Defiende contratos de agua y causa común.' },
        { id: 'mateo', name: 'Mateo', surname: 'Arvelo', birth: 1992, role: 'Técnico solar', tags: ['tecnica', 'fuerza'], look: 'short', bio: 'Hijo de Teresa. Instala paneles donde la red eléctrica falla.' },
        { id: 'clara', name: 'Clara', surname: 'Montalvo', birth: 1997, role: 'Psicóloga social', tags: ['cuidado', 'archivo'], look: 'curly', bio: 'Hija de Óscar. Acompaña duelos y documenta lo que la comunidad recuerda.' },
      ]),
    ],
  },
  {
    id: 'duverge',
    name: 'Duvergé Pellerano',
    short: 'Duvergé',
    emblem: '✦',
    className: 'Élite letrada · archivo y hacienda',
    tagline: 'Casona del Cabildo: privilegio, archivo y deudas con la historia.',
    color: '#b9a6e8',
    color2: '#4b7e9e',
    home: { name: 'Casona del Cabildo', value: 72 },
    business: { name: 'Archivo y notaría', value: 40 },
    cash: 76,
    debt: 46,
    relations: 3,
    knowledge: 5,
    passive: 'Memoria de archivo: +1 conocimiento y pistas en los retos.',
    special: { hp: -1, lootMult: 1.0, hint: true },
    story: 'Los Duvergé Pellerano habitan la casona más alta de la plaza. Tienen papeles, contactos y una fortuna que se sostiene sobre hipotecas y favores antiguos. No son villanos ni héroes: Aurora redacta escrituras, Aníbal atiende enfermos y Beatriz dibuja puentes. Su reto es usar el archivo para servir a la comunidad sin repetir los silencios que su apellido heredó.',
    parents: [null, null, null],
    generations: [
      members([
        { id: 'aurora', name: 'Aurora', surname: 'Duvergé', birth: 1934, role: 'Notaria', tags: ['archivo', 'negociacion'], look: 'bun', bio: 'Conoce el valor exacto de una firma y el precio de guardar silencio.' },
        { id: 'anibal', name: 'Aníbal', surname: 'Pellerano', birth: 1938, role: 'Médico', tags: ['cuidado', 'archivo'], look: 'glasses', bio: 'Atiende en la casa y archiva cada historia clínica.' },
        { id: 'beatriz', name: 'Beatriz', surname: 'Duvergé', birth: 1943, role: 'Ingeniera civil', tags: ['tecnica', 'fuerza'], look: 'redhead', bio: 'Calcula puentes y carga vigas sin pedir permiso.' },
      ]),
      members([
        { id: 'rafael', name: 'Rafael', surname: 'Duvergé', birth: 1957, role: 'Diplomático', tags: ['negociacion', 'archivo'], look: 'hat', bio: 'Hijo de Aurora. Negocia con la misma libreta con que su madre redactaba.' },
        { id: 'sofia', name: 'Sofía', surname: 'Pellerano', birth: 1962, role: 'Arquitecta', tags: ['tecnica', 'fuerza'], look: 'short', bio: 'Hija de Beatriz. Diseña refugios que resisten temporales.' },
        { id: 'gabriel', name: 'Gabriel', surname: 'Duvergé', birth: 1966, role: 'Médico salubrista', tags: ['cuidado', 'archivo'], look: 'glasses2', bio: 'Sobrino de Aníbal. Piensa en barrios enteros como si fueran un solo paciente.' },
      ]),
      members([
        { id: 'mariana', name: 'Mariana', surname: 'Duvergé', birth: 1985, role: 'Periodista de datos', tags: ['archivo', 'negociacion'], look: 'long', bio: 'Hija de Rafael. Publica bases de datos que caben en un bolsillo.' },
        { id: 'joaquin', name: 'Joaquín', surname: 'Pellerano', birth: 1990, role: 'Ingeniero ambiental', tags: ['tecnica', 'fuerza'], look: 'short', bio: 'Hijo de Sofía. Trabaja en agua, suelos y energía para comunidades.' },
        { id: 'valeria', name: 'Valeria', surname: 'Duvergé', birth: 1995, role: 'Cooperante', tags: ['cuidado', 'negociacion'], look: 'curly', bio: 'Hija de Gabriel. Convencida de que los archivos sirven para curar.' },
      ]),
    ],
  },
  navieros,
];

export const TIMELINE = [
  {
    id: 'm1', kind: 'chapter', chapter: 1, year: '1965', yearNumeric: 1965, dateLabel: 'ABRIL 1965',
    title: 'Un corredor para la ciudad', place: 'Santo Domingo',
    brief: 'Abril de 1965. Tras el golpe militar de 1963 contra el gobierno de Juan Bosch, una crisis constitucional y militar desemboca en una guerra civil. La intervención estadounidense comienza el 28 de abril. Esta operación dramatizada se concentra en el coste humano en Santo Domingo: abre un corredor civil, acompaña a familias hasta un refugio y conecta ayuda vecinal. No es una recreación literal de una operación militar.',
    theme: 'golden', arena: 0, gate: 0, gateSkill: 'fuerza', npc: 'carmen', npcName: 'Doña Carmen', npcRole: 'Vendedora del mercado',
    npcIntro: ['¡Muchacho, qué bueno que pasas! La calle está revuelta y hay familias sin poder cruzar.', 'Los Ecos del Rumor rondan la plaza y han escondido las llaves del corredor en un arcón.', 'Despeja la zona, abre el portón con alguien de fuerza y lleva el registro a la mesa de la memoria.'],
    objective: 'Habla con Doña Carmen en el mercado', relicName: 'Llaves del corredor', relicIcon: 'anchor', gateName: 'Portón del corredor', memorialVerb: 'Registrar el corredor',
    dialogueAfter: 'El corredor queda abierto. La solidaridad no detuvo la crisis, pero evitó que la gente quedara sola.', minigame: 'm1', ring: 'Memoria y oficio',
  },
  {
    id: 'm2', kind: 'chapter', chapter: 2, year: '1966', yearNumeric: 1966, dateLabel: 'JUNIO 1966',
    title: 'Lo que debe quedar escrito', place: 'Santo Domingo',
    brief: 'Junio de 1966. Joaquín Balaguer gana las elecciones celebradas tras la crisis y comienza un período de doce años en el poder. La transición electoral no borra las restricciones a la oposición ni las consecuencias de la intervención. Documenta registros, verifica testimonios y negocia acceso a los archivos. Los documentos y personajes de esta operación son dramatizados; no atribuyas órdenes o diálogos inventados a personas reales.',
    theme: 'morning', arena: 1, gate: 1, gateSkill: 'archivo', npc: 'andres', npcName: 'Don Andrés', npcRole: 'Archivista del barrio',
    npcIntro: ['La tinta se borra si nadie la cuida. Tengo dos registros que pueden desaparecer esta misma tarde.', 'Los Ecos del Rumor ya están revolviendo los papeles junto a la fuente. Recupera el libro de guardia.', 'Después abre el arcón del archivo: necesitarás a alguien que sepa de documentos.'],
    objective: 'Habla con Don Andrés junto a la fuente', relicName: 'Libro de guardia', relicIcon: 'cassette', gateName: 'Arcón del archivo', memorialVerb: 'Sellar la cadena de custodia',
    dialogueAfter: 'Lo que queda escrito se puede defender. La memoria entra al archivo con fecha, firma y testigo.', minigame: 'm2', ring: 'Memoria y oficio',
  },
  {
    id: 'm3', kind: 'chapter', chapter: 3, year: '1978', yearNumeric: 1978, dateLabel: 'MAYO 1978',
    title: 'El voto bajo vigilancia', place: 'República Dominicana',
    brief: 'Mayo de 1978. La oposición desafía la continuidad de Joaquín Balaguer y los resultados apuntan a la victoria de Antonio Guzmán. Protege los registros electorales, conecta observadores civiles y facilita una salida institucional. La misión dramatiza la protección de la evidencia y la presión ciudadana; no altera el resultado histórico ni inventa un operativo real.',
    theme: 'noon', arena: 2, gate: 2, gateSkill: 'negociacion', npc: 'maria', npcName: 'María', npcRole: 'Delegada electoral',
    npcIntro: ['Las actas del escrutinio tienen que llegar completas a la mesa de garantías. Hay rumores sembrados por todas partes.', 'Los Ecos del Rumor custodian una copia de resultados en el atrio. Recupérala sin perder la calma.', 'La puerta de la mesa solo se abre con diálogo. Busca a alguien que sepa negociar.'],
    objective: 'Habla con María en la plaza', relicName: 'Copia de resultados', relicIcon: 'saltstar', gateName: 'Mesa de garantías', memorialVerb: 'Entregar las actas',
    dialogueAfter: 'El resultado no se decide en la plaza, pero la vigilancia ciudadana ayudó a que se respetara.', minigame: 'm3', ring: 'Garantías',
  },
  {
    id: 'm4', kind: 'chapter', chapter: 4, year: '1984', yearNumeric: 1984, dateLabel: 'ABRIL 1984',
    title: 'El costo del ajuste', place: 'Santo Domingo',
    brief: 'Abril de 1984. El aumento de los precios básicos y la incertidumbre alrededor de las medidas de austeridad provocan protestas y disturbios. Protege a residentes, facilita suministros esenciales y documenta de forma independiente lo ocurrido. No conviertas a quienes protestan en enemigos ni presentes cifras de víctimas sin fuente.',
    theme: 'dusk', arena: 3, gate: 3, gateSkill: 'cuidado', npc: 'carmen', npcName: 'Doña Carmen', npcRole: 'Vendedora del mercado',
    npcIntro: ['Con estos precios, una cesta básica pesa más que un saco de carbón. La gente tiene hambre, no maldad.', 'Los Ecos del Rumor se alimentan de la desesperación. Recupera el registro de precios que dejaron en la plaza.', 'El botiquín de campaña está bajo sello de cuidado. Solo alguien que sepa curar puede abrirlo.'],
    objective: 'Habla con Doña Carmen en el mercado', relicName: 'Registro de precios', relicIcon: 'suncoin', gateName: 'Botiquín de campaña', memorialVerb: 'Registrar la respuesta pública',
    dialogueAfter: 'La austeridad no se vivió como una cifra: se vivió en la mesa de cada casa. Documentarlo es parte de proteger a la gente.', minigame: 'm4', ring: 'Protección civil',
  },
  {
    id: 'm5', kind: 'chapter', chapter: 5, year: '1994', yearNumeric: 1994, dateLabel: '1994',
    title: 'El pacto que acorta el poder', place: 'República Dominicana',
    brief: 'La elección presidencial de 1994 queda marcada por denuncias de fraude y una profunda disputa sobre la legitimidad del resultado. La presión política e internacional conduce a un compromiso que acorta el mandato y abre reformas institucionales. Protege copias de los registros, conecta observadores y facilita una mesa de mediación. No decidas el resultado electoral: el desenlace histórico está fijado.',
    theme: 'bluehour', arena: 1, gate: 4, gateSkill: 'negociacion', npc: 'maria', npcName: 'María', npcRole: 'Observadora cívica',
    npcIntro: ['La disputa por las actas tiene en vilo al país. Lo que hagamos ahora puede abrir una salida institucional.', 'Hay una urna con copias en el atrio. Los Ecos del Rumor quieren convertir la duda en niebla.', 'La mesa de diálogo está cerrada con un protocolo. Necesitarás a alguien capaz de negociar.'],
    objective: 'Habla con María en la plaza', relicName: 'Acta de escrutinio', relicIcon: 'compass', gateName: 'Mesa de diálogo', memorialVerb: 'Entregar copias a la mesa',
    dialogueAfter: 'El pacto acortó el mandato y abrió reformas. No resolvió todo, pero demostró que la presión cívica puede cambiar las reglas.', minigame: 'm5', ring: 'Garantías',
  },
  {
    id: 'i1996', kind: 'interlude', year: '1996', yearNumeric: 1996, dateLabel: '1996 · INTERLUDIO',
    title: 'El traspaso que se repite', place: 'Santo Domingo · contexto transitable',
    brief: 'Interludio cívico. En 1996 la alternancia electoral lleva a Leonel Fernández a la presidencia y el país vuelve a cambiar de gobierno por las urnas. Las instituciones y las deudas sociales no se transforman de un día para otro. Este interludio contextual no sustituye ningún capítulo: se recorre sin combate para observar continuidades.',
    theme: 'dawn', arena: 1, npc: 'andres', npcName: 'Don Andrés', npcRole: 'Cronista de la plaza',
    npcIntro: ['Hoy no hay puertas que forzar, solo memoria que recorrer. El país vuelve a cambiar de gobierno por las urnas.', 'Visita las dos placas de la plaza: una habla de la alternancia y otra de lo que aún queda por hacer. Luego vuelve conmigo.'],
    objective: 'Habla con Don Andrés y visita las dos placas', dialogueAfter: 'La democracia no se agota en una elección: se cuida todos los días.', interlude: true, marks: [{ x: -3.2, z: -1.4, title: 'Placa de la alternancia', text: '1996 · La alternancia se vuelve costumbre electoral. Queda la pregunta por la calidad de las instituciones.' }, { x: 6.2, z: 5.6, title: 'Placa de las deudas sociales', text: '1996 · Cambiar de gobierno no borra la desigualdad. La memoria sirve para nombrar lo que falta.' }], ring: 'Garantías',
  },
  {
    id: 'i1998', kind: 'interlude', year: '1998', yearNumeric: 1998, dateLabel: 'SEPTIEMBRE 1998 · INTERLUDIO',
    title: 'Georges y la reconstrucción', place: 'Santo Domingo y el sur · contexto transitable',
    brief: 'Interludio contextual. El huracán Georges azotó la República Dominicana en septiembre de 1998 y dejó graves daños en vivienda, cultivos e infraestructura. La respuesta mostró redes de solidaridad y también fragilidades de coordinación. Se recorre sin combate: una pausa para pensar cómo se reconstruye y quién queda atrás. No sustituye los capítulos m4–m8.',
    theme: 'storm', arena: 2, npc: 'maria', npcName: 'María', npcRole: 'Voluntaria de reconstrucción',
    npcIntro: ['Después de Georges, medio barrio aprendió a compartir agua y techo. Estas dos placas guardan lo que no debemos olvidar.', 'Visítalas y vuelve: la reconstrucción empieza por saber qué se perdió y quién ayudó.'],
    objective: 'Habla con María y visita las dos placas', dialogueAfter: 'La solidaridad fue enorme, pero no reemplaza la prevención. Reconstruir es también recordar.', interlude: true, marks: [{ x: -2.4, z: -1.6, title: 'Placa de la solidaridad', text: '1998 · Vecinos, iglesias, juntas y organizaciones abrieron albergues y compartieron alimentos tras Georges.' }, { x: 6.6, z: 5.9, title: 'Placa de la prevención', text: '1998 · La reconstrucción debe pensar en vivienda segura, drenajes y alertas tempranas.' }], ring: 'Protección civil',
  },
  {
    id: 'm6', kind: 'chapter', chapter: 6, year: '2003–2005', yearNumeric: 2003, dateLabel: '2003–2005',
    title: 'El precio de la confianza', place: 'Santo Domingo',
    brief: '2003–2005. La intervención de Baninter tras revelarse un fraude y pasivos ocultos desencadena una crisis bancaria, depreciación, inflación y una profunda pérdida de confianza. La crisis se extiende y el país negocia apoyo y reestructuración financiera. Esta operación dramatizada protege registros de depositantes, verifica documentos, conecta asistencia vecinal y facilita una audiencia pública. No atribuyas delitos a personas no condenadas ni inventes operaciones reales.',
    theme: 'night', arena: 5, gate: 5, gateSkill: 'archivo', npc: 'efrain', npcName: 'Efraín', npcRole: 'Contador de la bodega',
    npcIntro: ['Los libros no mienten, pero hay que saber leerlos. Con la crisis bancaria, cada cuenta de ahorro es una familia.', 'Los Ecos del Rumor han envuelto la plaza en niebla. Recupera el libro de operaciones que dejaron en el atrio.', 'El archivo de la audiencia tiene un sello. Abrelo con alguien que entienda de documentos.'],
    objective: 'Habla con Efraín junto al mercado', relicName: 'Libro de operaciones', relicIcon: 'eye', gateName: 'Archivo de la audiencia', memorialVerb: 'Presentar los registros',
    dialogueAfter: 'La confianza cuesta años en construir y una tarde en perderse. La transparencia es la única forma de empezar a recuperarla.', minigame: 'm6', ring: 'Memoria y oficio',
  },
  {
    id: 'm7', kind: 'chapter', chapter: 7, year: '2010', yearNumeric: 2010, dateLabel: '12 DE ENERO DE 2010',
    title: 'Un puente de solidaridad', place: 'Jimaní · frontera',
    brief: '12 de enero de 2010. Un terremoto devastador golpea Haití. La República Dominicana se convierte en un corredor fundamental de asistencia médica, logística y humanitaria. Organizaciones de ambos lados de la isla coordinan el paso de suministros, transporte y atención en la frontera. La misión dramatiza el trabajo civil de respuesta: organiza carga, habilita rutas, atiende a personas desplazadas y evita que los trámites bloqueen la ayuda. No presenta a Haití como un territorio sin agencia ni reduce la respuesta a un solo gobierno.',
    theme: 'dawn', arena: 4, gate: 6, gateSkill: 'fuerza', npc: 'carmen', npcName: 'Doña Carmen', npcRole: 'Coordinadora del acopio',
    npcIntro: ['Del otro lado de la frontera nos necesitan ahora. La ayuda no puede quedarse dormida en un almacén.', 'Los Ecos del Rumor han rodeado el cargamento de medicinas en el muelle. Despeja el paso y recupéralo.', 'El portón del muelle está atascado. Alguien con fuerza tendrá que levantarlo.'],
    objective: 'Habla con Doña Carmen en el mercado', relicName: 'Cargamento humanitario', relicIcon: 'saltstar', gateName: 'Portón del muelle', memorialVerb: 'Despachar el cargamento',
    dialogueAfter: 'La ayuda cruzó porque mucha gente, en ambas orillas, se negó a mirar hacia otro lado.', minigame: 'm7', ring: 'Solidaridad',
  },
  {
    id: 'm8', kind: 'chapter', chapter: 8, year: '2017', yearNumeric: 2017, dateLabel: 'SEPTIEMBRE 2017',
    title: 'Cuando se apagaron las islas', place: 'Puerto Rico · localidad dramatizada',
    brief: 'Septiembre de 2017. Tras el paso de Irma, el huracán María golpea Dominica y Puerto Rico. Las redes eléctricas y de comunicación quedan gravemente dañadas; comunidades quedan aisladas y las rutas terrestres se vuelven difíciles. La misión se sitúa en una localidad puertorriqueña compuesta y dramatizada. Reconecta puntos de comunicación, lleva suministros a zonas aisladas, ayuda a residentes y documenta necesidades para una recuperación transparente. No simules el huracán como espectáculo ni inventes cifras de víctimas.',
    theme: 'blackout', arena: 3, gate: 7, gateSkill: 'tecnica', npc: 'samuel', npcName: 'Samuel', npcRole: 'Radioaficionado',
    npcIntro: ['Sin luz ni teléfono, la radio es casi un milagro. Hay vecinos que llevan días sin saber de sus familias.', 'Los Ecos del Rumor se hicieron fuertes en la oscuridad. Recupera la antena portátil que dejaron junto a la fuente.', 'El repetidor está bloqueado. Necesitas manos técnicas para ponerlo a transmitir.'],
    objective: 'Habla con Samuel en la plaza', relicName: 'Antena portátil', relicIcon: 'antenna', gateName: 'Repetidor comunitario', memorialVerb: 'Transmitir el registro de daños',
    dialogueAfter: 'Cuando se apagaron las islas, la solidaridad vecinal mantuvo encendida la señal. La reconstrucción justa empieza por documentar lo que falta.', minigame: 'm8', ring: 'Comunicaciones',
  },
  {
    id: 'm9', kind: 'chapter', chapter: 9, year: '2020–2021', yearNumeric: 2020, dateLabel: '2020–2021',
    title: 'La distancia entre nosotros', place: 'Santo Domingo',
    brief: '2020–2021. La pandemia de COVID-19 transforma la vida cotidiana en el Caribe. La República Dominicana confirma su primer caso en marzo de 2020; las restricciones de movilidad, la presión sobre los servicios sanitarios y la pérdida de ingresos afectan de forma desigual a las comunidades. La misión es una dramatización de respuesta comunitaria: coordina suministros, protege al personal sanitario, verifica información pública y mantiene redes de apoyo a distancia. No conviertas la enfermedad en un enemigo visible ni presentes decisiones sanitarias complejas como simples elecciones morales.',
    theme: 'overcast', arena: 5, gate: 8, gateSkill: 'cuidado', npc: 'lucia', npcName: 'Lucía', npcRole: 'Curandera del barrio',
    npcIntro: ['La enfermedad no es un monstruo que se vea; el miedo y la desinformación sí. Hay hogares que no pueden salir a comprar.', 'Recupera el lote de mascarillas y equipos que quedó en la plaza. Los Ecos del Rumor lo están disputando.', 'La caja de suministros está sellada. Necesitas a alguien que sepa de cuidado para abrirla con seguridad.'],
    objective: 'Habla con Lucía en la plaza', relicName: 'Lote de protección', relicIcon: 'eye', gateName: 'Caja de suministros', memorialVerb: 'Entregar el lote al puesto de salud',
    dialogueAfter: 'La distancia física no impidió que las redes de cuidado se acercaran. Verificar y acompañar también era proteger la salud.', minigame: 'm9', ring: 'Salud pública',
  },
  {
    id: 'm10', kind: 'chapter', chapter: 10, year: '2023', yearNumeric: 2023, dateLabel: '2023',
    title: 'El río no tiene una sola orilla', place: 'Dajabón',
    brief: '2023. La construcción de un canal haitiano en el río Dajabón o Masacre provoca una disputa entre Haití y la República Dominicana. El río y sus recursos son compartidos; la controversia se agrava en un contexto de sequía, tensiones fronterizas y cierres de frontera que afectan a comunidades y comercio. La OEA pide diálogo y recuerda los derechos de ambos países sobre el uso del río. La misión dramatiza una mediación civil: documenta necesidades de agua, conecta agricultores y residentes de ambas orillas, protege a comerciantes y facilita una mesa de diálogo. No presentes a haitianos o dominicanos como bloques homogéneos ni resuelvas por la fuerza una disputa internacional.',
    theme: 'drygold', arena: 4, gate: 9, gateSkill: 'negociacion', npc: 'maria', npcName: 'María', npcRole: 'Comerciante fronteriza',
    npcIntro: ['El río no entiende de banderas. Pero la sequía y el cierre de la frontera sí golpean a los dos lados.', 'Hay un registro de necesidades de agua que los Ecos del Rumor quieren ahogar en la plaza. Recupéralo.', 'La mesa de diálogo está trabada. Solo se abrirá con alguien que sepa negociar.'],
    objective: 'Habla con María en la plaza', relicName: 'Registro de necesidades de agua', relicIcon: 'conch', gateName: 'Mesa de diálogo binacional', memorialVerb: 'Presentar el registro de agua',
    dialogueAfter: 'El agua sigue siendo compartida. La mesa no resolvió la disputa, pero abrió un cauce para seguir hablando.', minigame: 'm10', ring: 'Diálogo',
  },
  {
    id: 'm11', kind: 'chapter', chapter: 11, year: '28 DIC 2026', yearNumeric: 2026, dateLabel: '28 DE DICIEMBRE DE 2026',
    title: 'La noche en que cambió el Caribe', place: 'La Habana · operación ficticia de protección civil',
    brief: '28 de diciembre de 2026 · Cierre documental. La misión en La Habana es una ficción de protección civil. Conserva testimonios, acompaña a los vecinos y distingue lo que consta en el archivo de lo que cada fuente declara. Un anuncio no demuestra que algo haya sucedido.',
    theme: 'night', arena: 1, gate: 10, gateSkill: 'archivo', npc: 'andres', npcName: 'Don Andrés', npcRole: 'Cronista de la noche',
    npcIntro: ['La ciudad no duerme esta noche. La gente necesita llegar a un lugar seguro y que alguien registre lo que pasa con rigor.', 'Los Ecos del Rumor siembran versiones sin firma. Recupera el cuaderno de testimonios que dejaron en el atrio.', 'El canal de verificación está sellado. Abrelo con alguien que sepa de archivo y cadena de custodia.'],
    objective: 'Habla con Don Andrés en la plaza', relicName: 'Cuaderno de testimonios', relicIcon: 'cassette', gateName: 'Canal de verificación', memorialVerb: 'Abrir el canal independiente',
    dialogueAfter: 'Preservaste testimonios, ayudaste a llegar a lugar seguro y abriste un canal donde los hechos pueden ser verificados.', minigame: 'm11', ring: 'Protección civil',
  },
];

// Los textos de los capítulos se basan en la cronología canónica. Los interludios van aparte.
export const INTERLUDES = TIMELINE.filter((t) => t.kind === 'interlude');
export const CHAPTERS = TIMELINE.filter((t) => t.kind === 'chapter');

export const encargos={
  marin:{x:-6,z:27,tag:'tecnica',name:'Reparar el motor del taller'},
  montalvo:{x:-13,z:23,tag:'negociacion',name:'Negociar crédito en la fonda'},
  duverge:{x:6,z:20.4,tag:'archivo',name:'Cotejar cartas en Correos'},
  lora:{x:6,z:29.4,tag:'negociacion',name:'Abrir el depósito de la naviera'}
};
export const ARENAS = [
  { x: 7.2, z: -1.0, radius: 3.1, label: 'Atrio de la iglesia' },
  { x: -1.2, z: 4.0, radius: 3.3, label: 'Plaza de la fuente' },
  { x: 0.2, z: 8.0, radius: 3.2, label: 'Calle del mercado' },
  { x:0,z:22,radius:3,label:'Correos' },
  { x:11.9,z:22,radius:3,label:'Paseo de la Aduana' },
  { x:-10,z:25,radius:3,label:'Patio del taller' },
];

// Puertas de habilidad: cada una exige una etiqueta distinta y tiene su propio objeto en el mundo.
export const GATE_SPOTS = [
  { x: 11.9, z: 3.45, name: 'Portón del corredor', kind: 'muelle' },
  { x: -10.8, z: 10.5, name: 'Arcón del archivo', kind: 'arcon' },
  { x: 4.6, z: -1.7, name: 'Mesa de garantías', kind: 'mesa' },
  { x: -5.2, z: 5.8, name: 'Botiquín de campaña', kind: 'botiquin' },
  { x: 8.6, z: 6.2, name: 'Mesa de diálogo', kind: 'mesa' },
  { x: -6, z: 26, name: 'Archivo de la audiencia', kind: 'arcon' },
  { x: 11.9, z: 3.45, name: 'Portón del muelle', kind: 'muelle' },
  { x: 4.7, z: -1.6, name: 'Repetidor comunitario', kind: 'repetidor' },
  { x: -13, z: 24, name: 'Caja de suministros', kind: 'botiquin' },
  { x: 8.6, z: 6.2, name: 'Mesa de diálogo binacional', kind: 'mesa' },
  { x: -10.8, z: 10.5, name: 'Canal de verificación', kind: 'arcon' },
];

export const MEMORIAL_SPOT = { x: -3.8, z: 7.2 };

export const NPCS = {
  carmen: { name: 'Doña Carmen', role: 'Vendedora del mercado', sheet: 'npc-carmen', x: -7.3, z: -1.4, ambient: 'El mango está dulce hoy. Llévate uno para el camino, mi amor.' },
  berto: { name: 'Don Berto', role: 'Vigía de la plaza', sheet: 'npc-berto', x: 6.6, z: 4.9, ambient: 'Yo vi cosas que no salen en los libros. Pregunta con respeto y te cuento.' },
  maria: { name: 'María', role: 'Vecina de la plaza', sheet: 'npc-maria', x: 1.1, z: 6.3, ambient: 'Si ves a mi hermano por el muelle, dile que la cena está en casa.' },
  andres: { name: 'Don Andrés', role: 'Cronista del barrio', sheet: 'npc-andres', x: -3.4, z: 9.8, ambient: 'Los papeles viejos huelen a humedad, pero también a verdad.' },
  efrain: { name: 'Efraín', role: 'Contador de la bodega', sheet: 'npc-berto', x: -7.3, z: -1.4, ambient: 'Los números cantan si sabes escucharlos.' },
  lucia: { name: 'Lucía', role: 'Curandera del barrio', sheet: 'npc-carmen', x: -7.3, z: -1.4, ambient: 'Primero respira. Después cuentas lo que pasa.' },
  samuel: { name: 'Samuel', role: 'Radioaficionado', sheet: 'npc-andres', x: -3.4, z: 9.8, ambient: 'Anoche escuché una emisora de Mayagüez. O de allá cerquita.' },
};

export const MINIGAMES = {
  m1: {
    type: 'sequence', title: 'Abrir un corredor seguro', context: 'Ordena las acciones para acompañar a una familia hasta el refugio sin exponerla.', xp: 6,
    steps: ['Escuchar qué necesita la familia', 'Asegurar la ruta y llevar botiquín', 'Acompañar el traslado hasta el refugio', 'Registrar quiénes llegaron y qué falta'],
    hint: 'Primero las personas; después el registro.',
  },
  m2: {
    type: 'classify', title: 'Clasificar la evidencia', context: 'Decide qué grado de respaldo tiene cada documento antes de archivarlo.', xp: 6,
    items: [
      { text: 'Acta con fecha, firmas y hora de entrada al depósito', answer: 'verificado', why: 'Tiene cadena de custodia y datos cotejables.' },
      { text: 'Versión de un mando militar sin documento que la respalde', answer: 'atribuido', why: 'Es una declaración atribuida a una parte, no un hecho verificado.' },
      { text: 'Cifra que circula en corrillos, sin autor ni registro', answer: 'no-verificado', why: 'Sin fuente ni registro no debe publicarse como dato.' },
    ],
    hint: 'Verificado = con registro cotejable. Atribuido = dicho por alguien identificable. Sin verificar = rumor.',
  },
  m3: {
    type: 'classify', title: 'Cotejar las actas', context: 'Clasifica cada registro electoral por su valor probatorio.', xp: 6,
    items: [
      { text: 'Acta firmada por delegados de ambos partidos y cotejada con la copia de la mesa', answer: 'verificado', why: 'Dos copias y firmas cruzadas la hacen verificable.' },
      { text: 'Comunicado del partido de gobierno sobre su propio resultado', answer: 'atribuido', why: 'Es una fuente interesada: se cita como versión oficial, no como conteo independiente.' },
      { text: 'Boletín sin mesa, sin acta y sin responsable identificable', answer: 'no-verificado', why: 'No hay forma de rastrear quién lo emitió ni con qué base.' },
    ],
    hint: 'Una fuente oficial no es lo mismo que un dato verificado por una mesa independiente.',
  },
  m4: {
    type: 'sequence', title: 'Proteger antes que señalar', context: 'Ordena una respuesta civil ante la protesta por el alza de precios.', xp: 6,
    steps: ['Atender la necesidad básica de los hogares', 'Registrar precios y respuesta pública sin especular', 'Abrir una mesa de mediación con garantías', 'Exigir rendición de cuentas y reparación'],
    hint: 'Nunca empieces por criminalizar a quienes protestan.',
  },
  m5: {
    type: 'sequence', title: 'El pacto que acorta el poder', context: 'Ordena los pasos de una salida institucional a la disputa electoral.', xp: 6,
    steps: ['Conservar copias de las actas en poder de la ciudadanía', 'Cotejar los registros con observadores independientes', 'Abrir una mesa de diálogo con ambas fuerzas', 'Acordar garantías y reformas verificables'],
    hint: 'Sin evidencia conservada no hay negociación creíble.',
  },
  m6: {
    type: 'classify', title: 'Auditar la confianza', context: 'Clasifica cada documento de la crisis bancaria antes de llevarlo a la audiencia.', xp: 6,
    items: [
      { text: 'Libro contable sellado con cadena de custodia', answer: 'verificado', why: 'El sello y la custodia permiten rastrear su integridad.' },
      { text: 'Declaración de un implicado ante la comisión investigadora', answer: 'atribuido', why: 'Es una declaración de parte: se cita con nombre y contexto.' },
      { text: 'Mensaje reenviado que anuncia la quiebra de otro banco', answer: 'no-verificado', why: 'Un rumor puede provocar una estampida; no se difunde sin verificación.' },
    ],
    hint: 'En una crisis financiera, el rumor también es un actor económico.',
  },
  m7: {
    type: 'choice', title: 'La ayuda no puede esperar', context: 'Llega un cargamento de medicinas y agua al paso fronterizo. ¿Qué haces?', xp: 6,
    options: [
      { text: 'Acordar una lista común y trazable con organizaciones de ambos lados y agilizar el paso', correct: true, why: 'Coordinar y rendir cuentas acelera la ayuda sin borrar la agencia de nadie.' },
      { text: 'Esperar a que cada institución complete su trámite por separado', correct: false, why: 'La duplicación de trámites retrasa la atención cuando cada hora cuenta.' },
      { text: 'Entregar solo lo que sobre después de abastecer el lado dominicano', correct: false, why: 'La solidaridad no es un excedente: las necesidades de ambas orillas son urgentes.' },
    ],
    hint: 'Piensa en la dignidad de quienes reciben y en la trazabilidad de lo que se entrega.',
  },
  m8: {
    type: 'sequence', title: 'Reconectar sin apagar a nadie', context: 'Ordena la respuesta comunitaria tras el apagón y los daños por María.', xp: 6,
    steps: ['Restablecer la radio comunitaria y confirmar quién necesita ayuda', 'Mapear daños y necesidades con los propios residentes', 'Distribuir agua, medicinas y energía temporal por prioridades', 'Publicar un registro de daños para una reconstrucción transparente'],
    hint: 'La información y el mapeo hecho con la comunidad van antes que la distribución.',
  },
  m9: {
    type: 'classify', title: 'Verificar antes de reenviar', context: 'Clasifica los mensajes que llegan a la red de cuidado vecinal.', xp: 6,
    items: [
      { text: 'Boletín epidemiológico con fuente, fecha y método de conteo', answer: 'verificado', why: 'Se puede rastrear su origen y cómo se elaboró.' },
      { text: 'Declaración de una autoridad sanitaria sobre nuevas medidas', answer: 'atribuido', why: 'Es la posición de una autoridad identificada; puede ser incompleta o cambiar.' },
      { text: 'Cadena de mensajes que recomienda un remedio casero para no vacunarse', answer: 'no-verificado', why: 'No tiene respaldo científico y puede causar daño.' },
    ],
    hint: 'En salud pública, la fuente importa tanto como el mensaje.',
  },
  m10: {
    type: 'choice', title: 'El río no tiene una sola orilla', context: 'Agricultores de ambas orillas necesitan agua y la tensión fronteriza crece. ¿Cuál es el mejor paso?', xp: 6,
    options: [
      { text: 'Documentar necesidades de ambas orillas y facilitar una mesa técnica basada en derechos compartidos', correct: true, why: 'El río es compartido; el diálogo con datos abre una salida sostenible.' },
      { text: 'Cerrar el paso hasta que la otra parte ceda', correct: false, why: 'La coerción castiga sobre todo a comunidades y comercio de ambos lados.' },
      { text: 'Resolver el reparto por la fuerza', correct: false, why: 'La fuerza no resuelve una disputa internacional por recursos compartidos.' },
    ],
    hint: 'Busca la opción que incluya a ambas orillas y base el diálogo en evidencia.',
  },
  m11: {
    type: 'classify', title: 'Lo verificable y lo atribuido', context: 'La información sobre la noche del 28 de diciembre es confusa. Clasifica antes de compartir.', xp: 6,
    items: [
      { text: 'Declaración de un portavoz sobre una futura reunión de emergencia', answer: 'atribuido', why: 'Es la versión de una parte identificada; debe citarse como tal.' },
      { text: 'Registro independiente con hora, lugar y cadena de custodia', answer: 'verificado', why: 'Si se contrasta con otras fuentes y se preserva su origen, es evidencia verificable.' },
      { text: 'Mensaje viral que asegura un número de víctimas sin fuente ni registro', answer: 'no-verificado', why: 'No se publica como hecho: puede ser erróneo y causar más daño.' },
    ],
    hint: 'Atribuye lo que dicen los gobiernos; verifica lo que puedas documentar; no difundas lo que no tiene fuente.',
  },
};

export const SOURCES = [
  { name: 'Cronología canónica del proyecto (game-data.js)', url: 'https://github.com/EnzoVezzaro/escudo-del-caribe/blob/main/public/game-data.js', note: 'Fuente de los 11 capítulos m1–m11 y sus fechas. Consultado para esta demo.' },
  { name: 'U.S. Army Center of Military History — Dominican Republic, 1965', url: 'https://history.army.mil/Research/Reference-Topics/Army-Campaigns/Brief-Summaries/Armed-Forces-Expeditions/Dominican-Republic/', note: 'Contexto de la crisis de 1965 y la intervención estadounidense.' },
  { name: 'Organización de Estados Americanos', url: 'https://www.oas.org/', note: 'Contexto regional: 1965, 1994 y la controversia del río Dajabón/Masacre (2023).' },
  { name: 'Junta Central Electoral de la República Dominicana', url: 'https://jce.gob.do/', note: 'Contexto electoral de 1966, 1978, 1994 y 1996.' },
  { name: 'Banco Central de la República Dominicana', url: 'https://www.bancentral.gov.do/', note: 'Contexto de la crisis bancaria de 2003–2005.' },
  { name: 'OPS/OMS — Organización Panamericana de la Salud', url: 'https://www.paho.org/', note: 'Contexto de la respuesta al terremoto de Haití (2010) y la pandemia de COVID-19 (2020–2021).' },
  { name: 'NOAA National Hurricane Center', url: 'https://www.nhc.noaa.gov/', note: 'Trayectorias e informes de Georges (1998), Irma y María (2017).' },
  { name: 'Naciones Unidas en el Caribe · 31 de octubre de 2025', url: 'https://caribbean.un.org/en/304421-us-strikes-caribbean-and-pacific-breach-international-law-says-un-rights-chief', note: 'Embarcaciones en el Caribe y el Pacífico. Posición del alto comisionado Volker Türk.' },
  { name: 'AP — ejercicios militares de EE. UU. cerca de Cuba (citado por el material de investigación del proyecto)', url: 'https://apnews.com/article/cuba-trump-us-military-exercises-caribbean-10a27465be5857c1be6d548801d0929e', note: 'Contexto del material de investigación; no se usa para afirmar hechos no confirmados.' },
];

export const EDITORIAL_NOTES = [
  'Hechos verificados y ficción jugable van separados. Las familias Marín Valera, Montalvo Arvelo y Duvergé Pellerano, sus miembros, los Ecos del Rumor y las operaciones de cada capítulo son ficción dramática.',
  'Los 11 capítulos conservan la cronología oficial m1–m11. Los interludios de 1996 y del huracán Georges (1998) son contexto transitable y no sustituyen los capítulos m4–m8.',
  'No se recrean ataques reales ni se señalan objetivos militares. Los enemigos son criaturas ficticias que representan rumor, prisa y desinformación.',
  'Las afirmaciones sobre hechos de 2026 se mantienen atribuidas a las partes y a la prensa; lo anunciado o no confirmado no se presenta como hecho consumado.',
  'Derrota: solo se pierde el botín sin consolidar de ese intento. No hay muerte permanente, no se borra la campaña y no se pierde vivienda, negocio ni ahorro consolidado.',
];
