import { syntaxTree } from "@codemirror/language";
import { EditorState } from "@codemirror/state";
import { SyntaxNode } from "@lezer/common";
import {
  Completion,
  CompletionContext,
  CompletionSource,
  snippetCompletion,
} from "@codemirror/autocomplete";
import { constants, functions, modifiers, Primitive } from "./primitives";

// Uiua names are letters with optional subscripts, and macros end in `!`.
const namePattern = /[A-Za-zα-ωΑ-Ω][A-Za-zα-ωΑ-Ω₀-₉₋]*[!‼]*$/;
const nameValidFor = /^[A-Za-zα-ωΑ-Ω₀-₉₋!‼]*$/;

const dontComplete = [
  "String", "Char", "LineComment", "Signature", "Fields",
  "Integer", "Floating", "Fraction", "Label",
];

function isDefinition(node: SyntaxNode) {
  const parent = node.parent;
  if (!parent || node.name != "Identifier") return false;
  if (parent.name == "Import") return true;
  return (
    (parent.name == "Binding" || parent.name == "Module" || parent.name == "DataDefinition") &&
    parent.getChild("Identifier")?.from == node.from
  );
}

function primitiveOptions(list: Primitive[], type: string): Completion[] {
  return list.map(([name, glyph]) => ({
    label: name,
    apply: glyph ?? name,
    detail: glyph ?? undefined,
    type,
  }));
}

/// Uiua's primitives, by name. Picking one inserts its glyph, as Uiua's
/// formatter does.
export const primitiveCompletions: Completion[] = [
  ...primitiveOptions(functions, "function"),
  ...primitiveOptions(modifiers, "keyword"),
  ...primitiveOptions(constants, "constant"),
];

// Finds the word being typed. It returns null where nothing should be
// offered: in strings and comments, in a new name, and after `Module~`,
// which localCompletionSource handles.
function wordBefore(context: CompletionContext) {
  const inner = syntaxTree(context.state).resolveInner(context.pos, -1);
  if (dontComplete.includes(inner.name) || isDefinition(inner)) return null;
  const word = context.matchBefore(namePattern);
  const from = word ? word.from : context.pos;
  if (context.state.sliceDoc(from - 1, from) == "~") return null;
  if (!word && !context.explicit) return null;
  return { from, text: word ? word.text : "" };
}

/// Completes Uiua's primitives by name. Primitive names are lowercase,
/// so a word with a capital letter in it gets no primitives.
export const primitiveCompletionSource: CompletionSource = (context) => {
  const word = wordBefore(context);
  if (!word || /[^a-z₀-₉]/.test(word.text)) return null;
  return { from: word.from, options: primitiveCompletions, validFor: /^[a-z₀-₉]*$/ };
};

/// Snippets for Uiua's common constructs.
export const snippets: readonly Completion[] = [
  snippetCompletion("${Name} ← ${}", { label: "binding", detail: "Name ← …", type: "keyword" }),
  snippetCompletion("⨬(${}|${})", { label: "switch", detail: "⨬(…|…)", type: "keyword" }),
  snippetCompletion("⍢(${body}|${condition})", { label: "do", detail: "⍢(…|…) loop", type: "keyword" }),
  snippetCompletion("⍥(${})${times}", { label: "repeat", detail: "⍥(…) loop", type: "keyword" }),
  snippetCompletion("⍣(${}|${handler})", { label: "try", detail: "⍣(…|…)", type: "keyword" }),
  snippetCompletion("⊃(${}|${})", { label: "fork", detail: "⊃(…|…)", type: "keyword" }),
  snippetCompletion("┌─╴${Name}\n  ${}\n└─╴", { label: "module", detail: "┌─╴ … └─╴", type: "keyword" }),
  snippetCompletion("~${Name} {${Fields}}", { label: "data", detail: "~Name {…}", type: "keyword" }),
  snippetCompletion("---\n${}\n---", { label: "test", detail: "--- … ---", type: "keyword" }),
];

function name(state: EditorState, node: SyntaxNode | null) {
  return node ? state.sliceDoc(node.from, node.to) : null;
}

