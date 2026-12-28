> **SUPERSEDED — archived previous HD-2D implementation.** For the new cinematic side-scrolling pixel-art game, use [PIXEL-ACTION-RECONSTRUCTION](PIXEL-ACTION-RECONSTRUCTION.md) and [OhMyGame handoff](pixel-action/OHMYGAME-HANDOFF.md). Old art, 3D renderer plans, asset routes, and screenshots are not approved sources for production. Preserve historical facts only after verification.

# Dinámicas y jefes de Temporada I

Cada nivel comparte el loop de acción y exploración pero cambia ritmo, regiones, objetivos y minijuegos. La historia pública y las instituciones se representan según fuentes. Los antagonistas de acción son personajes humanos ficticios plausibles y, sólo en encuentros excepcionales, figuras simbólicas de fantasía contenida. Nunca se reconstruyen ataques reales ni se atribuyen hechos inventados a personas reales. No cambiar hechos públicos. Todos los contratos de sistemas están definidos en src/hd2d/campaign.js, con pruebas deterministas. La integración al runtime debe verificarse; un contrato no prueba jugabilidad.

| ID | Región | Mecánica | Desafío | Jefe ficticio | Patrón |
| --- | --- | --- | --- | --- | --- |
| m1 | La ciudad del Ozama | escort | Guide families between safe points while dodging fictional Rumor wisps. | Vigía de la Niebla | lunge |
| m2 | Archivo del barrio | archive | Recupera tres registros, compara sellos y dialoga con un censor ficticio. | Sin combate obligatorio; el Custodio simbólico queda reservado. | Puzzle de sellos |
| m3 | Plaza de las garantías | relay | Deliver linked documents across distinct routes; switch to negotiation at a locked gate. | Eco de la Plaza | orbit |
| m4 | Mercado y barrio | supply | Collect and distribute limited supplies under a changing route timer. | Sombra del Desabasto | pulse |
| m5 | Cabildo y centro cívico | route | Open parallel paths by solving environmental locks with different family skills. | Guardián del Laberinto | split |
| i1996 | Ciudad en transición | explore | Discover and compare two public-memory markers; no combat boss. | No boss; contextual exploration | — |
| i1998 | Barrio tras el temporal | rescue | Repair crossings and escort neighbors to shelter; no combat boss. | No boss; contextual exploration | — |
| m6 | Distrito comercial | trade | Choose resource allocations and safeguard deliveries through market paths. | Espejismo de la Deuda | shield-pulse |
| m7 | Jimaní solidario | rescue | Carry relief to stations, repair a crossing and coordinate companions. | La Brecha | split-lunge |
| m8 | Costa y comunicaciones | repair | Navigate flooded routes, restore relays in order and react to environmental pulses. | Núcleo del Vendaval | orbit-pulse |
| m9 | Red comunitaria | delivery | Deliver supplies to separated stations, avoid hazards, coordinate family responsibilities. | El Silencio | pulse-shield |
| m10 | El río compartido | bridge | Route water symbols and cross environmental puzzles using contrasting abilities. | Remolino del Umbral | orbit-split |
| sea | Mar Caribe · interludio ficticio | navigation | Steer a civilian rescue craft through environmental obstacles and document testimony. | No boss; contextual exploration | — |
| m11 | Memoria del Caribe | finale | Combine skills learned, rescue fictional civilians and assemble the historical archive. | La Sombra del Olvido | sequence |

## Combate y aventura
Movimiento directo, ataques de cadena, esquiva invulnerable limitada, anticipación del ataque (telegraph), ventana de recuperación, patrones diferentes por fase y jefe. Cuerpo y animación responden a la acción; efectos y sonido original separados. Cambios de miembro permiten diferentes habilidades y accesos al mundo. Encuentros recompensan exploración, no grind. Plataformas, rutas de rescate, reparación, navegación y puzzles se integran en el mismo espacio; cada época tiene consecuencias familiares y diferencias en entornos. Derrota conserva campaña y patrimonio consolidado. No utilizar eventos violentos reales como niveles de combate.


## Alcance de la implementación
Ver HD2D-LEVEL-DESIGN.md para secuencias y reintentos de las 14 etapas, HD2D-SCREEN-SPEC.md para su presentación. 1965/1966 son candidatos integrados; las 12 restantes son planos/contratos, no juego completo. No escalar la campaña hasta QA visual real del primer distrito.
