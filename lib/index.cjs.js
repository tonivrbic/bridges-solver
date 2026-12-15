var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if ((from && typeof from === "object") || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, {
          get: () => from[key],
          enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable,
        });
  }
  return to;
};
var __toCommonJS = (mod) =>
  __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  solver: () => solver,
});
module.exports = __toCommonJS(index_exports);

// src/utils.ts
function traverseUp(puzzle, x, y) {
  for (let row = x - 1; row >= 0; row--) {
    if (puzzle[row][y] === "=" || puzzle[row][y] === "-") {
      return 0;
    }
    if (isIsland(puzzle[row][y])) {
      return {
        bridges: detectBridges(puzzle[row + 1][y]),
        position: [row, y],
        value: puzzle[row][y],
      };
    }
  }
  return 0;
}
function traverseDown(puzzle, x, y) {
  for (let row = x + 1; row < puzzle.length; row++) {
    if (puzzle[row][y] === "=" || puzzle[row][y] === "-") {
      return 0;
    }
    if (isIsland(puzzle[row][y])) {
      return {
        bridges: detectBridges(puzzle[row - 1][y]),
        position: [row, y],
        value: puzzle[row][y],
      };
    }
  }
  return 0;
}
function traverseRight(puzzle, x, y) {
  for (let column = y + 1; column < puzzle[x].length; column++) {
    if (puzzle[x][column] === "$" || puzzle[x][column] === "|") {
      return 0;
    }
    if (isIsland(puzzle[x][column])) {
      return {
        bridges: detectBridges(puzzle[x][column - 1]),
        position: [x, column],
        value: puzzle[x][column],
      };
    }
  }
  return 0;
}
function traverseLeft(puzzle, x, y) {
  for (let column = y - 1; column >= 0; column--) {
    if (puzzle[x][column] === "$" || puzzle[x][column] === "|") {
      return 0;
    }
    if (isIsland(puzzle[x][column])) {
      return {
        bridges: detectBridges(puzzle[x][column + 1]),
        position: [x, column],
        value: puzzle[x][column],
      };
    }
  }
  return 0;
}
function isIsland(field) {
  return Number(field) > 0;
}
function getNeighbors(node) {
  return node.neighbors.filter((n) => !!n);
}
function getBridges(node) {
  return getNeighbors(node).reduce((a, b) => a + b.bridges, 0);
}
function getBridgesRemaining(node) {
  return node.value - getNeighbors(node).reduce((a, b) => a + b.bridges, 0);
}
function updateState(node) {
  const neighbors = getNeighbors(node);
  neighbors.filter((x) => x.bridges === 2).forEach((x) => (x.done = true));
  const connectedBridges = neighbors.reduce((a, b) => a + b.bridges, 0);
  if (connectedBridges === node.value) {
    node.completed = true;
    neighbors.forEach((neighbor) => {
      neighbor.done = true;
      const reverseConnection = getNeighbors(neighbor.node).find(
        (n) => n.node.id === node.id,
      );
      reverseConnection.done = true;
      reverseConnection.bridges = neighbor.bridges;
    });
  }
}
function updateStates(nodes) {
  nodes.forEach((n) => updateState(n));
}
function getNotCompletedNodes(graph) {
  return graph.filter((n) => !n.completed);
}
function isPuzzleCompleted(graph) {
  return (
    getNotCompletedNodes(graph).length === 0 &&
    getSubGraph(graph[0]).length === graph.length
  );
}
function transformNode(node) {
  let value = node.value;
  const allNeighbors = getNeighbors(node);
  const activeNeighbors = allNeighbors.filter((x) => x.done === false);
  allNeighbors
    .filter((x) => x.done === true)
    .forEach((x) => (value -= x.bridges));
  return {
    neighbors: activeNeighbors,
    value,
  };
}
function fillPuzzleWithBridge(puzzle, x1, y1, x2, y2, numberOfBridges) {
  if (numberOfBridges === 0) {
    return;
  }
  let sign = "";
  if (x1 === x2) {
    sign = numberOfBridges === 2 ? "=" : "-";
    for (let j = Math.min(y1, y2) + 1; j <= Math.max(y1, y2) - 1; j++) {
      if (puzzle[x1][j] === "=") {
        break;
      }
      if (puzzle[x1][j] === "-" && sign === "-") {
      }
      puzzle[x1][j] = sign;
    }
  } else if (y1 === y2) {
    sign = numberOfBridges === 2 ? "$" : "|";
    for (let i = Math.min(x1, x2) + 1; i <= Math.max(x1, x2) - 1; i++) {
      if (puzzle[i][y1] === "$") {
        break;
      }
      if (puzzle[i][y1] === "|" && sign === "|") {
      }
      puzzle[i][y1] = sign;
    }
  }
}
function calculateIndex(index) {
  if (index === 2) {
    return 0;
  } else if (index === 3) {
    return 1;
  } else {
    return index + 2;
  }
}
function cleanNeighbors(node, puzzle) {
  const newNeighbors = [
    traverseUp(puzzle, node.position[0], node.position[1]),
    traverseRight(puzzle, node.position[0], node.position[1]),
    traverseDown(puzzle, node.position[0], node.position[1]),
    traverseLeft(puzzle, node.position[0], node.position[1]),
  ];
  for (let i = 0; i < newNeighbors.length; i++) {
    const element = newNeighbors[i];
    if (element === 0 && node.neighbors[i] !== null) {
      const neighborIndex = calculateIndex(i);
      node.neighbors[i].node.neighbors[neighborIndex] = null;
      node.neighbors[i] = null;
    }
  }
  if (node.completed) {
    for (let i = 0; i < node.neighbors.length; i++) {
      if (node.neighbors[i] !== null && node.neighbors[i].bridges === 0) {
        const ni = calculateIndex(i);
        node.neighbors[i].node.neighbors[ni] = null;
        node.neighbors[i] = null;
      }
    }
  }
}
function cleanGraph(graph, puzzle) {
  updateStates(graph);
  graph.forEach((node) => cleanNeighbors(node, puzzle));
}
function getSubGraph(node) {
  const toVisit = [];
  const visitedNodes = [];
  const visitedNodeIds = [];
  toVisit.push(node);
  visitedNodeIds.push(node.id);
  visitedNodes.push(node);
  while (toVisit.length > 0) {
    const popped = toVisit.pop();
    popped.neighbors.forEach((neighbor) => {
      if (
        neighbor !== null &&
        neighbor.bridges > 0 &&
        visitedNodeIds.indexOf(neighbor.node.id) === -1
      ) {
        toVisit.push(neighbor.node);
        visitedNodeIds.push(neighbor.node.id);
        visitedNodes.push(neighbor.node);
      }
    });
  }
  return visitedNodes;
}
function clamp(min, max, value) {
  return Math.max(min, Math.min(value, max));
}
function detectBridges(field) {
  if (field === "=" || field === "$") {
    return 2;
  }
  if (field === "-" || field === "|") {
    return 1;
  }
  return 0;
}

