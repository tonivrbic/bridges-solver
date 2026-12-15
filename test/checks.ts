import { deepStrictEqual, ok, strictEqual } from "node:assert";
import type { Puzzle, SolverResult } from "../src/models";

/** Creates a puzzle from rows of digits. */
export const parse = (...rows: string[]) =>
  rows.map((row) => [...row].map((item) => +item));

/** Number of bridges that each field represents. */
export const count = (puzzle: Puzzle) =>
  puzzle.map((row) =>
    row.map((x) =>
      x === "=" || x === "$" ? 2 : x === "-" || x === "|" ? 1 : 0,
    ),
  );

/** Checks the solution by the rules of the puzzle, without using the code of the solver. */
export function assertValid(puzzle: number[][], solution: Puzzle) {
  const islands: string[] = [];
  const connections = new Map<string, Set<string>>();

  puzzle.forEach((row, x) =>
    row.forEach((value, y) => {
      if (value === 0) {
        return;
      }
      const connected = new Set<string>();
      let bridges = 0;
      for (const [dx, dy, signs] of [
        [0, 1, "-="],
        [0, -1, "-="],
        [1, 0, "|$"],
        [-1, 0, "|$"],
      ] as [number, number, string][]) {
        const sign = solution[x + dx]?.[y + dy];
        if (sign === undefined || !signs.includes(sign)) {
          continue;
        }
        let i = x + dx;
        let j = y + dy;
        while (solution[i]?.[j] === sign) {
          i += dx;
          j += dy;
        }
        ok(puzzle[i]?.[j] > 0, "a bridge must end at an island");
        bridges += signs.indexOf(sign) + 1;
        connected.add(`${i},${j}`);
      }
      strictEqual(bridges, value, `bridges of the island at ${x},${y}`);
      islands.push(`${x},${y}`);
      connections.set(`${x},${y}`, connected);
    }),
  );

  const reached = new Set([islands[0]]);
  for (const island of reached) {
    for (const other of connections.get(island)) {
      reached.add(other);
    }
  }
  strictEqual(reached.size, islands.length, "all islands must be connected");
}

/** Checks that bridges are only added from step to step and that the last step is the solution. */
export function assertSteps({ steps, solution }: SolverResult) {
  deepStrictEqual(steps[steps.length - 1], solution);
  for (let i = 1; i < steps.length; i++) {
    const previous = count(steps[i - 1]).flat();
    const current = count(steps[i]).flat();
    ok(
      current.every((x, j) => x >= previous[j]),
      `step ${i + 1} removes bridges`,
    );
    ok(
      current.some((x, j) => x > previous[j]),
      `step ${i + 1} adds nothing`,
    );
  }
}

/** Swaps rows and columns. */
export const transpose = (puzzle: number[][]) =>
  puzzle[0].map((_, y) => puzzle.map((row) => row[y]));
