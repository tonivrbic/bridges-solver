import { deepStrictEqual, ok, strictEqual } from "node:assert";
import { test } from "node:test";
import { type Board, createBoard, findSolutions } from "../src/search";

const board = (...rows: string[]) => createBoard(rows.map((row) => [...row]));

/**
 * Counts the solutions by trying out every possible number of bridges on every edge, which is
 * slow, but too simple to be wrong.
 */
function countByTryingAll({ islands, edges }: Board) {
  let solutions = 0;
  const bridges: number[] = [];

  const isSolution = () => {
    const sums = islands.map(({ edges }) =>
      edges.reduce((sum, e) => sum + bridges[e], 0),
    );
    if (sums.some((sum, i) => sum !== islands[i].value)) {
      return false;
    }
    if (
      edges.some((x, i) => bridges[i] && x.crossing.some((o) => bridges[o]))
    ) {
      return false;
    }
    const reached = new Set([0]);
    for (const island of reached) {
      for (const e of islands[island].edges) {
        if (bridges[e]) {
          reached.add(edges[e].from).add(edges[e].to);
        }
      }
    }
    return reached.size === islands.length;
  };

  const tryEdge = (edge: number) => {
    if (edge === edges.length) {
      solutions += isSolution() ? 1 : 0;
      return;
    }
    for (bridges[edge] = 0; bridges[edge] <= 2; bridges[edge]++) {
      tryEdge(edge + 1);
    }
  };
  tryEdge(0);
  return solutions;
}

test("the board has all edges between islands that see each other", () => {
  const { islands, edges } = board("1020", "0000", "3004");
  deepStrictEqual(
    islands.map((x) => [x.position, x.value]),
    [
      [[0, 0], 1],
      [[0, 2], 2],
      [[2, 0], 3],
      [[2, 3], 4],
    ],
  );
  deepStrictEqual(
    edges.map((x) => [x.from, x.to, x.cells]),
    [
      [0, 1, [[0, 1]]],
      [0, 2, [[1, 0]]],
      [
        2,
        3,
        [
          [2, 1],
          [2, 2],
        ],
      ],
    ],
  );
});

test("edges that cross each other know about it", () => {
  const { edges } = board("010", "101", "010");
  deepStrictEqual(
    edges.map((x) => x.crossing),
    [[1], [0]],
  );
});

test("puzzles without a solution", () => {
  deepStrictEqual(findSolutions(board("000"), 10), []);
  deepStrictEqual(findSolutions(board("102"), 10), []);
  deepStrictEqual(findSolutions(board("303"), 10), []);
  // all islands can be completed, but not connected
  deepStrictEqual(findSolutions(board("101", "000", "101"), 10), []);
  // the bridges would have to cross
  deepStrictEqual(findSolutions(board("010", "101", "010"), 10), []);
});

test("the search stops at the limit", () => {
  const puzzle = board("303", "000", "303");
  const all = findSolutions(puzzle, 10);
  strictEqual(all.length, countByTryingAll(puzzle));
  ok(all.length > 1);
  strictEqual(findSolutions(puzzle, 1).length, 1);
});

test("random puzzles have the same number of solutions as by trying all", () => {
  // a simple generator of pseudo random numbers, so that the test is repeatable
  let seed = 1;
  const random = (max: number) => {
    seed = (seed * 48271) % 2147483647;
    return seed % max;
  };

  let solvable = 0;
  for (let i = 0; i < 3000; i++) {
    const rows = [0, 1, 2, 3, 4].map((x) =>
      [0, 1, 2, 3, 4]
        .map((y) => (x % 2 || y % 2 || random(3) === 0 ? 0 : 1 + random(3)))
        .join(""),
    );
    const puzzle = board(...rows);
    if (puzzle.islands.length === 0 || puzzle.edges.length > 8) {
      continue;
    }
    const expected = countByTryingAll(puzzle);
    const solutions = findSolutions(puzzle, 10000);
    strictEqual(solutions.length, expected, rows.join("\n"));
    strictEqual(new Set(solutions.map(String)).size, expected);
    solvable += expected > 0 ? 1 : 0;
  }
  ok(solvable > 50, `only ${solvable} puzzles were solvable`);
});
