import { buildParser } from "@lezer/generator";
import { EditorState } from "@codemirror/state";
import { LRLanguage, ensureSyntaxTree } from "@codemirror/language";
import { CompletionContext, CompletionResult, CompletionSource } from "@codemirror/autocomplete";
import { describe, expect, test } from "bun:test";
import * as fs from "fs";
import * as path from "path";
import {
  localCompletionSource,
  primitiveCompletionSource,
  snippetCompletionSource,
} from "../src/complete";

const language = LRLanguage.define({
  parser: buildParser(fs.readFileSync(path.join("src", "syntax.grammar"), "utf8")),
});

// `‸` marks the cursor.
function complete(source: CompletionSource, text: string, explicit = false) {
  const pos = text.indexOf("‸");
  const doc = text.slice(0, pos) + text.slice(pos + 1);
  let state = EditorState.create({ doc, extensions: [language] });
  // EditorState.create only parses for a short time, so finish the parse.
  ensureSyntaxTree(state, doc.length, 5000);
  state = state.update({}).state;
  return source(new CompletionContext(state, pos, explicit)) as CompletionResult | null;
}

function labels(source: CompletionSource, text: string, explicit = false) {
  const result = complete(source, text, explicit);
  return result ? result.options.map((o) => o.label).sort() : null;
}

describe("names defined in the file", () => {
  test("offers bindings defined before the cursor", () => {
    const text = "Square ← ×.\nSum ↚ /+\nF ← Sum Sq‸\nLater ← 1";
    expect(labels(localCompletionSource, text)).toEqual(["F", "Square", "Sum"]);
  });

  test("offers a module's bindings inside it, and its name after it", () => {
    const inside = "┌─╴Queen\n  Row ← ⊢\n  Col ← R‸\n└─╴";
    expect(labels(localCompletionSource, inside)).toEqual(["Col", "Row"]);
    const after = "┌─╴Queen\n  Row ← ⊢\n└─╴\nX ← Q‸";
    expect(labels(localCompletionSource, after)).toEqual(["Queen", "X"]);
  });

  test("offers a module's public members after `~`", () => {
    const text = "┌─╴Queen\n  Row ← ⊢\n  Helper ↚ ⊣\n└─╴\nX ← Queen~‸";
    const result = complete(localCompletionSource, text)!;
    expect(result.options.map((o) => o.label)).toEqual(["Row"]);
    expect(result.from).toBe(text.indexOf("‸"));
  });

  test("offers a data definition's fields and constructor", () => {
    expect(labels(localCompletionSource, "~Point {X Y}\nF ← Point~‸")).toEqual(["New", "X", "Y"]);
    const inModule = "┌─╴Character\n  ~ [Strength Wisdom]\n  F ← S‸\n└─╴";
    expect(labels(localCompletionSource, inModule)).toEqual(["F", "New", "Strength", "Wisdom"]);
  });

  test("keeps test scope bindings inside the scope", () => {
    expect(labels(localCompletionSource, "---\nA ← 1\nB ← A‸\n---")).toEqual(["A", "B"]);
    expect(labels(localCompletionSource, "---\nA ← 1\n---\nB ← ‸", true)).toEqual(["B"]);
  });

  test("offers nothing in strings, comments or a new binding's name", () => {
    expect(complete(localCompletionSource, 'A ← 1\nB ← "A‸"')).toBeNull();
    expect(complete(localCompletionSource, "A ← 1\n# A‸")).toBeNull();
    expect(complete(localCompletionSource, "A ← 1\nAb‸ ← 2")).toBeNull();
  });
});

describe("primitives", () => {
  test("offers primitives by name and inserts their glyphs", () => {
    const result = complete(primitiveCompletionSource, "F ← rev‸")!;
    const reverse = result.options.find((o) => o.label == "reverse")!;
    expect(reverse.apply).toBe("⇌");
    expect(reverse.detail).toBe("⇌");
    expect(result.from).toBe(4);
  });

  test("inserts the name of a primitive with no glyph", () => {
    const result = complete(primitiveCompletionSource, "F ← date‸")!;
    expect(result.options.find((o) => o.label == "datetime")!.apply).toBe("datetime");
  });

  test("leaves out deprecated primitives", () => {
    const names = labels(primitiveCompletionSource, "F ← ‸", true)!;
    expect(names).toContain("backward");
    expect(names).not.toContain("flip");
    expect(names).not.toContain("each");
  });

  test("offers no primitives for a capitalised name", () => {
    expect(complete(primitiveCompletionSource, "F ← Rev‸")).toBeNull();
  });

  test("offers no primitives in strings or comments", () => {
    expect(complete(primitiveCompletionSource, 'F ← "rev‸"')).toBeNull();
    expect(complete(primitiveCompletionSource, "# rev‸")).toBeNull();
  });

  test("offers no primitives after `Module~`", () => {
    expect(complete(primitiveCompletionSource, "~Point {X}\nF ← Point~‸", true)).toBeNull();
  });
});

describe("snippets", () => {
  test("offers snippets for modules and switch functions", () => {
    const names = labels(snippetCompletionSource, "mod‸")!;
    expect(names).toContain("module");
    expect(names).toContain("switch");
  });

  test("offers no snippets in a comment", () => {
    expect(complete(snippetCompletionSource, "# mod‸")).toBeNull();
  });
});
