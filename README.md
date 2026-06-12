# MEXT English Practice

A static practice site for the MEXT (Ministry of Education, Culture, Sports, Science and Technology) English examination. Built with Astro and deployed on GitHub Pages.

**Live site:** https://bysandries.github.io/mext-english/

---

## Features

- **Practice mode** — work through past exam questions section by section
- **Test mode** — timed full-exam simulation
- **Review mode** — go over answers with explanations after finishing
- **Dashboard** — score breakdown, error patterns, and a study roadmap
- **Mistake analysis** — per-question grammar rules for every wrong answer
- **Concepts page** — key grammar rules organized by category

## Exams included

| Year | Track |
|------|-------|
| 2014 | Research Students |
| 2015 | Research Students |
| 2016 | Research Students |
| 2017 | Research Students |
| 2018 | Research Students |
| 2019 | Research Students |
| 2019 | College of Technology Students |
| 2019 | Specialized Training College Students |

## Tech stack

- [Astro](https://astro.build/) — static site generator
- [Tailwind CSS](https://tailwindcss.com/) — styling
- TypeScript — exam parser and types
- GitHub Actions — CI/CD
- GitHub Pages — hosting

## Local development

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # production build → ./dist
npm run preview   # preview the production build
```

## Project structure

```
src/
  pages/
    index.astro              # Dashboard / results
    practice/[examId].astro  # Practice mode
    test/[examId].astro      # Test mode
    review/[examId].astro    # Review mode
    mistakes.astro           # Mistake analysis
    concepts.astro           # Grammar concepts
  lib/
    exams.ts                 # Exam registry
    parser/                  # Markdown exam parser
  components/
    QuestionBlock.astro
  types/
    index.ts
Examples/         # Raw exam files in Markdown
answer-keys/      # Answer key JSON files
.github/
  workflows/
    deploy.yml    # Automated GitHub Pages deploy
```

## Deployment

Every push to `master` automatically builds and deploys the site via GitHub Actions. No manual steps needed.

To add a new exam:
1. Add the exam Markdown file to `Examples/`
2. Add the answer key JSON to `answer-keys/`
3. Register the exam in `src/lib/exams.ts`
4. Push — the site redeploys automatically
