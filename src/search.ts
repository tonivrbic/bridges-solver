import type { Puzzle } from "./models";
import { fillPuzzleWithBridge, isIsland } from "./utils";

/**
 * Limits the work of a single search. Puzzles need far less than this, except for some huge and
 * densely packed ones that would otherwise run practically forever.
 */
const MAX_ATTEMPTS = 20000;

/** A possible connection between two islands that can see each other. */
interface Edge {
  from: number;
  to: number;
  /** Positions of the cells between the two islands. */
  cells: number[][];
  /** Indexes of the edges that can not be used together with this one. */
  crossing: number[];
}

interface Island {
  position: number[];
  value: number;
  /** Indexes of the edges that start or end at this island. */
  edges: number[];
}

/** The islands of a puzzle and every possible connection between them. */
export interface Board {
  islands: Island[];
  edges: Edge[];
}

/** Number of bridges for every edge of the board. */
export type Bridges = number[];

/** Finds all islands and all possible connections between them. */
export function createBoard(puzzle: Puzzle): Board {
  const islands: Island[] = [];
  const islandAt = new Map<string, number>();
  puzzle.forEach((row, x) => {
    row.forEach((item, y) => {
      if (isIsland(item)) {
        islandAt.set(`${x},${y}`, islands.length);
        islands.push({ position: [x, y], value: +item, edges: [] });
      }
    });
  });

  const edges: Edge[] = [];
  const edgesAt = new Map<string, number[]>();
  islands.forEach((island, from) => {
    for (const [dx, dy] of [
      [0, 1],
      [1, 0],
    ]) {
      const cells: number[][] = [];
      let x = island.position[0] + dx;
      let y = island.position[1] + dy;
      while (puzzle[x]?.[y] !== undefined && !isIsland(puzzle[x][y])) {
        cells.push([x, y]);
        x += dx;
        y += dy;
      }
      const to = islandAt.get(`${x},${y}`);
      if (to === undefined) {
        continue;
      }

      const index = edges.length;
      const edge: Edge = { from, to, cells, crossing: [] };
      for (const cell of cells) {
        const key = `${cell[0]},${cell[1]}`;
        const others = edgesAt.get(key) ?? [];
        for (const other of others) {
          edge.crossing.push(other);
          edges[other].crossing.push(index);
        }
        edgesAt.set(key, [...others, index]);
      }
      edges.push(edge);
      island.edges.push(index);
      islands[to].edges.push(index);
    }
  });

  return { islands, edges };
}

/**
 * Finds solutions of the puzzle, at most `limit` of them.
 *
 * For every edge it keeps the minimum and maximum number of bridges that are still possible.
 * Those ranges are narrowed as far as possible before an edge is guessed, and a guess is
 * abandoned as soon as it contradicts the puzzle. All possibilities are covered, so an empty
 * result means that the puzzle has no solution, unless the search gave up after MAX_ATTEMPTS.
 */
export function findSolutions(board: Board, limit: number): Bridges[] {
  const { islands, edges } = board;
  const solutions: Bridges[] = [];

  // every bridge is counted by two islands
  const total = islands.reduce((sum, island) => sum + island.value, 0);
  if (islands.length === 0 || total % 2 !== 0) {
    return solutions;
  }

  // how often a guess at an island failed
  const failures: number[] = new Array(islands.length).fill(0);
  let attempts = 0;

  /** Returns false if there is a contradiction right away. */
  const search = (min: Bridges, max: Bridges): boolean => {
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

/**
 * Narrows the possible number of bridges until nothing changes.
 * @returns False if there is a contradiction.
 */
function narrow(board: Board, min: Bridges, max: Bridges) {
  let groups: "connected" | "narrowed" | "contradiction";
  do {
    if (!narrowByValues(board, min, max)) {
      return false;
    }
    groups = narrowByGroups(board, min, max);
  } while (groups === "narrowed");
  return groups === "connected";
}

/**
 * Narrows with the values of the islands and the edges that cross each other.
 * @returns False if there is a contradiction.
 */
function narrowByValues({ islands, edges }: Board, min: Bridges, max: Bridges) {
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
        // what is left for this edge if the others take as much or as little as possible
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

/**
 * Narrows with the rule that all islands must end up in one group: a group of connected islands
 * needs a way out, and if there is only one then it must be used.
 */
function narrowByGroups(board: Board, min: Bridges, max: Bridges) {
  const { islands } = board;

  // all islands must be reachable over the bridges that are still possible
  if (getGroup(board, 0, (e) => max[e] > 0).length !== islands.length) {
    return "contradiction";
  }

  const visited = new Set<number>();
  for (let i = 0; i < islands.length; i++) {
    if (visited.has(i)) {
      continue;
    }
    const group = getGroup(board, i, (e) => min[e] > 0);
    if (group.length === islands.length) {
      return "connected";
    }

    const members = new Set(group);
    const exits: number[] = [];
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

/**
 * Every bridge has two ends, so the number of bridge ends that are missing in a region of
 * undecided edges must be even.
 */
function hasEvenRegions(board: Board, min: Bridges, max: Bridges) {
  const visited = new Set<number>();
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

/** Returns the island on the other side of the edge. */
function getOtherEnd({ edges }: Board, edge: number, island: number) {
  return edges[edge].from === island ? edges[edge].to : edges[edge].from;
}

/** Finds all islands that can be reached from the starting island over the usable edges. */
function getGroup(
  board: Board,
  start: number,
  isUsable: (edge: number) => boolean,
) {
  const group = [start];
  const visited = new Set(group);
  // the group grows while it is being iterated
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

/**
 * Chooses the undecided edge to guess next, or -1 if all are decided. Prefers islands with few
 * undecided edges and islands where guesses failed before, because otherwise the search would
 * keep changing distant islands that have nothing to do with the failure.
 */
function chooseEdge(
  board: Board,
  min: Bridges,
  max: Bridges,
  failures: number[],
) {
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

/** Draws the bridges of one edge to the puzzle. */
export function drawEdge(
  board: Board,
  edge: number,
  bridges: number,
  puzzle: Puzzle,
) {
  const [x1, y1] = board.islands[board.edges[edge].from].position;
  const [x2, y2] = board.islands[board.edges[edge].to].position;
  fillPuzzleWithBridge(puzzle, x1, y1, x2, y2, bridges);
}
