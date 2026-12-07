# Curriculum exchange

Taloza or another author can supply a UTF-8 JSON pack in `content/authoring/inbox`. This is a local file exchange. The starter was authored in the Codex curriculum workstream.

## Author a pack

Follow [the lesson and activity fields](../../docs/CONTENT_SCHEMA.md). A version 1 pack contains:

| Field | Contract |
| --- | --- |
| `format` | Exactly `"takka-content-v1"`. |
| `packId` | A lowercase hyphenated packet ID. |
| `attribution` | Object with non-empty `author` and `origin` strings. |
| `sources` | Array of new sources. Each has `id`, `title`, `url`, `consulted` as an ISO calendar date, and `scope`. Reference existing source IDs directly when applicable. |
| `lessons` | Array of complete lessons in prerequisite order. Every incoming skill has a fresh ID. |

Export the built-in reference format from `game/`:

```sh
npm run --silent validate -- --export
```

Use stdout as a template for new work. Keep local voice and art references within the supported manifest. Choose source IDs using the public [source register](sources.json) or add new entries to the pack, with a sentence that identifies the claim each page supports.

## Import and review

1. Place the new file in `inbox/` with a simple basename such as `next-chapter.json`.
2. From `game/`, run `npm run validate -- --import next-chapter.json`.
3. Open the report path printed by the command. Import copies the candidate and audit into `validated/` by SHA-256, or preserves the rejected input and its error list in `rejected/`. An identical input produces the same report path. The inbox retains the submitted file.
4. Review the packet’s proposed skill map, transfer tasks, source claims and answer keys. The report opens one pending education review per skill and adds qualified Islamic and pronunciation review where applicable.
5. A maintainer integrates reviewed scenes by source change and reruns the content, engine and media checks. Track decisions in [CHANGELOG.md](CHANGELOG.md).

The importer is deterministic and has no network dependency. It accepts up to 1 MB of JSON, rejects unknown fields and checks live source IDs, prerequisite order, correct token references, example roles, duplicate scenes, misleading identical choices and image-only English listening. Meaningful transfer, accessibility, educational accuracy and source quality still require review of the proposed and rendered scenes. Content packs, launch fixtures and rejected copies in the exchange folders are ignored by Git.
