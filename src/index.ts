import type { SolverResult } from "./models";
import { solveIterative } from "./solveIterative";

/**
 * Solves the bridges puzzle.
 * @param bridgesPuzzle A 2D matrix representing the puzzle where zeros represent empty spaces.
 * @param depth With 0 the puzzle is solved only with rules, without any guessing. With 1 or more
 * all possibilities are searched if the rules are not enough. Default value is 2.
 * @param checkForMultipleSolutions Whether to check for multiple solutions. Default value is false.
 * At most 1000 solutions are returned.
 */
export function solver(
  bridgesPuzzle: number[][],
  depth = 2,
  checkForMultipleSolutions = false,
) {
  // convert the puzzle with numbers to strings
  const puzzle = bridgesPuzzle.map((row) => {
    return row.map((item) => item.toString());
  });

  const result = solveIterative(puzzle, depth, checkForMultipleSolutions);

  return result as SolverResult;
}
