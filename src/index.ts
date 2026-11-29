import { parser } from "./syntax.grammar";
import {
  LRLanguage,
  LanguageSupport,
  delimitedIndent,
  foldNodeProp,
  indentNodeProp,
} from "@codemirror/language";
import { styleTags, tags as t } from "@lezer/highlight";
import {
  localCompletionSource,
  primitiveCompletionSource,
  snippetCompletionSource,
} from "./complete";

export const uiuaLanguage = LRLanguage.define({
  name: "uiua",
  parser: parser.configure({
    props: [
      indentNodeProp.add({
        Inline: delimitedIndent({ closing: ")", align: false }),
        Array: delimitedIndent({ closing: "]", align: false }),
        Module: delimitedIndent({ closing: "└─╴", align: false }),
      }),
      foldNodeProp.add({
        // Brackets have no nodes of their own, so fold between the
        // node's first and last characters.
        "Inline Array Fields": (node, state) =>
          /[([{]/.test(state.sliceDoc(node.from, node.from + 1)) &&
          /[)\]}]/.test(state.sliceDoc(node.to - 1, node.to))
            ? { from: node.from + 1, to: node.to - 1 }
            : null,
        Module: (node) => {
          const name = node.getChild("Identifier");
          const end = node.lastChild;
          return name && end ? { from: name.to, to: end.from } : null;
        },
      }),
      styleTags({
        String: t.string,
        LineComment: t.lineComment,
        Char: t.character,
        "Integer SpecialNumber": t.number,
        "Floating Fraction": t.float,
        "( )": t.paren,
        "[ ]": t.squareBracket,
        "{ }": t.brace,
        Escape: t.escape,
        Identifier: t.variableName,
        "Binding/Identifier": t.function(t.definition(t.variableName)),
        "Module/Identifier DataDefinition/Identifier": t.definition(t.namespace),
        "Fields/Identifier": t.definition(t.propertyName),
        "ModuleAccess/Identifier": t.namespace,
        Signature: t.meta,
        Glyph: t.atom,
        Subscript: t.number,
        Placeholder: t.special(t.variableName),
        Label: t.labelName,
        "← ↚": t.definitionOperator,
        "┌─╴ └─╴ ---": t.moduleKeyword,
      }),
    ],
  }),
  languageData: {
    closeBrackets: { brackets: ["(", "[", "{", '"'] },
    commentTokens: { line: "#" },
  },
});

export {
  localCompletionSource,
  primitiveCompletionSource,
  snippetCompletionSource,
  primitiveCompletions,
  snippets,
} from "./complete";

export function uiua() {
  return new LanguageSupport(uiuaLanguage, [
    uiuaLanguage.data.of({ autocomplete: localCompletionSource }),
    uiuaLanguage.data.of({ autocomplete: primitiveCompletionSource }),
    uiuaLanguage.data.of({ autocomplete: snippetCompletionSource }),
  ]);
}
