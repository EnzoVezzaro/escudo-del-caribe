import { MISSIONS, TEAM, TERRAIN } from "./game-data.js";

export const GRID = { cols: 13, rows: 9, tile: 64 };
export const MAX_ALERT = 100;
export const MAX_SUPPLIES = 8;
const clone = (value) => structuredClone(value);
const inside = (x, y) => x >= 0 && y >= 0 && x < GRID.cols && y < GRID.rows;
const key = (x, y) => x + "," + y;
export const distance = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
export const tileAt = (mission, x, y) => inside(x, y) ? mission.map[y][x] : "#";
export const isWalkable = (mission, x, y) => inside(x, y) && TERRAIN[tileAt(mission, x, y)]?.kind !== "wall";

function occupied(state, x, y, exceptId) {
  return state.units.some((u) => u.id !== exceptId && u.x === x && u.y === y) ||
    state.guards.some((g) => g.x === x && g.y === y);
}

export function findPath(mission, from, to, blocked = new Set()) {
  if (!isWalkable(mission, to.x, to.y) || blocked.has(key(to.x, to.y))) return [];
  const queue = [{ x: from.x, y: from.y }];
  const previous = new Map([[key(from.x, from.y), null]]);
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let head = 0; head < queue.length; head++) {
    const p = queue[head];
    if (p.x === to.x && p.y === to.y) break;
    for (const [dx, dy] of dirs) {
      const nx = p.x + dx, ny = p.y + dy, k = key(nx, ny);
      if (!isWalkable(mission, nx, ny) || blocked.has(k) || previous.has(k)) continue;
      previous.set(k, key(p.x, p.y));
      queue.push({ x: nx, y: ny });
    }
  }
  const end = key(to.x, to.y);
  if (!previous.has(end)) return [];
  const path = [];
  let cursor = end;
  while (cursor !== key(from.x, from.y)) {
    const [x, y] = cursor.split(",").map(Number);
    path.push({ x, y });
    cursor = previous.get(cursor);
  }
  return path.reverse();
}

export function reachableTiles(state, unitId) {
  const unit = state.units.find((u) => u.id === unitId);
  if (!unit || unit.ap < 1 || unit.moved || state.phase !== "playing") return [];
  const blocked = new Set();
  for (const other of state.units) if (other.id !== unitId) blocked.add(key(other.x, other.y));
  for (const guard of state.guards) blocked.add(key(guard.x, guard.y));
  const out = [];
  for (let y = 0; y < GRID.rows; y++) for (let x = 0; x < GRID.cols; x++) {
    if (x === unit.x && y === unit.y) continue;
    const path = findPath(state.mission, unit, { x, y }, blocked);
    if (path.length > 0 && path.length <= unit.move) out.push({ x, y, cost: path.length, path });
  }
  return out;
}

export function validateMissions() {
  if (MISSIONS.length !== 11) throw new Error("Season One must contain eleven operations.");
  for (const mission of MISSIONS) {
    if (mission.map.length !== GRID.rows || mission.map.some((row) => row.length !== GRID.cols))
      throw new Error(mission.id + ": invalid map dimensions.");
    for (const [x, y] of mission.spawn) if (!isWalkable(mission, x, y))
      throw new Error(mission.id + ": operative spawn is blocked.");
    for (const guard of mission.guards) {
      if (!isWalkable(mission, guard.x, guard.y) || guard.route.some(([x, y]) => !isWalkable(mission, x, y)))
        throw new Error(mission.id + ": patrol route crosses blocked terrain.");
    }
    for (const target of mission.targets) if (!isWalkable(mission, target.x, target.y))
      throw new Error(mission.id + ": objective " + target.id + " is on blocked terrain.");
    for (const unit of mission.spawn) {
      if (mission.guards.some((g) => g.x === unit[0] && g.y === unit[1]))
        throw new Error(mission.id + ": operative spawns on a patrol.");
    }
  }
  return true;
}

function freshMission(index, previous) {
  const mission = MISSIONS[index];
  const totals = previous?.totals || { civilians: 0, evidence: 0, supplies: 0, networks: 0, mediations: 0 };
  return {
    schema: 1,
    missionIndex: index,
    mission,
    phase: "playing",
    turn: 1,
    alert: 12,
    supplies: previous?.supplies ?? 4,
    objectives: { civilian: 0, evidence: 0, supply: 0, network: 0, checkpoint: 0 },
    totals: clone(totals),
    units: TEAM.map((template, i) => ({
      ...clone(template), ...{ x: mission.spawn[i][0], y: mission.spawn[i][1], ap: 2, moved: false, specialUsed: false }
    })),
    guards: mission.guards.map((g) => ({ ...clone(g), routeIndex: 0, skip: 0 })),
    targets: clone(mission.targets).map((t) => ({ ...t, done: false })),
    history: previous?.history || [],
    missionReport: null,
    selectedUnit: "elena",
    mode: "select",
    message: "Selecciona un operativo para comenzar.",
    lastEvent: null
  };
}

export function newCampaign() {
  validateMissions();
  return freshMission(0, { supplies: 4, totals: undefined, history: [] });
}

