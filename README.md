# LeetCode Study Guide

A coding interview study guide built around progressive disclosure. Each of 80 classic problems (Blind 75 style) hides its pattern and solution behind layers you reveal one at a time:

**Hint 1 → Pattern → Hint 2 → Approach → Solution**

When you finish a problem, rate it (solved cold / needed hints / read the solution / still lost). Your ratings feed:

- **Skill map**: skill per pattern (70% solving, 30% spotting in the quiz), and a priority score that weighs the gap by how often the pattern shows up in interviews and favors your current tier
- **Your next 5**: due reviews first, then the next unsolved problem in your weakest pattern
- **Review queue**: spaced repetition (tomorrow / 3 days / 1 week, and the gap doubles with each cold solve in a row)
- **Spot the pattern**: a 12-question recognition quiz
- **Mock screen**: a 35-minute timed problem from your weak patterns, with the title hidden and a cost for each hint

The cheat sheets cover the 45-minute screen framework, pattern signals, Big-O and a Python toolkit.

## Run it

Built with TypeScript and Vite. Install once, then start the dev server:

```bash
npm install
npm run dev
```

`npm run check` type-checks everything (the content included) and `npm run build` writes the site to `dist/`.

Progress is saved in your browser's localStorage. Pushing to `main` builds and deploys to GitHub Pages.

## Layout

- `src/viz.ts`: SVG drawing kit for arrays, lists, trees, graphs, grids, heaps, tries and more
- `src/types.ts`: the shapes of every pattern, problem and cheat sheet
- `src/data/patterns.ts`: 17 patterns in 3 tiers, each with signals, a template and pitfalls
- `src/data/problems-{1,2,3}.ts`: problems by tier, with paraphrased prompts, two hints, the approach, Python code and traps
- `src/data/reference.ts`: cheat sheet content
- `src/main.ts`: router, views, scoring and spaced repetition

All Python solutions are tested against sample cases. Prompts are short paraphrases; full statements live on LeetCode.
