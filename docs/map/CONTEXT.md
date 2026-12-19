# System Map — How to Walk

One job: orient an agent to the exact 1–3 files and blast radius before editing `ProyectoICCVM`.

## Inputs
- Always start at: `AGENTS.md` (this folder)
- Before editing: `effects/CONTEXT.md`
- Then open ONLY the 1–3 object or process cards named by `effects/CONTEXT.md`.

Do NOT load: every card under `objects/` or `processes/` at once. Keep any single load under 8,000 tokens.

## Universes
- **live**: In force in `src/` or Supabase. Implement and cite against these.
- **leftover**: Present on disk but superseded or scheduled for removal. Touch only if removing it.
- **ghost**: Planned or named in old docs but not wired. Never implement against ghosts.

## Maintenance
1. When a contract, table, route, or flow changes, update only the affected card(s) with file:line citations and date.
2. Regenerate cluster indexes:
   - `python -I docs/map/_tools/index.py docs/map/objects/domain`
   - `python -I docs/map/_tools/index.py docs/map/objects/ui`
   - `python -I docs/map/_tools/index.py docs/map/objects/infra`
3. Validate links: `python -I docs/map/_tools/links.py docs/map`

## Check
`python -I docs/map/_tools/links.py docs/map` exits with code 0 and zero broken links.
