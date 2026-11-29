// The primitives of Uiua, with their names and glyphs, from
// https://github.com/uiua-lang/uiua/blob/main/parser/src/defs.rs.
// Deprecated and experimental primitives are left out.

export type Primitive = [name: string, glyph: string | null];

export const functions: Primitive[] = [
  ["identity", "∘"], ["pop", "◌"], ["not", "¬"], ["sign", "±"], ["negate", "¯"],
  ["reciprocal", "⨪"], ["absolute value", "⌵"], ["sqrt", "√"], ["exponential", "ₑ"],
  ["sine", "∿"], ["cos", null], ["tan", null], ["sinh", null], ["cosh", null],
  ["tanh", null], ["floor", "⌊"], ["ceiling", "⌈"], ["round", "⁅"], ["equals", "="],
  ["not equals", "≠"], ["less than", "<"], ["less or equal", "≤"], ["greater than", ">"],
  ["greater or equal", "≥"], ["add", "+"], ["subtract", "-"], ["multiply", "×"],
  ["divide", "÷"], ["modulo", "◿"], ["power", "ⁿ"], ["minimum", "↧"], ["maximum", "↥"],
  ["atangent", "∠"], ["complex", "ℂ"], ["random", "⚂"], ["gen", null], ["args", "?"],
  ["length", "⧻"], ["shape", "△"], ["range", "⇡"], ["first", "⊢"], ["last", "⊣"],
  ["reverse", "⇌"], ["deshape", "♭"], ["fix", "¤"], ["bits", "⋯"], ["transpose", "⍉"],
  ["sort", "⍆"], ["rise", "⍏"], ["fall", "⍖"], ["where", "⊚"], ["deduplicate", "◴"],
  ["classify", "⊛"], ["occurrences", "⧆"], ["box", "□"], ["parse", "⋕"], ["match", "≍"],
  ["couple", "⊟"], ["join", "⊂"], ["select", "⊏"], ["pick", "⊡"], ["reshape", "↯"],
  ["take", "↙"], ["drop", "↘"], ["rotate", "↻"], ["orient", "⤸"], ["keep", "▽"],
  ["find", "⌕"], ["mask", "⚇"], ["memberof", "∊"], ["indexin", "⋉"], ["base", "⊥"],
  ["assert", "⍤"], ["wait", null], ["send", null], ["recv", null], ["tryrecv", null],
  ["regex", null], ["hsv", null], ["oklch", null], ["hsl", null], ["oklab", null],
  ["utf₈", null], ["graphemes", null], ["type", null], ["now", null], ["datetime", null],
  ["timezone", null], ["map", null], ["insert", null], ["has", null], ["get", null],
  ["remove", null], ["fft", null], ["json", null], ["csv", null], ["xlsx", null],
  ["compress", null], ["repr", null], ["pretty", null], ["img", null], ["gif", null],
  ["apng", null], ["audio", null], ["os", null], ["osfamily", null], ["arch", null],
  ["dllext", null], ["exeext", null], ["pathsep", null], ["numprocs", null],
];

export const modifiers: Primitive[] = [
  ["self", "˙"], ["backward", "˜"], ["dip", "⊙"], ["gap", "⋅"], ["on", "⟜"], ["by", "⊸"],
  ["with", "⤙"], ["off", "⤚"], ["below", "◡"], ["both", "∩"], ["fork", "⊃"],
  ["bracket", "⊓"], ["dump", null], ["reduce", "/"], ["fold", "∧"], ["scan", "\\"],
  ["rows", "≡"], ["inventory", "⍚"], ["table", "⊞"], ["tuples", "⧅"], ["stencil", "◫"],
  ["repeat", "⍥"], ["group", "⊕"], ["partition", "⊜"], ["evert", "⧋"], ["content", "◇"],
  ["obverse", "⌅"], ["un", "°"], ["anti", "⌝"], ["under", "⍜"], ["do", "⍢"],
  ["fill", "⬚"], ["switch", "⨬"], ["try", "⍣"], ["case", "⍩"], ["memo", null],
  ["comptime", null], ["spawn", null], ["pool", null], ["path", null],
];

export const constants: Primitive[] = [
  ["eta", "η"], ["pi", "π"], ["tau", "τ"], ["infinity", "∞"], ["nan", null],
];
