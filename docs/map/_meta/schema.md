# Schema — System Map Node Types

Closed set of node types for `docs/map/`. Every card uses kebab-case filenames and YAML frontmatter.

## 1. `object` (under `objects/<cluster>/`)
Required frontmatter:
- `type: object`
- `cluster: domain | ui | infra`
- `universe: live | leftover | ghost`
- `status: stub | verified | stale`
- `entity: <relative path to owning file or table>`
- `verified_at: YYYY-MM-DD` (required when `status: verified`)

Required sections: One-sentence summary, `Why this shape`, `Shape` (with citations), `Connected to`, `If you change this` (`Hits` / `Does not hit`), `Surfaces`, `See`.

## 2. `process` (under `processes/`)
Required frontmatter:
- `type: process`
- `status: stub | verified | stale`
- `consumes: [relative links to object cards]`
- `produces: [relative links to object cards]`
- `verified_at: YYYY-MM-DD` (required when `status: verified`)

Required sections: One-sentence summary, `Input -> Movement -> Output`, `Why this shape`, `Steps` (with citations), `If you change this`, `Surfaces`, `See`.