// src/graph.ts
function createGraph(puzzle) {
  const extractedIslands = extractIslands(puzzle);
  const nodes = createNodes(puzzle, extractedIslands);
  connectNodes(nodes);
  updateStates(nodes);
  return nodes;
}
function extractIslands(puzzle) {
  const islands = [];
  puzzle.forEach((row, i) => {
    row.forEach((item, j) => {
      if (isIsland(item)) {
        islands.push({
          position: [i, j],
          value: item,
        });
      }
    });
  });
  return islands;
}
function createNodes(puzzle, extractedIslands) {
  return extractedIslands.map((item, index) => {
    const up = traverseUp(puzzle, item.position[0], item.position[1]);
    const right = traverseRight(puzzle, item.position[0], item.position[1]);
    const down = traverseDown(puzzle, item.position[0], item.position[1]);
    const left = traverseLeft(puzzle, item.position[0], item.position[1]);
    const neighbors = [];
    for (const i of [up, right, down, left]) {
      if (typeof i === "number") {
        neighbors.push(null);
      } else {
        neighbors.push({
          bridges: i.bridges,
          done: false,
          node: {},
          position: i.position,
        });
      }
    }
    return {
      completed: false,
      id: index,
      neighbors,
      position: item.position,
      value: +item.value,
    };
  });
}
function connectNodes(graphNodes) {
  for (const item of graphNodes) {
    for (let i = 0; i < item.neighbors.length; i++) {
      const v = item.neighbors[i];
      if (v !== null) {
        const node = graphNodes.find(
          (n) =>
            n.position[0] === v.position[0] && n.position[1] === v.position[1],
        );
        item.neighbors[i].node = node;
      }
    }
  }
}

