import { createGraph } from "./graph";
import { solveFor } from "./islands";
import type { Puzzle, SolverResult } from "./models";
import {
  type Board,
  type Bridges,
  createBoard,
  drawEdge,
  findSolutions,
} from "./search";
import {
  cleanGraph,
  detectBridges,
  getNotCompletedNodes,
  isPuzzleCompleted,
  transformNode,
} from "./utils";

/**
 * Loosely constrained puzzles can have millions of solutions, so stop collecting them at
 * some point.
 */
const MAX_SOLUTIONS = 1000;

/**
 * Solves the puzzle by applying the rules, which also produces the steps. If the rules are not
 * enough, the solution is found with a search and the steps are then completed towards it.
 */
export function solveIterative(
  puzzle: Puzzle,
  depth: number,
  checkForMultipleSolutions: boolean,
): SolverResult {
  const steps: Puzzle[] = [];
  const board = createBoard(puzzle);
  if (depth < 0 || board.islands.length === 0) {
    return { solved: false, steps };
  }

  const current = clone(puzzle);
  const state = applyRules(current, steps);

  // without depth only the rules are used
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

/**
 * Applies the rules until they can not add any new bridges. The puzzle is changed and a copy of
 * it is added to the steps after every iteration.
 */
function applyRules(puzzle: Puzzle, steps: Puzzle[]) {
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

/**
 * Iterates through all islands and adds new bridges. This function should be called
 * multiple times until the puzzle is solved.
 */
function solverStep(puzzle: Puzzle) {
  const graph = createGraph(puzzle);

  let newBridges = 0;
  for (const node of getNotCompletedNodes(graph)) {
    if (!node.completed) {
      // transform the island to an island of lower value if it has bridges
      const transformed = transformNode(node);

      newBridges += solveFor(
        transformed.value,
        puzzle,
        node,
        transformed.neighbors,
      );

      // removes neighbors from graph that are no longer neighbors
      cleanGraph(graph, puzzle);
    }
  }

  return { graph, newBridges };
}

/**
 * Continues the steps from the point where the rules got stuck: adds one bridge from the known
 * solution and lets the rules continue from there, until the solution is reached.
 */
function completeSteps(
  puzzle: Puzzle,
  steps: Puzzle[],
  board: Board,
  bridges: Bridges,
  solution: Puzzle,
) {
  while (JSON.stringify(puzzle) !== JSON.stringify(solution)) {
    const edge = board.edges.findIndex(({ cells }, i) => {
      if (cells.length === 0 || bridges[i] === 0) {
        return false;
      }
      const [x, y] = cells[0];
      return detectBridges(puzzle[x][y]) < bridges[i];
    });

    // finish right away if the rules went in a different direction than the solution, which
    // can only happen if the puzzle has islands without any space between them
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

/** Returns true if every bridge in the puzzle is also in the solution. */
function isPartOf(puzzle: Puzzle, solution: Puzzle) {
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

/** Returns a copy of the puzzle with the bridges drawn. */
function drawSolution(puzzle: Puzzle, board: Board, bridges: Bridges) {
  const solution = clone(puzzle);
  bridges.forEach((count, edge) => drawEdge(board, edge, count, solution));
  return solution;
}

/** Clones the puzzle. */
function clone(puzzle: Puzzle): Puzzle {
  return puzzle.map((row) => [...row]);
}
