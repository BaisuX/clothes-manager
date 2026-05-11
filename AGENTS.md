# clothes-manager AGENTS.md

## Project Overview

- **Tech**: React 19, TypeScript 6, Vite 8, react-router-dom v7
- **Storage**: Supabase PostgreSQL (production), via `src/services/supabase.ts`
- **Style**: Pure CSS + CSS Variables, mobile-first (max 430px), sage green `#5B8C5A` primary with gradient
- **Icons**: Unified SVG icon system via `src/components/Icon/` (NEVER use emoji for UI icons — cross-browser/PWA inconsistency)
- **State**: Custom React hooks (`src/hooks/`) + Supabase direct queries
- **Status**: V1.0-V1.5.0 complete (see README.md for roadmap)

## Conventions

- **Components**: `src/components/<Name>/index.tsx` + `index.css`, PascalCase dir/file names
- **Pages**: `src/pages/<Name>/index.tsx` + `index.css`, PascalCase dir/file names
- **Services**: `src/services/<name>Service.ts`, camelCase, functions not classes
- **Hooks**: `src/hooks/use<Name>.ts`, starts with `use` prefix
- **Types**: All in `src/types/index.ts`; use `type` not `interface` for unions, `interface` for objects
- **Utils**: `src/utils/`, pure functions, no side effects
- **Constants**: Centralized in `src/utils/constants.ts`
- **CSS**: Global vars in `src/styles/variables.css`, component styles co-located
- **Imports order**: React → third-party → project services/hooks → components → styles
- **No `any` type** unless absolutely necessary; prefer proper types or generics
- **No comments in code** unless explaining a non-obvious decision

## Development Workflow

1. **New feature / enhancement** → Load `brainstorming` skill first for design clarification, then `writing-plans` for implementation plan
2. **Bug fix** → Load `systematic-debugging` skill first
3. **UI/UX design** → Load `frontend-design` skill for distinctive, production-grade interfaces
4. **Testing** → No test framework configured yet; check with user before adding tests
5. **Before claiming completion** → Load `verification-before-completion` skill, run `npm run lint` and `npm run build`

## Available Skills

| Skill | Purpose |
|-------|---------|
| `brainstorming` | Design clarification before creative work |
| `frontend-design` | Distinctive UI with bold aesthetics, avoids generic AI look |
| `systematic-debugging` | Bug fixes and troubleshooting |
| `writing-plans` | Implementation plans from specs |
| `verification-before-completion` | Verify work before claiming done |
| `dispatching-parallel-agents` | Parallel independent tasks |
| `executing-plans` | Execute plans with review checkpoints |
| `subagent-driven-development` | Execute plans in current session |
| `requesting-code-review` | Code review before merging |
| `receiving-code-review` | Handle review feedback |
| `finishing-a-development-branch` | Branch integration decisions |
| `using-git-worktrees` | Isolated feature work |
| `test-driven-development` | TDD workflow |
| `find-skills` | Discover new skills |
| `writing-skills` | Create/edit skills |
| `web-artifacts-builder` | Complex HTML artifacts with React/Tailwind |
| `using-superpowers` | Skill discovery on conversation start |

## Available Commands

- `npm run dev` — Start dev server on http://localhost:3000
- `npm run build` — TypeScript check + Vite production build
- `npm run lint` — ESLint check
- `npm run preview` — Preview production build