// src/islands.ts
var solveFor = (value, puzzle, node, neighbors) => {
  if (value === 1) {
    return one(node, neighbors, puzzle);
  }
  if (value === 2) {
    return two(node, neighbors, puzzle);
  }
  return others(value, node, neighbors, puzzle);
};
function one(node, neighbors, puzzle) {
  if (neighbors.length === 1) {
    return connectTo(node, neighbors, 1, puzzle);
  }
  if (
    node.value === 1 &&
    neighbors.filter((x) => x.node.value > 1).length === 1
  ) {
    return connectTo(
      node,
      neighbors.filter((x) => x.node.value > 1),
      1,
      puzzle,
    );
  }
  return 0;
}
function two(node, neighbors, puzzle) {
  if (neighbors.length === 1) {
    const bridges =
      getBridgesRemaining(neighbors[0].node) + neighbors[0].bridges;
    return connectTo(node, neighbors, bridges === 1 ? 1 : 2, puzzle);
  }
  if (
    node.value === 2 &&
    neighbors.length === 2 &&
    neighbors.every((x) => x.node.value === 2)
  ) {
    return connectTo(node, neighbors, 1, puzzle);
  }
  const unique = new Set(neighbors.map((x) => getBridgesRemaining(x.node)));
  if (
    neighbors.length === 2 &&
    unique.size === 1 &&
    unique.has(1) &&
    neighbors.every((x) => x.bridges === 0)
  ) {
    return connectTo(node, neighbors, 1, puzzle);
  }
  if (
    neighbors.length === 2 &&
    unique.size === 2 &&
    unique.has(1) &&
    neighbors.every((x) => x.bridges === 0)
  ) {
    const neighborWithTwo = neighbors.find(
      (x) => getBridgesRemaining(x.node) !== 1,
    );
    return connectTo(node, [neighborWithTwo], 1, puzzle);
  }
  if (
    node.value === 2 &&
    neighbors.length === 2 &&
    unique.size === 2 &&
    neighbors.some((x) => x.node.value === 2) &&
    neighbors.some((x) => x.node.value > 2) &&
    neighbors.every((x) => x.bridges === 0)
  ) {
    const largerNeighbor = neighbors.find((x) => x.node.value > 2);
    return connectTo(node, [largerNeighbor], 1, puzzle);
  }
  return 0;
}
function others(value, node, neighbors, puzzle) {
  if (neighbors.length === Math.ceil(value / 2)) {
    return connectTo(node, neighbors, value % 2 === 0 ? 2 : 1, puzzle);
  }
  const { one: neighborsWithValueOne, other: neighborsWithoutValueOne } =
    separateNeighbors(neighbors);
  if (
    neighbors.length === neighborsWithValueOne.length &&
    neighbors.length <= value
  ) {
    return connectTo(node, neighborsWithValueOne, 1, puzzle, true);
  }
  if (
    ((value === 4 && neighbors.length === 3) ||
      (value === 6 && neighbors.length === 4)) &&
    neighborsWithValueOne.length === 1
  ) {
    return connectTo(node, neighborsWithoutValueOne, 1, puzzle);
  }
  const canAddOneBridge = neighbors.filter(
    (x) => clamp(1, 2, getBridgesRemaining(x.node) - x.bridges) === 1,
  );
  const canAddTwoBridges = neighbors.filter(
    (x) => clamp(1, 2, getBridgesRemaining(x.node) - x.bridges) !== 1,
  );
  if (
    canAddOneBridge.length === neighbors.length &&
    value - getBridges(node) === neighbors.length
  ) {
    return connectTo(node, neighbors, 1, puzzle, true);
  }
  if (
    value === neighbors.length &&
    canAddTwoBridges.length === 1 &&
    canAddOneBridge.length === value - 1 &&
    getBridges(node) === 0
  ) {
    return connectTo(node, canAddTwoBridges, 1, puzzle);
  }
  return 0;
}
function separateNeighbors(neighbors) {
  const onlyOne = [];
  const moreThanOne = [];
  for (const neighbor of neighbors) {
    if (transformNode(neighbor.node).value === 1) {
      onlyOne.push(neighbor);
    } else {
      moreThanOne.push(neighbor);
    }
  }
  return { one: onlyOne, other: moreThanOne };
}
function connectTo(node, neighbors, bridges, puzzle, append = false) {
  let connections = 0;
  for (const neighbor of neighbors) {
    if (append) {
      neighbor.bridges += bridges;
      connections += bridges;
    } else {
      connections += bridges - neighbor.bridges;
      neighbor.bridges = bridges;
    }
    const reverseConnection = getNeighbors(neighbor.node).find(
      (n) => n.node.id === node.id,
    );
    reverseConnection.bridges = neighbor.bridges;
    fillPuzzleWithBridge(
      puzzle,
      node.position[0],
      node.position[1],
      neighbor.position[0],
      neighbor.position[1],
      neighbor.bridges,
    );
  }
  updateState(node);
  cleanNeighbors(node, puzzle);
  return connections;
}

