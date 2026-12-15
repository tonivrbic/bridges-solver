import { deepStrictEqual, strictEqual } from "node:assert";
import { test } from "node:test";
import { createGraph } from "../src/graph";
import type { Puzzle } from "../src/models";
import {
  detectBridges,
  fillPuzzleWithBridge,
  getBridges,
  getBridgesRemaining,
  getSubGraph,
  isIsland,
  isPuzzleCompleted,
  transformNode,
  traverseDown,
  traverseLeft,
  traverseRight,
  traverseUp,
} from "../src/utils";

const rows = (...items: string[]): Puzzle => items.map((row) => [...row]);

test("isIsland", () => {
  for (const field of ["1", "8", "9", "10"]) {
    strictEqual(isIsland(field), true, field);
  }
  for (const field of ["0", "-", "=", "|", "$", "", "-1"]) {
    strictEqual(isIsland(field), false, field);
  }
});

test("detectBridges", () => {
  deepStrictEqual([..."-|=$05"].map(detectBridges), [1, 1, 2, 2, 0, 0]);
});

test("neighbors are found in all directions", () => {
  const puzzle = rows("00100", "00000", "20304", "00000", "00500");
  deepStrictEqual(traverseUp(puzzle, 2, 2), {
    bridges: 0,
    position: [0, 2],
    value: "1",
  });
  deepStrictEqual(traverseLeft(puzzle, 2, 2), {
    bridges: 0,
    position: [2, 0],
    value: "2",
  });
  deepStrictEqual(traverseRight(puzzle, 2, 2), {
    bridges: 0,
    position: [2, 4],
    value: "4",
  });
  deepStrictEqual(traverseDown(puzzle, 2, 2), {
    bridges: 0,
    position: [4, 2],
    value: "5",
  });
});

test("neighbors are found up to the last column and row", () => {
  strictEqual((traverseRight(rows("10002"), 0, 0) as any).value, "2");
  strictEqual((traverseDown(rows("1", "0", "0", "2"), 0, 0) as any).value, "2");
  strictEqual(traverseRight(rows("1000"), 0, 0), 0);
  strictEqual(traverseDown(rows("1", "0"), 0, 0), 0);
});

test("the number of bridges to a neighbor is detected", () => {
  strictEqual((traverseRight(rows("2=2"), 0, 0) as any).bridges, 2);
  strictEqual((traverseUp(rows("1", "|", "1"), 2, 0) as any).bridges, 1);
});

test("a crossing bridge hides a neighbor", () => {
  const vertical = rows("010", "1|1", "010");
  strictEqual(traverseRight(vertical, 1, 0), 0);
  strictEqual(traverseLeft(vertical, 1, 2), 0);
  const horizontal = rows("010", "1-1", "010");
  strictEqual(traverseDown(horizontal, 0, 1), 0);
  strictEqual(traverseUp(horizontal, 2, 1), 0);
});

test("fillPuzzleWithBridge", () => {
  const puzzle = rows("3003", "0000", "3003");
  fillPuzzleWithBridge(puzzle, 0, 0, 0, 3, 1);
  // the direction does not matter
  fillPuzzleWithBridge(puzzle, 2, 0, 0, 0, 2);
  fillPuzzleWithBridge(puzzle, 2, 0, 2, 3, 0);
  deepStrictEqual(puzzle, rows("3--3", "$000", "3003"));

  // a single bridge can become double, but not the other way around
  fillPuzzleWithBridge(puzzle, 0, 0, 0, 3, 2);
  fillPuzzleWithBridge(puzzle, 0, 0, 2, 0, 1);
  deepStrictEqual(puzzle, rows("3==3", "$000", "3003"));
});

test("the values of a node are calculated from its bridges", () => {
  // the double bridge is done, the single one can still get another bridge
  const [node] = createGraph(rows("5=2", "|00", "300"));
  strictEqual(getBridges(node), 3);
  strictEqual(getBridgesRemaining(node), 2);
  const { value, neighbors } = transformNode(node);
  strictEqual(value, 3);
  deepStrictEqual(
    neighbors.map((x) => x.position),
    [[2, 0]],
  );
});

test("a puzzle is completed only if all islands are connected", () => {
  const apart = createGraph(rows("1-1", "000", "1-1"));
  strictEqual(getSubGraph(apart[0]).length, 2);
  strictEqual(isPuzzleCompleted(apart), false);
  strictEqual(isPuzzleCompleted(createGraph(rows("2-1", "|00", "100"))), true);
  strictEqual(isPuzzleCompleted(createGraph(rows("2-1", "000", "100"))), false);
});
