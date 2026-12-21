# Plimvy repo

This repo holds two things:
- the Plimvy marketing site (Astro on Cloudflare Workers);
- the video ad pipeline skill in `.claude/skills/orange-lemons-ad-builder/`.

- For any video ad work, read `.claude/skills/orange-lemons-ad-builder/SETUP.md` (tools, Higgsfield MCP, workflow) and `SKILL.md` (creative rules) first.
- Site media lives in `public/media/<id>/`; portfolio data in `src/data/work.ts`; the hook switcher in `src/data/hooks.ts`.
- Build with `npm run build`.
- Never push or merge to `main` without the owner's explicit approval: `main` deploys the live site. Work on a feature branch and open a PR.