// src/search.ts
var MAX_ATTEMPTS = 2e4;
function createBoard(puzzle) {
  const islands = [];
  const islandAt = /* @__PURE__ */ new Map();
  puzzle.forEach((row, x) => {
    row.forEach((item, y) => {
      if (isIsland(item)) {
        islandAt.set(`${x},${y}`, islands.length);
        islands.push({ position: [x, y], value: +item, edges: [] });
      }
    });
  });
  const edges = [];
  const edgesAt = /* @__PURE__ */ new Map();
  islands.forEach((island, from) => {
    for (const [dx, dy] of [
      [0, 1],
      [1, 0],
    ]) {
      const cells = [];
      let x = island.position[0] + dx;
      let y = island.position[1] + dy;
      while (puzzle[x]?.[y] !== void 0 && !isIsland(puzzle[x][y])) {
        cells.push([x, y]);
        x += dx;
        y += dy;
      }
      const to = islandAt.get(`${x},${y}`);
      if (to === void 0) {
        continue;
      }
      const index = edges.length;
      const edge = { from, to, cells, crossing: [] };
      for (const cell of cells) {
        const key = `${cell[0]},${cell[1]}`;
        const others2 = edgesAt.get(key) ?? [];
        for (const other of others2) {
          edge.crossing.push(other);
          edges[other].crossing.push(index);
        }
        edgesAt.set(key, [...others2, index]);
      }
      edges.push(edge);
      island.edges.push(index);
      islands[to].edges.push(index);
    }
  });
  return { islands, edges };
}
function findSolutions(board, limit) {
  const { islands, edges } = board;
  const solutions = [];
  const total = islands.reduce((sum, island) => sum + island.value, 0);
  if (islands.length === 0 || total % 2 !== 0) {
    return solutions;
  }
  const failures = new Array(islands.length).fill(0);
  let attempts = 0;
  const search = (min, max) => {
    attempts++;
    if (!narrow(board, min, max) || !hasEvenRegions(board, min, max)) {
      return false;
    }
    const edge = chooseEdge(board, min, max, failures);
    if (edge === -1) {
      solutions.push(min);
      return true;
    }
    for (let bridges = max[edge]; bridges >= min[edge]; bridges--) {
      if (solutions.length >= limit || attempts >= MAX_ATTEMPTS) {
        break;
      }
      const newMin = min.slice();
      const newMax = max.slice();
      newMin[edge] = bridges;
      newMax[edge] = bridges;
      if (!search(newMin, newMax)) {
        failures[edges[edge].from]++;
        failures[edges[edge].to]++;
      }
    }
    return true;
  };
  search(new Array(edges.length).fill(0), new Array(edges.length).fill(2));
  return solutions;
}
function narrow(board, min, max) {
  let groups;
  do {
    if (!narrowByValues(board, min, max)) {
      return false;
    }
    groups = narrowByGroups(board, min, max);
  } while (groups === "narrowed");
  return groups === "connected";
}
function narrowByValues({ islands, edges }, min, max) {
  let changed = true;
  while (changed) {
    changed = false;
    for (const island of islands) {
      let sumMin = 0;
      let sumMax = 0;
      for (const e of island.edges) {
        sumMin += min[e];
        sumMax += max[e];
      }
      if (sumMin > island.value || sumMax < island.value) {
        return false;
      }
      for (const e of island.edges) {
        const lowest = island.value - (sumMax - max[e]);
        const highest = island.value - (sumMin - min[e]);
        if (lowest > min[e]) {
          sumMin += lowest - min[e];
          min[e] = lowest;
          changed = true;
        }
        if (highest < max[e]) {
          sumMax -= max[e] - highest;
          max[e] = highest;
          changed = true;
        }
        if (min[e] > max[e]) {
          return false;
        }
      }
    }
    for (let e = 0; e < edges.length; e++) {
      if (min[e] === 0) {
        continue;
      }
      for (const other of edges[e].crossing) {
        if (min[other] > 0) {
          return false;
        }
        if (max[other] > 0) {
          max[other] = 0;
          changed = true;
        }
      }
    }
  }
  return true;
}
function narrowByGroups(board, min, max) {
  const { islands } = board;
  if (getGroup(board, 0, (e) => max[e] > 0).length !== islands.length) {
    return "contradiction";
  }
  const visited = /* @__PURE__ */ new Set();
  for (let i = 0; i < islands.length; i++) {
    if (visited.has(i)) {
      continue;
    }
    const group = getGroup(board, i, (e) => min[e] > 0);
    if (group.length === islands.length) {
      return "connected";
    }
    const members = new Set(group);
    const exits = [];
    for (const n of group) {
      visited.add(n);
      for (const e of islands[n].edges) {
        if (max[e] > 0 && !members.has(getOtherEnd(board, e, n))) {
          exits.push(e);
        }
      }
    }
    if (exits.length === 0) {
      return "contradiction";
    }
    if (exits.length === 1) {
      min[exits[0]] = 1;
      return "narrowed";
    }
  }
  return "connected";
}
function hasEvenRegions(board, min, max) {
  const visited = /* @__PURE__ */ new Set();
  for (let i = 0; i < board.islands.length; i++) {
    if (visited.has(i)) {
      continue;
    }
    let missing = 0;
    for (const n of getGroup(board, i, (e) => min[e] < max[e])) {
      visited.add(n);
      missing += board.islands[n].value;
      for (const e of board.islands[n].edges) {
        missing -= min[e];
      }
    }
    if (missing % 2 !== 0) {
      return false;
    }
  }
  return true;
}
function getOtherEnd({ edges }, edge, island) {
  return edges[edge].from === island ? edges[edge].to : edges[edge].from;
}
function getGroup(board, start, isUsable) {
  const group = [start];
  const visited = new Set(group);
  for (const n of group) {
    for (const e of board.islands[n].edges) {
      const other = getOtherEnd(board, e, n);
      if (isUsable(e) && !visited.has(other)) {
        visited.add(other);
        group.push(other);
      }
    }
  }
  return group;
}
function chooseEdge(board, min, max, failures) {
  let best = -1;
  let bestScore = 0;
  board.islands.forEach((island, i) => {
    const open = island.edges.filter((e) => min[e] < max[e]);
    const score = (failures[i] + 1) / open.length;
    if (open.length > 0 && score > bestScore) {
      bestScore = score;
      best = open.reduce((a, b) =>
        failures[getOtherEnd(board, b, i)] > failures[getOtherEnd(board, a, i)]
          ? b
          : a,
      );
    }
  });
  return best;
}
function drawEdge(board, edge, bridges, puzzle) {
  const [x1, y1] = board.islands[board.edges[edge].from].position;
  const [x2, y2] = board.islands[board.edges[edge].to].position;
  fillPuzzleWithBridge(puzzle, x1, y1, x2, y2, bridges);
}

