# Agent handoffs
Codex CLI 0.174.0-alpha.17 exposes the goals and multi-agent features. Bundled model catalog confirmed both GPT-6.2-Astra and GPT-6.2-Sol. Verified the current project configuration fields against the published Codex JSON schema and the [subagent file reference](https://developers.openai.com/codex/subagents/). Project config caps parallel child agents at three. Six reusable roles are specified under .codex/agents. These are instructions available for future bounded tasks.

Verified live desktop thread metadata, limited to this chat and its own children, showed the following assignments. No user chat text or unrelated session records were read.

| Actual workstream | Model and effort | Handoff |
|---|---|---|
| Lead architect | gpt-6.2-astra, high | Protection, shell, offline packaging, local voices, integration, family data, release review |
| /root/curriculum | gpt-6.2-sol, high | Fifteen lessons, source register, importer, skill graph and educational audit |
| /root/art | gpt-6.2-sol, high | Three local environments, three character rigs, didactic artwork, world bible and story effects |
| /root/engine | gpt-6.2-sol, high | Pure evidence engine, manipulation renderer, tests and browser journey |

The three agents exchanged actual API and artwork contracts through the collaboration tools. An interruption from the execution service affected all three. Each resumed in its original assignment and retained its saved files. The implementation used disjoint module ownership inside the isolated rebuild worktree. The lead retained integration and cross-workstream review.
