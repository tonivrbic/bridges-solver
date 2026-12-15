import { deepStrictEqual, ok, strictEqual } from "node:assert";
import { test } from "node:test";
import { solver } from "../src";
import { assertSteps, assertValid, count, parse, transpose } from "./checks";
import { puzzles } from "./puzzles";

test("solutions and steps are valid", () => {
  for (const puzzle of puzzles) {
    const result = solver(puzzle);
    ok(result.solved);
    assertValid(puzzle, result.solution);
    assertSteps(result);
  }
});

test("puzzles can be wider than they are tall", () => {
  deepStrictEqual(solver([[1, 0, 1]]).solution, [["1", "-", "1"]]);
  for (const puzzle of puzzles) {
    const wide = transpose(puzzle);
    const result = solver(wide);
    ok(result.solved);
    assertValid(wide, result.solution);
    strictEqual(
      solver(wide, 2, true).multipleSolutions?.size,
      solver(puzzle, 2, true).multipleSolutions?.size,
    );
  }
});

test("an island with only 2 bridges left is not treated like a 2", () => {
  const puzzle = parse(
    "2000000",
    "0000000",
    "0000020",
    "0000000",
    "6040200",
    "0000000",
    "4040040",
  );
  const result = solver(puzzle, 2, true);
  ok(result.solved);
  strictEqual(result.multipleSolutions, undefined);
  assertValid(puzzle, result.solution);
});

test("all solutions are found", () => {
  const two = parse(
    "0300400",
    "0000000",
    "0300501",
    "0000000",
    "0000000",
    "0000000",
    "0200200",
  );
  const thirteen = parse(
    "3030010",
    "0000000",
    "0000000",
    "3050040",
    "0000000",
    "0000000",
    "2040030",
  );
  for (const [puzzle, expected] of [
    [two, 2],
    [thirteen, 13],
  ] as [number[][], number][]) {
    const { solved, solution, multipleSolutions } = solver(puzzle, 2, true);
    ok(solved);
    strictEqual(solution, undefined);
    strictEqual(multipleSolutions.size, expected);
    for (const item of multipleSolutions) {
      assertValid(puzzle, JSON.parse(item));
    }
  }
});

test("only the rules are used with depth 0", () => {
  strictEqual(solver(puzzles[0], 0).solved, true);
  strictEqual(solver(puzzles[35], 0).solved, false);
  strictEqual(solver(puzzles[35], 1).solved, true);
});

test("puzzles without a solution", () => {
  deepStrictEqual(solver([]), { solved: false, steps: [] });
  deepStrictEqual(solver([[0, 0]]), { solved: false, steps: [] });
  strictEqual(solver([[3, 0, 3]]).solved, false);
  strictEqual(solver(parse("101", "000", "101")).solved, false);
});

test("the puzzle is not changed", () => {
  const copy = JSON.stringify(puzzles[35]);
  solver(puzzles[35]);
  strictEqual(JSON.stringify(puzzles[35]), copy);
});

test("values over 8 can not be solved and are not drawn over", () => {
  strictEqual(solver([[9, 0, 1]]).solved, false);
  strictEqual(solver([[1, 0, 9, 0, 1]]).solved, false);
  strictEqual(solver([[1, 0, 10, 0, 1]]).solved, false);
});

test("a negative depth does nothing", () => {
  deepStrictEqual(solver([[1, 0, 1]], -1), { solved: false, steps: [] });
});

test("at most 1000 solutions are returned", () => {
  const puzzle = parse(
    "203030302",
    "000000000",
    "304040403",
    "000000000",
    "304040403",
    "000000000",
    "304040403",
    "000000000",
    "203030302",
  );
  const { solved, multipleSolutions } = solver(puzzle, 2, true);
  ok(solved);
  strictEqual(multipleSolutions.size, 1000);
});

test("the steps of a puzzle with more solutions are part of all of them", () => {
  for (const puzzle of puzzles) {
    const { steps, multipleSolutions } = solver(puzzle, 2, true);
    for (const item of multipleSolutions ?? []) {
      const solution = count(JSON.parse(item)).flat();
      for (const step of steps) {
        ok(
          count(step)
            .flat()
            .every((x, i) => x <= solution[i]),
        );
      }
    }
  }
});
