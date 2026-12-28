// Familia ficticia. Los vínculos con el poder pertenecen a su relato privado.
export const navieros={
  id:'lora',name:'Lora Cedeño',short:'Lora',emblem:'⚜',color:'#efbc64',color2:'#863a29',
  className:'Oligarquía naviera',tagline:'El muelle es suyo. La lista de pasajeros también.',
  story:'El abuelo consiguió la concesión cenando con un ministro. Ahora los estibadores piden ver el registro que la naviera guarda bajo llave.',
  home:{name:'Quinta del Mirador',value:89},business:{name:'Naviera del Este',value:134},
  cash:85,debt:57,relations:14,knowledge:2,passive:'Concesión del puerto. Acceso al depósito de carga.',special:{hp:0,lootMult:1},
  generations:[
    [['Octavio',1934,'Armador','negociacion fuerza','Le debe la concesión al ministro y tres nóminas al puerto.'],
     ['Alba',1938,'Médica de a bordo','cuidado archivo','Lleva una segunda lista con los nombres de los polizones.'],
     ['René',1943,'Jefe de máquinas','tecnica fuerza','Quiere abrir el depósito a los vecinos.']],
    [['Marcos',1961,'Perito naval','tecnica archivo','Hijo de Octavio. Investiga las facturas de su padre.'],
     ['Petra',1964,'Delegada sindical','negociacion cuidado','Hija de Alba. Habla en la asamblea del puerto.'],
     ['Joel',1966,'Buzo','fuerza tecnica','Hijo de René. Repara el casco que nadie quiere asegurar.']],
    [['Nadia',1986,'Auditora','archivo negociacion','Hija de Marcos. Busca al verdadero dueño del astillero.'],
     ['Ariel',1989,'Socorrista','cuidado fuerza','Hijo de Petra. Usa las lanchas para rescates.'],
     ['Sol',1992,'Operadora de radio','tecnica negociacion','Hija de Joel. Conserva las llamadas de auxilio.']]
  ].map(gen=>gen.map(([name,birth,role,tags,bio],i)=>({name,id:'lora'+birth,surname:i===1?'Cedeño':'Lora',birth,role,tags:tags.split(' '),bio})))
};
