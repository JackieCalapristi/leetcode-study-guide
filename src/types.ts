/* Shapes for everything in src/data. */
import type { VizSpec } from './viz';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type TierNumber = 1 | 2 | 3;

export interface Tier {
  n: TierNumber;
  name: string;
  blurb: string;
}

export interface Pattern {
  id: string;
  name: string;
  tier: TierNumber;
  /** How often the pattern shows up in phone screens, 1–3 */
  freq: 1 | 2 | 3;
  /** The pattern in one line */
  one: string;
  signals: string[];
  how: string[];
  template: string;
  complexity: string;
  pitfalls: string[];
  viz: VizSpec;
}

export interface Problem {
  /** The LeetCode slug */
  id: string;
  name: string;
  /** A Pattern id */
  pattern: string;
  diff: Difficulty;
  prompt: string;
  ex: string;
  /** [nudge, key insight] */
  hints: [string, string];
  approach: string[];
  /** Python solution */
  code: string;
  time: string;
  space: string;
  traps: string[];
}

export interface FrameworkStep {
  min: string;
  name: string;
  body: string;
  /** Relative width on the pacing timeline */
  flex: number;
}

export interface Framework {
  steps: FrameworkStep[];
  talk: string[];
  edges: string[];
  /** [what they score, what that means] */
  grading: [string, string][];
}

export interface BigO {
  /** [complexity, typical source, OK when] */
  ladder: [string, string, string][];
  /** [structure, access, search, insert, delete] */
  ops: [string, string, string, string, string][];
}

/** [title, code] */
export type Snippet = [string, string];
/** [name, url, why] */
export type Resource = [string, string, string];
