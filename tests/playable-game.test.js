import test from "node:test";
import assert from "node:assert/strict";
import { MISSIONS, TEAM } from "../public/game-data.js";
import {
  GRID, newCampaign, validateMissions, findPath, reachableTiles, moveUnit,
  availableTasks, performTask, useSpecial, endTurn, advanceMission, retryMission,
  objectiveProgress, campaignComplete
} from "../public/game-core.js";

test("Season One has six valid authored tactical maps", () => {
  assert.equal(validateMissions(), true);
  assert.equal(MISSIONS.length, 6);
  assert.equal(TEAM.length, 4);
  for (const mission of MISSIONS) {
    assert.equal(mission.map.length, GRID.rows);
    assert.ok(mission.map.every(row => row.length === GRID.cols));
    for (const target of mission.targets) {
      const start = mission.spawn.find(([x,y]) => {
        const p = findPath(mission, {x,y}, {x:target.x,y:target.y});
        return p.length > 0 || (x === target.x && y === target.y);
      });
      assert.ok(start, mission.id + " target unreachable: " + target.id);
    }
  }
});

test("movement is path-based, range-limited and consumes one action", () => {
  const game = newCampaign();
  const before = game.units[0].ap;
  const options = reachableTiles(game, "elena");
  assert.ok(options.length > 5);
  const farthest = options.sort((a,b) => b.cost-a.cost)[0];
  const result = moveUnit(game, "elena", farthest.x, farthest.y);
  assert.ok(result.cost <= TEAM[0].move);
  assert.equal(game.units[0].ap, before - 1);
  assert.equal(game.units[0].moved, true);
  assert.throws(() => moveUnit(game, "elena", 2, 1), /gastó su movimiento/);
});

test("buildings block pathfinding and occupied destinations are illegal", () => {
  const mission = MISSIONS[0];
  assert.deepEqual(findPath(mission, {x:1,y:1}, {x:4,y:1}), []);
  const game = newCampaign();
  const teammate = game.units[1];
  assert.throws(() => moveUnit(game, "elena", teammate.x, teammate.y), /ocupada/);
});

test("role-gated objectives require adjacency and spend action points", () => {
  const game = newCampaign();
  assert.equal(availableTasks(game, "manuel").length, 0);
  assert.throws(() => performTask(game, "elena", "c1"), /Acércate/);
  const task = game.targets.find(t => t.id === "n1");
  const positions = [[task.x+1,task.y],[task.x-1,task.y],[task.x,task.y+1],[task.x,task.y-1]];
  const route = positions.map(([x,y]) => ({x,y,path:findPath(game.mission,game.units[0],{x,y})}))
    .filter(x => x.path.length > 0 && x.path.length <= TEAM[0].move)
    .sort((a,b)=>a.path.length-b.path.length)[0];
  assert.ok(route, "organizer can reach the network node");
  moveUnit(game,"elena",route.x,route.y);
  assert.ok(availableTasks(game,"elena").some(t=>t.id==="n1"));
  const before = game.objectives.network;
  performTask(game,"elena","n1");
  assert.equal(game.objectives.network,before+1);
  assert.equal(game.targets.find(t=>t.id==="n1").done,true);
});

test("special abilities have a real gameplay effect and once-per-turn limit", () => {
  const game = newCampaign();
  const start = game.alert;
  useSpecial(game,"elena");
  assert.equal(game.alert, start-22);
  assert.equal(game.units[0].ap,1);
  assert.throws(() => useSpecial(game,"elena"), /habilidad ya se utilizó/);
});

test("patrol turn advances opponents without overlapping player units", () => {
  const game = newCampaign();
  const before = game.guards.map(g => g.x + "," + g.y);
  endTurn(game);
  const after = game.guards.map(g => g.x + "," + g.y);
  assert.notDeepEqual(after,before);
  for (const guard of game.guards) {
    assert.ok(game.units.every(u => u.x !== guard.x || u.y !== guard.y));
  }
  assert.equal(game.turn,2);
  assert.ok(game.units.every(u => u.ap===2 && !u.moved && !u.specialUsed));
});

test("failed operation can be retried without corrupting the campaign", () => {
  const game = newCampaign();
  game.phase = "failed";
  retryMission(game);
  assert.equal(game.phase,"playing");
  assert.equal(game.missionIndex,0);
  assert.equal(game.turn,1);
  assert.equal(game.targets.every(t=>!t.done),true);
});

test("a completed operation advances to a distinct mission and final operation ends season", () => {
  const game = newCampaign();
  game.phase = "debrief";
  game.missionReport = {title:game.mission.title};
  game.history.push({id:game.mission.id,title:game.mission.title});
  advanceMission(game);
  assert.equal(game.missionIndex,1);
  assert.equal(game.mission.id,"m2");
  assert.equal(game.phase,"playing");
  game.missionIndex=MISSIONS.length-1;
  game.phase="debrief";
  game.history = MISSIONS.slice(0,-1).map(m=>({id:m.id,title:m.title}));
  game.history.push({id:MISSIONS.at(-1).id,title:MISSIONS.at(-1).title});
  advanceMission(game);
  assert.equal(game.phase,"finale");
  assert.equal(campaignComplete(game),true);
});

test("mission goals are measurable, not just flavour text", () => {
  const game = newCampaign();
  const status = objectiveProgress(game);
  assert.ok(status.length >= 2);
  assert.ok(status.every(x=>Number.isInteger(x.current) && Number.isInteger(x.target)));
  assert.ok(status.every(x=>x.current <= x.target));
});

test("campaign chronology ends on December 28, 2026 before the December 29 finale", () => {
  assert.deepEqual(MISSIONS.map(m => m.year), ["1965","1966","1978","1984","1994","28 DIC 2026"]);
  assert.match(MISSIONS.at(-1).briefing, /28 de diciembre de 2026/);
  assert.match(MISSIONS.at(-1).briefing, /Cuba|La Habana/);
  assert.doesNotMatch(MISSIONS.at(-1).briefing, /1975/);
});
