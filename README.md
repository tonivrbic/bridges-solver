# Hashi Puzzle solver

This package allows you to solve the popular japanese puzzle **Hashiwokakero** (also known as Bridges, and Hashi). An application that implements this package is available at https://hashi-puzzles.com and the solver is available [here](https://hashi-puzzles.com/solve).

## Links 

### Solver 
You can play with the solver on the Hashi Puzzles application at the following link:
- [Hashi Puzzles App](https://hashi-puzzles.com/solve)

###  Generator 
Also, I have a hashi **generator** library that is available on
- [Hashi Puzzles App](https://hashi-puzzles.com/generator)
- [Github](https://github.com/tonivrbic/bridges-generator)
- [npm](https://www.npmjs.com/package/bridges-generator) 

## Installation

Install the package with npm.

```
npm install bridges-solver
```

## Usage instructions

```javascript
import { solver } from "bridges-solver";

const puzzle = [
  [0, 2, 0, 5, 0, 0, 2],
  [0, 0, 0, 0, 0, 0, 0],
  [4, 0, 2, 0, 2, 0, 4],
  [0, 0, 0, 0, 0, 0, 0],
  [0, 1, 0, 5, 0, 2, 0],
  [0, 0, 0, 0, 0, 0, 0],
  [4, 0, 0, 0, 0, 0, 3]
];

const result = solver(puzzle);
```

Simply import the solver and pass a matrix representing the puzzle where zeros represent empty spaces in the puzzle.

### Result

The solver function returns a result object with the solved status, final solution and the intermediate puzzles (steps). The intermediate puzzles can be used to create an animation for the solving process or to help with debugging.

```typescript
interface SolverResult {
  solved: boolean;
  solution?: Puzzle;
  steps?: Puzzle[];
  multipleSolutions?: Set<string>;
}
```

Every step contains all bridges of the previous step. If the puzzle is solved and has a single `solution`, then it is also the last step.

### Options

```typescript
solver(puzzle, depth, checkForMultipleSolutions);
```

| Parameter                   | Default | Meaning |
| --------------------------- | ------- | ------- |
| `depth`                     | `2`     | With `0` the puzzle is solved only with rules, without any guessing. With `1` or more all possibilities are searched if the rules are not enough. |
| `checkForMultipleSolutions` | `false` | Look for other solutions too. |

If `checkForMultipleSolutions` is set and the puzzle has more than one solution, they are returned in `multipleSolutions` as JSON strings (at most 1000) and `solution` is not set. The steps then contain only the bridges that all solutions have in common.

The search gives up on extremely large and densely packed puzzles (for example 25x25 with an island on every second field) if it takes too long. Such a puzzle is returned as not solved, or with only the solutions that were found until then.

The solution of the above puzzle:

```javascript
[
  ["0", "2", "=", "5", "-", "-", "2"],
  ["0", "0", "0", "$", "0", "0", "|"],
  ["4", "=", "2", "$", "2", "=", "4"],
  ["$", "0", "0", "$", "0", "0", "|"],
  ["$", "1", "-", "5", "=", "2", "|"],
  ["$", "0", "0", "0", "0", "0", "|"],
  ["4", "=", "=", "=", "=", "=", "3"]
];
```

The solution contains special characters for the vertical and horizontal bridges:

| Character | Meaning                |
| --------- | ---------------------- |
| \|        | one vertical bridge    |
| \$        | two vertical bridges   |
| -         | one horizontal bridge  |
| =         | two horizontal bridges |

# Building

To build the package run the following script:

```
npm run build
```

# Releasing

1. Run `npm version <new version> --no-git-tag-version` and `npm run build`, and merge the changes to master.
2. Publish a GitHub release on master with the tag `v<new version>`. The workflow tests the package and stages it on npm.
3. Approve the version on npm with 2FA, in the "Staged Packages" tab or with `npm stage approve <stage-id>`.