// src/solveIterative.ts
var MAX_SOLUTIONS = 1e3;
function solveIterative(puzzle, depth, checkForMultipleSolutions) {
  const steps = [];
  const board = createBoard(puzzle);
  if (depth < 0 || board.islands.length === 0) {
    return { solved: false, steps };
  }
  const current = clone(puzzle);
  const state = applyRules(current, steps);
  if (state === "solved" && (depth < 1 || !checkForMultipleSolutions)) {
    return { solved: true, solution: current, steps };
  }
  const solutions =
    depth < 1
      ? []
      : findSolutions(board, checkForMultipleSolutions ? MAX_SOLUTIONS : 1);
  if (solutions.length === 0) {
    return state === "disconnected"
      ? { solved: false, solution: current, steps }
      : { solved: false, steps };
  }
  if (solutions.length > 1) {
    return {
      solved: true,
      multipleSolutions: new Set(
        solutions.map((x) => JSON.stringify(drawSolution(puzzle, board, x))),
      ),
      steps,
    };
  }
  const solution = drawSolution(puzzle, board, solutions[0]);
  completeSteps(current, steps, board, solutions[0], solution);
  return { solved: true, solution, steps };
}
function applyRules(puzzle, steps) {
  let previous = "";
  let next = JSON.stringify(puzzle);
  while (previous !== next) {
    previous = next;
    const { graph, newBridges } = solverStep(puzzle);
    if (newBridges === 0) {
      return "stuck";
    }
    next = JSON.stringify(puzzle);
    steps.push(JSON.parse(next));
    if (getNotCompletedNodes(graph).length === 0) {
      return isPuzzleCompleted(graph) ? "solved" : "disconnected";
    }
  }
  return "stuck";
}
function solverStep(puzzle) {
  const graph = createGraph(puzzle);
  let newBridges = 0;
  for (const node of getNotCompletedNodes(graph)) {
    if (!node.completed) {
      const transformed = transformNode(node);
      newBridges += solveFor(
        transformed.value,
        puzzle,
        node,
        transformed.neighbors,
      );
      cleanGraph(graph, puzzle);
    }
  }
  return { graph, newBridges };
}
function completeSteps(puzzle, steps, board, bridges, solution) {
  while (JSON.stringify(puzzle) !== JSON.stringify(solution)) {
    const edge = board.edges.findIndex(({ cells }, i) => {
      if (cells.length === 0 || bridges[i] === 0) {
        return false;
      }
      const [x2, y2] = cells[0];
      return detectBridges(puzzle[x2][y2]) < bridges[i];
    });
    if (edge === -1 || !isPartOf(puzzle, solution)) {
      steps.push(clone(solution));
      return;
    }
    const [x, y] = board.edges[edge].cells[0];
    drawEdge(board, edge, detectBridges(puzzle[x][y]) + 1, puzzle);
    const stepsBefore = steps.length;
    applyRules(puzzle, steps);
    if (steps.length === stepsBefore) {
      steps.push(clone(puzzle));
    }
  }
}
function isPartOf(puzzle, solution) {
  return puzzle.every((row, x) =>
    row.every((item, y) => {
      const expected = solution[x][y];
      return (
        detectBridges(item) === 0 ||
        item === expected ||
        (item === "-" && expected === "=") ||
        (item === "|" && expected === "$")
      );
    }),
  );
}
function drawSolution(puzzle, board, bridges) {
  const solution = clone(puzzle);
  bridges.forEach((count, edge) => drawEdge(board, edge, count, solution));
  return solution;
}
function clone(puzzle) {
  return puzzle.map((row) => [...row]);
}

// src/index.ts
function solver(bridgesPuzzle, depth = 2, checkForMultipleSolutions = false) {
  const puzzle = bridgesPuzzle.map((row) => {
    return row.map((item) => item.toString());
  });
  const result = solveIterative(puzzle, depth, checkForMultipleSolutions);
  return result;
}
// Annotate the CommonJS export names for ESM import in node:
0 &&
  (module.exports = {
    solver,
  });
