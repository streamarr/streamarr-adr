# Streamarr ADRs: agent guide

This repository holds Streamarr's architecture decisions (`adr/`) and the shared glossary (`CONTEXT.md`).

## An ADR records one decision

- At most 1,000 words, typically about 750. A reader understands it in five minutes.
- Usually one or two Excalidraw diagrams, never more than two. Commit the `.excalidraw` source and the rendered `.png` in `adr/diagrams/`, under the same base name.
- Sections follow `adr/template.adoc`: Context, Decision, Consequences, and optionally Rejected Alternatives (one line each) and References.
- When a decision needs more than 1,000 words, it is several decisions. Write several ADRs.

## What stays out of an ADR

- Implementation detail: flags, constants, buffer sizes, condition lists, file and class names. Code, tests and the implementing pull request hold these.
- Rules that only make an existing decision hold. They belong in code and tests.
- Measurements and evidence. Link a research note from References. Never add an Evidence section.
- Amendment notes. Never stack `NOTE:` blocks in Status.

## Changing an ADR

- An implementation pull request edits an ADR only when it changes the decision.
- Edit an accepted ADR in place, so the ADR reads as one current document. Search `adr/` for sentences the change makes false.
- When a decision is reversed, write a new ADR and mark the old one `Superseded by`.
- Before merging, check your ADR number against `main`.

## Writing

- Active voice, short sentences, one point per sentence. Repeat the noun instead of "it" or "this".
- Use `CONTEXT.md` terms. A new term is part of the same pull request.
- Never name competitor products, private machines, or personal paths.

## Checks

- Run `npm ci` once, then `node --test` and `node scripts/lint-adrs.mjs`. CI runs both on every pull request.
- The lint checks each ADR's words, sections, Status, diagrams, number, catalog entry, links, rendering and forbidden constructs. It also checks links from README.md and CONTEXT.md into `adr/`. `--help` lists the rules.
- The lint catches honest mistakes by agents acting in good faith. A human reviews every pull request. Deliberate disguise, such as HTML entities, raw HTML, attribute tricks or moving text to dodge the count, is out of scope. Rare constructs that are hard to check fail outright.
- `scripts/adr-lint-skip.txt` lists ADRs not yet rewritten to these rules. The lint skips the per-ADR rules for a listed ADR. Rewriting an ADR removes it from the list. The lint fails when a listed ADR passes every rule. Never add an ADR to the list to make a pull request pass.