export function moveUnit(state, unitId, x, y) {
  if (state.phase !== "playing") throw new Error("La operación ya terminó.");
  const unit = state.units.find((u) => u.id === unitId);
  if (!unit || unit.ap < 1 || unit.moved) throw new Error("Este operativo ya gastó su movimiento.");
  if (occupied(state, x, y, unitId)) throw new Error("Esa casilla está ocupada.");
  const options = reachableTiles(state, unitId);
  const choice = options.find((p) => p.x === x && p.y === y);
  if (!choice) throw new Error("Destino fuera del alcance o bloqueado.");
  unit.x = x; unit.y = y; unit.ap -= 1; unit.moved = true;
  state.selectedUnit = unitId;
  state.message = unit.name + " avanzó " + choice.cost + " casillas.";
  state.lastEvent = { type: "move", x, y, unitId };
  return { ...choice, unit };
}

export function availableTasks(state, unitId) {
  const unit = state.units.find((u) => u.id === unitId);
  if (!unit || unit.ap < 1 || state.phase !== "playing") return [];
  return state.targets.filter((t) => !t.done && t.role === unit.role && distance(unit, t) <= 1);
}

export function performTask(state, unitId, targetId) {
  if (state.phase !== "playing") throw new Error("La operación ya terminó.");
  const unit = state.units.find((u) => u.id === unitId);
  if (!unit || unit.ap < 1) throw new Error("No quedan puntos de acción.");
  const target = availableTasks(state, unitId).find((t) => t.id === targetId);
  if (!target) throw new Error("Acércate al objetivo con el operativo adecuado.");
  target.done = true;
  unit.ap -= 1;
  const kind = target.type;
  state.objectives[kind] = (state.objectives[kind] || 0) + 1;
  if (kind === "civilian") state.totals.civilians += 1;
  if (kind === "evidence") state.totals.evidence += 1;
  if (kind === "supply") { state.totals.supplies += 1; state.supplies = Math.min(MAX_SUPPLIES, state.supplies + 2); state.alert = Math.max(0, state.alert - 5); }
  if (kind === "network") state.totals.networks += 1;
  if (kind === "checkpoint") {
    state.totals.mediations += 1;
    state.alert = Math.max(0, state.alert - 24);
    for (const guard of state.guards) guard.skip = Math.max(guard.skip, 1);
  }
  state.message = target.label + " · " + taskResult(kind);
  state.lastEvent = { type: kind, x: target.x, y: target.y, unitId };
  checkMissionComplete(state);
  return target;
}

function taskResult(kind) {
  return ({ civilian: "personas evacuadas", evidence: "prueba preservada", supply: "suministros recuperados", network: "enlace establecido", checkpoint: "mediación completada" })[kind] || "objetivo completado";
}

export function useSpecial(state, unitId) {
  if (state.phase !== "playing") throw new Error("La operación ya terminó.");
  const unit = state.units.find((u) => u.id === unitId);
  if (!unit || unit.ap < 1 || unit.specialUsed) throw new Error("La habilidad ya se utilizó o no quedan acciones.");
  let change = 0;
  if (unit.role === "organizer") {
    change = -22;
    const nearest = [...state.guards].sort((a, b) => distance(unit, a) - distance(unit, b))[0];
    if (nearest) nearest.skip = Math.max(nearest.skip, 1);
    state.message = "Elena crea una distracción comunitaria. La patrulla pierde el rastro.";
  } else if (unit.role === "medic") {
    change = -14;
    state.supplies = Math.min(MAX_SUPPLIES, state.supplies + 1);
    state.message = "Inés monta un puesto de primeros auxilios. El equipo recupera recursos.";
  } else if (unit.role === "journalist") {
    if (state.objectives.evidence < 1) throw new Error("Primero debes recuperar una prueba.");
    change = -18;
    state.message = "Manuel verifica y publica una evidencia. La presión sobre el equipo disminuye.";
  } else if (unit.role === "negotiator") {
    change = -26;
    for (const guard of state.guards) guard.skip = Math.max(guard.skip, 1);
    state.message = "Rafael abre un canal de diálogo. La patrulla detiene su avance.";
  }
  state.alert = Math.max(0, state.alert + change);
  unit.ap -= 1;
  unit.specialUsed = true;
  state.lastEvent = { type: "special", x: unit.x, y: unit.y, unitId };
  return { unit, change };
}

function checkMissionComplete(state) {
  const goal = state.mission.goal;
  const completed = Object.entries(goal).every(([kind, needed]) => state.objectives[kind] >= needed);
  if (!completed) return false;
  state.phase = "debrief";
  const bonus = Math.max(0, 3 - Math.floor(state.turn / 3)) + (state.alert < 35 ? 1 : 0);
  state.supplies = Math.min(MAX_SUPPLIES, state.supplies + state.mission.reward + bonus);
  state.missionReport = {
    title: state.mission.title,
    turns: state.turn,
    alert: state.alert,
    bonus,
    objectives: clone(state.objectives),
    totalScore: state.totals.civilians * 100 + state.totals.evidence * 110 + state.totals.networks * 90 + state.totals.mediations * 80 + state.totals.supplies * 40
  };
  state.history.push({ id: state.mission.id, title: state.mission.title, ...state.missionReport });
  state.message = "Operación completada. Lo preservado cuenta.";
  return true;
}

