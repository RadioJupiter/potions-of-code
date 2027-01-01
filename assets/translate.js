/* Translate It! — token-by-token English explanations. Runs in the browser. */
(function () {
  "use strict";
  var KEYWORDS = {
    "public": ["keyword: public", "anyone may use this; it is open to all code"],
    "private": ["keyword: private", "only code inside this same class may use this"],
    "protected": ["keyword: protected", "only this class and classes that inherit from it may use this"],
    "internal": ["keyword: internal (C#)", "only code in the same project (assembly) may use this"],
    "class": ["keyword: class", "here is a blueprint for a kind of thing"],
    "static": ["keyword: static", "belongs to the class itself, one shared copy, not to each object"],
    "void": ["keyword: void", "gives nothing back; it does a job but returns no answer"],
    "new": ["keyword: new", "make a brand-new object from a blueprint"],
    "return": ["keyword: return", "give this answer back to whoever called, and stop here"],
    "if": ["keyword: if", "if the question in the round brackets is true, do the next block"],
    "else": ["keyword: else", "otherwise (when the if question was false)"],
    "using": ["keyword: using (C#)", "let me use the names from this namespace without the prefix"],
    "namespace": ["keyword: namespace", "a named group of classes, like a surname for names"],
    "let": ["keyword: let (TypeScript)", "make a box whose value may change later"],
    "const": ["keyword: const", "make a name that cannot be pointed at a new value later"],
    "var": ["keyword: var", "make a box; in C# the type is worked out for you, in JavaScript it is the old way"],
    "function": ["keyword: function (TypeScript)", "start a function: a named set of steps"],
    "string": ["type: string", "text"],
    "int": ["type: int (C#)", "a whole number"],
    "float": ["type: float (C#)", "a decimal number (less precise)"],
    "double": ["type: double (C#)", "a decimal number"],
    "decimal": ["type: decimal (C#)", "a very precise decimal number, used for money"],
    "bool": ["type: bool (C#)", "true or false"],
    "boolean": ["type: boolean (TypeScript)", "true or false"],
    "number": ["type: number (TypeScript)", "any number, whole or decimal"],
    "char": ["type: char (C#)", "exactly one character"],
    "true": ["value: true", "yes"],
    "false": ["value: false", "no"],
    "null": ["value: null", "deliberately nothing"],
    "undefined": ["value: undefined (TypeScript)", "not given a value yet"],
    "for": ["keyword: for", "repeat, usually counting"],
    "foreach": ["keyword: foreach (C#)", "for each item in a list"],
    "while": ["keyword: while", "repeat as long as the question is true"],
    "in": ["keyword: in", "inside (used with foreach)"],
    "of": ["keyword: of (TypeScript)", "of (used in for...of loops over lists)"],
    "interface": ["keyword: interface", "a contract listing what something must have"],
    "extends": ["keyword: extends (TypeScript)", "inherits from"],
    "implements": ["keyword: implements", "promises to follow an interface"],
    "this": ["keyword: this", "this very object"],
    "base": ["keyword: base (C#)", "the parent class"],
    "super": ["keyword: super (TypeScript)", "the parent class"],
    "async": ["keyword: async", "this function may wait for slow work"],
    "await": ["keyword: await", "wait here until the slow work finishes"],
    "override": ["keyword: override", "replace the version inherited from the parent"],
    "virtual": ["keyword: virtual (C#)", "this method may be replaced by a child class"],
    "partial": ["keyword: partial (C#)", "this class is written in pieces"],
    "readonly": ["keyword: readonly", "can be set once, then only read"],
    "get": ["keyword: get", "the part of a property that reads the value"],
    "set": ["keyword: set", "the part of a property that stores a new value"],
    "switch": ["keyword: switch", "choose between several cases"],
    "case": ["keyword: case", "one choice in a switch"],
    "break": ["keyword: break", "stop this loop or switch now"],
    "continue": ["keyword: continue", "skip to the next round of the loop"],
    "try": ["keyword: try", "try these steps, in case something goes wrong"],
    "catch": ["keyword: catch", "if something went wrong, handle it here"],
    "finally": ["keyword: finally", "always do this at the end, error or not"],
    "throw": ["keyword: throw", "raise an error"],
    "import": ["keyword: import (TypeScript)", "bring in code from another file"],
    "export": ["keyword: export (TypeScript)", "let other files use this"],
    "type": ["keyword: type (TypeScript)", "give a name to a type"],
    "enum": ["keyword: enum", "a named list of choices"],
    "abstract": ["keyword: abstract", "incomplete on purpose; child classes must fill it in"],
    "sealed": ["keyword: sealed (C#)", "no class may inherit from this"],
    "struct": ["keyword: struct (C#)", "a lightweight kind of blueprint, stored by value"],
    "record": ["keyword: record (C#)", "a blueprint mainly for holding data"],
    "is": ["keyword: is (C#)", "asks: is this of that type?"],
    "as": ["keyword: as", "treat this as that type"],
    "typeof": ["keyword: typeof", "gives the type of something"],
    "console": ["built-in: console (TypeScript)", "the place where printed messages appear"],
    "Console": ["built-in: Console (C#)", "the text window where printed messages appear"],
    "WriteLine": ["method: WriteLine (C#)", "write a message, then start a new line"],
    "Write": ["method: Write (C#)", "write a message without starting a new line"],
    "log": ["method: log (TypeScript)", "print a message"],
    "Main": ["method: Main (C#)", "the starting point of a C# program"],
    "GD": ["built-in: GD (Godot)", "Godot's helper class"],
    "Print": ["method: Print (Godot)", "print a message in Godot's Output panel"]
  };

  var OPS = [
    ["===", "strictly equal to? (same value and same type)"],
    ["!==", "not strictly equal to?"],
    ["==", "equal to? (asks a question)"],
    ["!=", "not equal to?"],
    ["<=", "less than or equal to?"],
    [">=", "greater than or equal to?"],
    ["&&", "and (both must be true)"],
    ["||", "or (at least one must be true)"],
    ["??", "if the left is null or missing, use the right"],
    ["?.", "look inside only if the left is not null"],
    ["=>", "arrow: goes to / gives back"],
    ["++", "add one"],
    ["--", "subtract one"],
    ["+=", "add the right side and store the result back"],
    ["-=", "subtract the right side and store the result back"],
    ["*=", "multiply by the right side and store the result back"],
    ["/=", "divide by the right side and store the result back"],
    ["=", "gets (store the right side into the left side)"],
    ["{", "start of a block: the inside begins here"],
    ["}", "end of a block: the inside ends here"],
    ["(", "start of inputs, or start of a question"],
    [")", "end of inputs, or end of a question"],
    ["[", "start of a list or a position in a list"],
    ["]", "end of a list or position"],
    ["<", "less than? (or start of a type list like List<string>)"],
    [">", "greater than? (or end of a type list)"],
    [";", "end of this instruction"],
    [".", "dot: “'s” or “belonging to” (look inside the thing on the left)"],
    [",", "comma: separates items"],
    [":", "colon: “of type”, or separates parts"],
    ["!", "not (flips true and false)"],
    ["+", "plus (or joins text)"],
    ["-", "minus"],
    ["*", "times"],
    ["/", "divided by"],
    ["%", "remainder after division (modulo)"],
    ["?", "question mark: maybe, or starts a ? : choice"]
  ];

  function tokenizeLine(line) {
    var tokens = [];
    var i = 0;
    while (i < line.length) {
      var c = line[i];
      if (/\s/.test(c)) { i++; continue; }
      if (line.startsWith("//", i)) { tokens.push({ t: line.slice(i), kind: "comment", name: "comment", en: "a note for humans; the computer ignores it" }); break; }
      if (c === '"' || c === "'" || c === "\u0060") {
        var j = i + 1;
        while (j < line.length && line[j] !== c) { if (line[j] === "\\") j++; j++; }
        var str = line.slice(i, Math.min(j + 1, line.length));
        var kindName = c === "\u0060" ? "template string in backticks" : (c === "'" ? "text in single quotes" : "text in double quotes");
        var extra = "";
        if (c === "\u0060" && str.indexOf("\u0024{") !== -1) extra = "; the \u0024{...} slots are filled in with values";
        if (str.indexOf("\\n") !== -1) extra += "; \\n means a new line";
        tokens.push({ t: str, kind: "string", name: kindName, en: "the text " + str.slice(1, -1) + " (quotes mark where the text starts and ends)" + extra });
        i = j + 1; continue;
      }
      if (c === "$" && line[i + 1] === '"') {
        var k = i + 2;
        while (k < line.length && line[k] !== '"') { if (line[k] === "\\") k++; k++; }
        var istr = line.slice(i, Math.min(k + 1, line.length));
        tokens.push({ t: istr, kind: "string", name: "interpolated string (C#)", en: "text with slots: " + istr + " — each {name} is replaced by that value" });
        i = k + 1; continue;
      }
      if (c === "@" && line[i + 1] === '"') {
        var v = line.indexOf('"', i + 2);
        var vstr = line.slice(i, v === -1 ? line.length : v + 1);
        tokens.push({ t: vstr, kind: "string", name: "verbatim string (C#)", en: "text where backslashes are kept exactly as written" });
        i = v === -1 ? line.length : v + 1; continue;
      }
      var num = /^\d+(\.\d+)?[fdmFDM]?/.exec(line.slice(i));
      if (num && !/[A-Za-z_]/.test(line[i - 1] || "")) {
        tokens.push({ t: num[0], kind: "number", name: "number", en: "the number " + num[0] });
        i += num[0].length; continue;
      }
      var id = /^[A-Za-z_][A-Za-z0-9_]*/.exec(line.slice(i));
      if (id) {
        var w = id[0];
        if (KEYWORDS[w]) tokens.push({ t: w, kind: "keyword", name: KEYWORDS[w][0], en: KEYWORDS[w][1] });
        else tokens.push({ t: w, kind: "name", name: "name (identifier)", en: "a name chosen by the programmer: “" + w + "”" });
        i += w.length; continue;
      }
      var matched = false;
      for (var o = 0; o < OPS.length; o++) {
        if (line.startsWith(OPS[o][0], i)) {
          tokens.push({ t: OPS[o][0], kind: "symbol", name: "symbol", en: OPS[o][1] });
          i += OPS[o][0].length; matched = true; break;
        }
      }
      if (!matched) { tokens.push({ t: c, kind: "unknown", name: "unknown", en: "I don't have an explanation for this symbol yet" }); i++; }
    }
    return tokens;
  }

  function englishForLine(tokens) {
    if (!tokens.length) return "";
    var parts = tokens.map(function (tk) {
      if (tk.kind === "name") return tk.t;
      if (tk.kind === "string") return tk.t;
      if (tk.kind === "number") return tk.t;
      if (tk.kind === "keyword") return tk.en;
      if (tk.kind === "symbol") {
        var map = { "=": "gets", ";": "(end)", "==": "is equal to", "===": "is exactly equal to", "{": "[start]", "}": "[end]", ".": "'s", "!": "not", "&&": "and", "||": "or" };
        return map[tk.t] || tk.en.split(" (")[0];
      }
      return tk.t;
    });
    // else if
    var s = parts.join(" · ");
    s = s.replace(/otherwise \(when the if question was false\) · if the question in the round brackets is true, do the next block/, "otherwise, if the question is true");
    return s;
  }

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

  function translate(src) {
    var lines = src.replace(/\r/g, "").split("\n");
    var html = "";
    lines.forEach(function (line, n) {
      var toks = tokenizeLine(line);
      if (!toks.length) return;
      html += '<div class="line-english"><strong>Line ' + (n + 1) + ':</strong> <code>' + esc(line.trim()) + '</code><br><strong>In English:</strong> ' + esc(englishForLine(toks)) + '</div>';
      html += '<div class="table-wrap"><table class="tok-table"><thead><tr><th scope="col">Piece</th><th scope="col">What it is</th><th scope="col">In English</th></tr></thead><tbody>';
      toks.forEach(function (tk) {
        html += '<tr><td class="t">' + esc(tk.t) + '</td><td>' + esc(tk.name) + '</td><td>' + esc(tk.en) + '</td></tr>';
      });
      html += '</tbody></table></div>';
    });
    return html || "<p>Type or paste a line of code above, then press Translate.</p>";
  }

  var input = document.getElementById("translate-input");
  var out = document.getElementById("translate-output");
  var btn = document.getElementById("translate-btn");
  if (!input || !out || !btn) return;
  btn.addEventListener("click", function () { out.innerHTML = translate(input.value); });
  input.addEventListener("keydown", function (e) { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") out.innerHTML = translate(input.value); });
  document.querySelectorAll("[data-example]").forEach(function (b) {
    b.addEventListener("click", function () { input.value = b.getAttribute("data-example"); out.innerHTML = translate(input.value); input.focus(); });
  });
  if (input.value.trim()) out.innerHTML = translate(input.value);
})();