function isPrivate(state: EditorState, binding: SyntaxNode) {
  const id = binding.getChild("Identifier");
  return !!id && state.sliceDoc(id.to, binding.to).trimStart().startsWith("↚");
}

// The names a data definition makes: its fields and its constructor.
function dataNames(state: EditorState, data: SyntaxNode): Completion[] {
  const fields = data.getChild("Fields");
  const names = fields ? fields.getChildren("Identifier") : [];
  return [
    ...names.map((n) => ({ label: name(state, n)!, type: "property" })),
    { label: "New", type: "function" },
  ];
}

// The public names of a module, for completion after `Module~`.
function members(state: EditorState, node: SyntaxNode): Completion[] {
  if (node.name == "DataDefinition") return dataNames(state, node);
  const options: Completion[] = [];
  for (let child = node.firstChild; child; child = child.nextSibling) {
    if (child.name == "Binding" && !isPrivate(state, child)) {
      options.push({ label: name(state, child.getChild("Identifier"))!, type: "function" });
    } else if (child.name == "DataDefinition" && !child.getChild("Identifier")) {
      options.push(...dataNames(state, child));
    } else if (child.name == "Module" || child.name == "DataDefinition") {
      const n = name(state, child.getChild("Identifier"));
      if (n) options.push({ label: n, type: "namespace" });
    }
  }
  return options;
}

// Walks the statements of a program, module or test scope that start
// before `pos`, and passes each name they define to `def`. Uiua names
// must be defined before they are used, apart from a binding calling
// itself, so later names are left out.
function scopeNames(
  state: EditorState,
  scope: SyntaxNode,
  pos: number,
  def: (label: string, type: string, node: SyntaxNode) => void,
) {
  for (let child = scope.firstChild; child && child.from < pos; child = child.nextSibling) {
    const id = child.getChild("Identifier");
    const inside = pos <= child.to;
    switch (child.name) {
      case "Binding":
        if (id) def(name(state, id)!, "function", child);
        break;
      case "Module":
        if (inside) scopeNames(state, child, pos, def);
        else if (id) def(name(state, id)!, "namespace", child);
        break;
      case "TestScope":
        if (inside) scopeNames(state, child, pos, def);
        break;
      case "DataDefinition":
        if (id) def(name(state, id)!, "namespace", child);
        else for (const option of dataNames(state, child)) def(option.label, option.type!, child);
        break;
      case "Import":
        for (const n of child.getChildren("Identifier")) def(name(state, n)!, "function", child);
        break;
    }
  }
}

/// Completes the names defined in the file that are in scope at the
/// cursor, and the members of a module after `Module~`.
export const localCompletionSource: CompletionSource = (context) => {
  const { state, pos } = context;
  const tree = syntaxTree(state);
  const inner = tree.resolveInner(pos, -1);
  if (dontComplete.includes(inner.name) || isDefinition(inner)) return null;

  const scopes = new Map<string, SyntaxNode>();
  const options: Completion[] = [];
  const seen = new Set<string>();
  scopeNames(state, tree.topNode, pos, (label, type, node) => {
    if (type == "namespace") scopes.set(label, node);
    if (seen.has(label)) return;
    seen.add(label);
    options.push({ label, type });
  });

  const access = context.matchBefore(/([A-Za-zα-ωΑ-Ω][A-Za-zα-ωΑ-Ω₀-₉₋]*)~([A-Za-zα-ωΑ-Ω₀-₉₋]*)$/);
  if (access) {
    const module = scopes.get(access.text.slice(0, access.text.indexOf("~")));
    if (!module) return null;
    return {
      from: access.from + access.text.indexOf("~") + 1,
      options: members(state, module),
      validFor: nameValidFor,
    };
  }

  const word = context.matchBefore(namePattern);
  if (!word && !context.explicit) return null;
  return { from: word ? word.from : pos, options, validFor: nameValidFor };
};

/// Completes the snippets.
export const snippetCompletionSource: CompletionSource = (context) => {
  const word = wordBefore(context);
  return word && { from: word.from, options: snippets, validFor: nameValidFor };
};