export function advanceMission(state) {
  if (state.phase !== "debrief") throw new Error("Completa la operación antes de continuar.");
  if (state.missionIndex >= MISSIONS.length - 1) {
    state.phase = "finale";
    state.message = "La Temporada I ha llegado a su desenlace.";
    return state;
  }
  const previous = { supplies: state.supplies, totals: state.totals, history: state.history };
  const next = freshMission(state.missionIndex + 1, previous);
  Object.assign(state, next);
  return state;
}

export function retryMission(state) {
  if (state.phase !== "failed") throw new Error("No hay ninguna operación que reiniciar.");
  const previous = { supplies: Math.max(3, state.supplies), totals: state.totals, history: state.history };
  Object.assign(state, freshMission(state.missionIndex, previous));
  return state;
}

function lineOfSight(mission, a, b) {
  if (a.x !== b.x && a.y !== b.y) return false;
  const dx = Math.sign(b.x - a.x), dy = Math.sign(b.y - a.y);
  let x = a.x + dx, y = a.y + dy;
  while (x !== b.x || y !== b.y) {
    if (!isWalkable(mission, x, y)) return false;
    x += dx; y += dy;
  }
  return true;
}

function patrolTurn(state) {
  for (const guard of state.guards) {
    if (guard.skip > 0) { guard.skip--; continue; }
    const visibleUnit = [...state.units]
      .filter((u) => distance(guard, u) <= 4 && (distance(guard, u) <= 2 || lineOfSight(state.mission, guard, u)))
      .sort((a, b) => distance(guard, a) - distance(guard, b))[0];
    const blocked = new Set([
      ...state.guards.filter((g) => g.id !== guard.id).map((g) => key(g.x, g.y)),
      ...state.units.map((u) => key(u.x, u.y))
    ]);
    let destination;
    if (visibleUnit && state.alert >= 42) {
      const approaches = [[1,0],[-1,0],[0,1],[0,-1]]
        .map(([dx,dy]) => ({ x: visibleUnit.x + dx, y: visibleUnit.y + dy }))
        .filter((p) => isWalkable(state.mission,p.x,p.y) && !blocked.has(key(p.x,p.y)))
        .map((p) => ({ point:p, path:findPath(state.mission,guard,p,blocked) }))
        .filter((x) => x.path.length)
        .sort((a,b) => a.path.length-b.path.length);
      destination = approaches[0]?.point;
    } else {
      const route = guard.route[guard.routeIndex % guard.route.length];
      destination = { x: route[0], y: route[1] };
      if (guard.x === destination.x && guard.y === destination.y) {
        guard.routeIndex = (guard.routeIndex + 1) % guard.route.length;
        const nextPoint = guard.route[guard.routeIndex];
        destination = { x: nextPoint[0], y: nextPoint[1] };
      }
    }
    const path = destination ? findPath(state.mission, guard, destination, blocked) : [];
    if (path.length) { guard.x = path[0].x; guard.y = path[0].y; }
  }
}

export function endTurn(state) {
  if (state.phase !== "playing") throw new Error("No se puede finalizar esta operación.");
  patrolTurn(state);
  let pressure = 0;
  for (const guard of state.guards) {
    for (const unit of state.units) {
      const d = distance(guard, unit);
      if (d <= 1) pressure += 18;
      else if (d === 2) pressure += 9;
      else if (d <= 4 && lineOfSight(state.mission, guard, unit)) pressure += 5;
    }
  }
  const sheltered = state.units.filter((u) => ["S", "A", "M", "C", "+"].includes(tileAt(state.mission, u.x, u.y))).length;
  const relief = Math.max(0, sheltered * 2);
  state.alert = Math.min(MAX_ALERT, Math.max(0, state.alert + pressure - relief - 4));
  state.turn += 1;
  for (const unit of state.units) { unit.ap = 2; unit.moved = false; unit.specialUsed = false; }
  state.lastEvent = { type: "turn" };
  if (state.alert >= MAX_ALERT) {
    state.phase = "failed";
    state.message = "La patrulla identificó al equipo. Reorganiza la ruta e inténtalo de nuevo.";
  } else {
    state.message = "Nueva ronda. Observa las patrullas antes de mover al equipo.";
  }
  return { pressure, alert: state.alert, phase: state.phase };
}

export function campaignComplete(state) {
  return state.phase === "finale" && state.history.length === MISSIONS.length;
}

export function objectiveProgress(state) {
  return Object.entries(state.mission.goal).map(([kind, target]) => ({
    kind, target, current: state.objectives[kind] || 0, complete: (state.objectives[kind] || 0) >= target
  }));
}

export function describeUnit(unit) {
  return unit.ap + " AP · " + (unit.moved ? "movimiento usado" : "puede moverse") + " · " +
    (unit.specialUsed ? "habilidad usada" : "habilidad lista");
}
