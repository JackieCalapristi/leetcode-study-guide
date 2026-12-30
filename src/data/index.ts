/* All the content in one place, so views can read LC.patterns, LC.problems and so on. */
import { patterns, tiers } from './patterns';
import { tier1Problems } from './problems-1';
import { tier2Problems } from './problems-2';
import { tier3Problems } from './problems-3';
import { bigO, framework, python, resources } from './reference';

export const LC = {
  tiers,
  patterns,
  problems: [...tier1Problems, ...tier2Problems, ...tier3Problems],
  framework,
  bigO,
  python,
  resources,
};
