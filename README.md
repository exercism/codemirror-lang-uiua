# Uiua language support for CodeMirror

This repo contains the grammar for the [Uiua language](https://uiua-lang.io/).

## Completion

`uiua()` gives completion for:

- Uiua's primitives, by name. Picking one inserts its glyph, as Uiua's formatter does. For example, `reverse` inserts `⇌`.
- The bindings, modules and data fields defined earlier in the file, and a module's members after `Module~`.
- Snippets for bindings, modules, data definitions, test scopes and common function packs such as `⨬(…|…)`.

The list of primitives in `src/primitives.ts` comes from Uiua's [`parser/src/defs.rs`](https://github.com/uiua-lang/uiua/blob/main/parser/src/defs.rs).
It leaves out deprecated and experimental primitives.

## Tests

Run the tests with `bun test`.
