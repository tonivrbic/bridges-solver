import { deepStrictEqual, strictEqual } from "node:assert";
import { test } from "node:test";
import { createGraph } from "../src/graph";
import { solveFor } from "../src/islands";
import type { Puzzle } from "../src/models";
import { transformNode } from "../src/utils";

const rows = (...items: string[]): Puzzle => items.map((row) => [...row]);

/** Applies the rules to a single island and returns the puzzle. */
function apply(puzzle: Puzzle, x: number, y: number) {
  const node = createGraph(puzzle).find(
    ({ position }) => position[0] === x && position[1] === y,
  );
  const { value, neighbors } = transformNode(node);
  const added = solveFor(value, puzzle, node, neighbors);
  return { added, puzzle: puzzle.map((row) => row.join("")) };
}

const tests: [string, string[], [number, number], string[], number][] = [
  ["1 with one neighbor", ["102"], [0, 0], ["1-2"], 1],
  [
    "1 does not connect to another 1",
    ["102", "000", "100"],
    [0, 0],
    ["1-2", "000", "100"],
    1,
  ],
  [
    "1 with two possible neighbors",
    ["102", "000", "200"],
    [0, 0],
    ["102", "000", "200"],
    0,
  ],
  ["2 with one neighbor", ["203"], [0, 0], ["2=3"], 2],
  [
    "2 between two islands with 2",
    ["202", "000", "200"],
    [0, 0],
    ["2-2", "|00", "200"],
    2,
  ],
  [
    "2 between two islands with 1",
    ["201", "000", "100"],
    [0, 0],
    ["2-1", "|00", "100"],
    2,
  ],
  [
    "2 between 1 and a larger island",
    ["201", "000", "300"],
    [0, 0],
    ["201", "|00", "300"],
    1,
  ],
  [
    "2 between 2 and a larger island",
    ["202", "000", "300"],
    [0, 0],
    ["202", "|00", "300"],
    1,
  ],
  [
    "4 with 2 bridges left can connect twice to a 2",
    ["2=402", "00000", "00300"],
    [0, 2],
    ["2=402", "00000", "00300"],
    0,
  ],
  [
    "3 with two neighbors",
    ["303", "000", "300"],
    [0, 0],
    ["3-3", "|00", "300"],
    2,
  ],
  [
    "4 with two neighbors",
    ["403", "000", "300"],
    [0, 0],
    ["4=3", "$00", "300"],
    4,
  ],
  [
    "5 with three neighbors",
    ["30503", "00000", "00300"],
    [0, 2],
    ["3-5-3", "00|00", "00300"],
    3,
  ],
  [
    "6 with three neighbors",
    ["30603", "00000", "00300"],
    [0, 2],
    ["3=6=3", "00$00", "00300"],
    6,
  ],
  [
    "8",
    ["00300", "00000", "30803", "00000", "00300"],
    [2, 2],
    ["00300", "00$00", "3=8=3", "00$00", "00300"],
    8,
  ],
  [
    "4 with three neighbors where one is 1",
    ["10403", "00000", "00300"],
    [0, 2],
    ["104-3", "00|00", "00300"],
    2,
  ],
  [
    "6 with four neighbors where one is 1",
    ["00100", "00000", "30603", "00000", "00300"],
    [2, 2],
    ["00100", "00000", "3-6-3", "00|00", "00300"],
    3,
  ],
  [
    "3 with three neighbors that are 1",
    ["10301", "00000", "00100"],
    [0, 2],
    ["1-3-1", "00|00", "00100"],
    3,
  ],
  [
    "3 with three neighbors where only one is larger than 1",
    ["10301", "00000", "00400"],
    [0, 2],
    ["10301", "00|00", "00400"],
    1,
  ],
  [
    "3 does not connect to four neighbors that are missing one bridge",
    ["00100", "00000", "10301", "00000", "00100"],
    [2, 2],
    ["00100", "00000", "10301", "00000", "00100"],
    0,
  ],
  [
    "3 with three larger neighbors",
    ["30303", "00000", "00300"],
    [0, 2],
    ["30303", "00000", "00300"],
    0,
  ],
];

for (const [name, puzzle, [x, y], expected, bridges] of tests) {
  test(name, () => {
    const result = apply(rows(...puzzle), x, y);
    deepStrictEqual(result.puzzle, expected);
    strictEqual(result.added, bridges);
  });
}
