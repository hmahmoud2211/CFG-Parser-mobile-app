export type CFGRule = {
  left: string;
  productions: string[][];
};

export type ParseTreeNode = {
  symbol: string;
  children: ParseTreeNode[];
};

export type CFGParseResult = {
  grammar: CFGRule[];
  startSymbol: string | null;
  input: string;
  tokens: string[];
  parseTree: ParseTreeNode | null;
  parseTreeLines: string[];
  derivation: string[];
  is_valid: boolean;
  errors: string[];
};

type SequenceResult = {
  nodes: ParseTreeNode[];
  position: number;
};

const EPSILON_ALIASES = new Set(["epsilon", "eps", "lambda", "empty", "ε"]);

export default class CFGParser {
  private grammar: CFGRule[] = [];
  private rulesByLeft = new Map<string, string[][]>();
  private nonTerminals = new Set<string>();
  private tokens: string[] = [];
  private input = "";
  private startSymbol: string | null = null;
  private parseTree: ParseTreeNode | null = null;
  private errors: string[] = [];
  private attempts = 0;
  private maxAttempts = 15000;
  private maxDepth = 80;
  private sawRecursiveCycle = false;

  parse(grammarText: string, inputText: string): boolean {
    this.reset(inputText);
    this.parseGrammar(grammarText);

    if (this.errors.length > 0) {
      return false;
    }

    this.tokens = this.tokenizeInput(inputText);
    this.maxDepth = Math.max(40, this.tokens.length * 8 + this.grammar.length * 8);

    const directLeftRecursiveRules = this.findDirectLeftRecursion();
    const results = this.parseSymbol(this.startSymbol as string, 0, 0, []);
    const completeResult = results.find(result => result.position === this.tokens.length);

    if (!completeResult) {
      this.errors.push("The input string cannot be derived from this grammar.");

      if (directLeftRecursiveRules.length > 0 || this.sawRecursiveCycle) {
        this.errors.push(
          "This simple top-down parser skips left-recursive cycles. Rewrite rules such as A -> A x before parsing."
        );
      }

      return false;
    }

    this.parseTree = completeResult.nodes[0] ?? null;
    return true;
  }

  getResult(): CFGParseResult {
    return {
      grammar: this.grammar,
      startSymbol: this.startSymbol,
      input: this.input,
      tokens: this.tokens,
      parseTree: this.parseTree,
      parseTreeLines: this.parseTree ? this.treeToLines(this.parseTree) : [],
      derivation: this.parseTree ? this.buildLeftmostDerivation(this.parseTree) : [],
      is_valid: this.errors.length === 0 && this.parseTree !== null,
      errors: this.errors,
    };
  }

  private reset(inputText: string) {
    this.grammar = [];
    this.rulesByLeft = new Map();
    this.nonTerminals = new Set();
    this.tokens = [];
    this.input = inputText.trim();
    this.startSymbol = null;
    this.parseTree = null;
    this.errors = [];
    this.attempts = 0;
    this.sawRecursiveCycle = false;
  }

  private parseGrammar(grammarText: string) {
    const lines = grammarText
      .split(/\r?\n/)
      .map(line => line.replace(/#.*/, "").trim())
      .filter(Boolean);

    if (lines.length === 0) {
      this.errors.push("Enter at least one grammar rule.");
      return;
    }

    const rawRules: Array<{ left: string; right: string }> = [];

    for (const line of lines) {
      const match = line.match(/^(.+?)(?:->|::=)(.+)$/);

      if (!match) {
        this.errors.push(`Invalid rule "${line}". Use the format S -> a S b | epsilon.`);
        continue;
      }

      const left = match[1].trim();
      const right = match[2].trim();

      if (!left || /\s/.test(left)) {
        this.errors.push(`Invalid non-terminal "${left}". Use a single symbol on the left side.`);
        continue;
      }

      this.nonTerminals.add(left);
      rawRules.push({ left, right });
    }

    if (this.errors.length > 0) {
      return;
    }

    this.startSymbol = rawRules[0].left;

    for (const rawRule of rawRules) {
      const productions = rawRule.right
        .split("|")
        .map(production => this.tokenizeProduction(production.trim()))
        .filter(production => production !== null) as string[][];

      if (productions.length === 0) {
        this.errors.push(`Rule ${rawRule.left} has no valid productions.`);
        continue;
      }

      const existing = this.rulesByLeft.get(rawRule.left) ?? [];
      this.rulesByLeft.set(rawRule.left, [...existing, ...productions]);
    }

    this.grammar = Array.from(this.rulesByLeft.entries()).map(([left, productions]) => ({
      left,
      productions,
    }));
  }

  private tokenizeProduction(production: string): string[] | null {
    if (!production || EPSILON_ALIASES.has(production.toLowerCase())) {
      return [];
    }

    if (/\s/.test(production)) {
      const symbols = production.split(/\s+/).filter(Boolean);
      return symbols.some(symbol => EPSILON_ALIASES.has(symbol.toLowerCase())) ? [] : symbols;
    }

    const symbols: string[] = [];
    const nonTerminalsByLength = Array.from(this.nonTerminals).sort((a, b) => b.length - a.length);
    let index = 0;

    while (index < production.length) {
      const matchingNonTerminal = nonTerminalsByLength.find(symbol =>
        production.startsWith(symbol, index)
      );

      if (matchingNonTerminal) {
        symbols.push(matchingNonTerminal);
        index += matchingNonTerminal.length;
      } else {
        symbols.push(production[index]);
        index += 1;
      }
    }

    return symbols;
  }

  private tokenizeInput(inputText: string): string[] {
    const trimmedInput = inputText.trim();

    if (!trimmedInput || EPSILON_ALIASES.has(trimmedInput.toLowerCase())) {
      return [];
    }

    return /\s/.test(trimmedInput)
      ? trimmedInput.split(/\s+/).filter(Boolean)
      : trimmedInput.split("");
  }

  private parseSymbol(
    symbol: string,
    position: number,
    depth: number,
    activeStack: string[]
  ): SequenceResult[] {
    if (this.attempts++ > this.maxAttempts || depth > this.maxDepth) {
      return [];
    }

    if (!this.nonTerminals.has(symbol)) {
      if (this.tokens[position] === symbol) {
        return [{ nodes: [{ symbol, children: [] }], position: position + 1 }];
      }

      return [];
    }

    const cycleKey = `${symbol}@${position}`;
    if (activeStack.includes(cycleKey)) {
      this.sawRecursiveCycle = true;
      return [];
    }

    const productions = this.rulesByLeft.get(symbol) ?? [];
    const results: SequenceResult[] = [];

    for (const production of productions) {
      const sequenceResults = this.parseSequence(production, position, depth + 1, [
        ...activeStack,
        cycleKey,
      ]);

      for (const sequenceResult of sequenceResults) {
        results.push({
          nodes: [
            {
              symbol,
              children:
                production.length === 0
                  ? [{ symbol: "epsilon", children: [] }]
                  : sequenceResult.nodes,
            },
          ],
          position: sequenceResult.position,
        });
      }
    }

    return results;
  }

  private parseSequence(
    symbols: string[],
    position: number,
    depth: number,
    activeStack: string[]
  ): SequenceResult[] {
    if (symbols.length === 0) {
      return [{ nodes: [], position }];
    }

    const [firstSymbol, ...remainingSymbols] = symbols;
    const firstResults = this.parseSymbol(firstSymbol, position, depth + 1, activeStack);
    const results: SequenceResult[] = [];

    for (const firstResult of firstResults) {
      const remainingResults = this.parseSequence(
        remainingSymbols,
        firstResult.position,
        depth + 1,
        activeStack
      );

      for (const remainingResult of remainingResults) {
        results.push({
          nodes: [...firstResult.nodes, ...remainingResult.nodes],
          position: remainingResult.position,
        });
      }
    }

    return results;
  }

  private findDirectLeftRecursion(): string[] {
    const recursiveRules: string[] = [];

    for (const rule of this.grammar) {
      for (const production of rule.productions) {
        if (production[0] === rule.left) {
          recursiveRules.push(`${rule.left} -> ${production.join(" ")}`);
        }
      }
    }

    return recursiveRules;
  }

  private buildLeftmostDerivation(root: ParseTreeNode): string[] {
    let sententialForm: ParseTreeNode[] = [root];
    const steps = [this.formatSententialForm(sententialForm)];

    while (sententialForm.some(node => this.nonTerminals.has(node.symbol))) {
      const index = sententialForm.findIndex(node => this.nonTerminals.has(node.symbol));
      const node = sententialForm[index];
      const replacement = node.children.filter(child => child.symbol !== "epsilon");

      sententialForm = [
        ...sententialForm.slice(0, index),
        ...replacement,
        ...sententialForm.slice(index + 1),
      ];
      steps.push(this.formatSententialForm(sententialForm));
    }

    return steps;
  }

  private formatSententialForm(nodes: ParseTreeNode[]): string {
    if (nodes.length === 0) {
      return "epsilon";
    }

    return nodes.map(node => node.symbol).join(" ");
  }

  private treeToLines(
    node: ParseTreeNode,
    prefix = "",
    isLast = true,
    isRoot = true
  ): string[] {
    const line = isRoot ? node.symbol : `${prefix}${isLast ? "`- " : "|- "}${node.symbol}`;
    const childPrefix = isRoot ? "" : `${prefix}${isLast ? "   " : "|  "}`;
    const childLines = node.children.flatMap((child, index) =>
      this.treeToLines(child, childPrefix, index === node.children.length - 1, false)
    );

    return [line, ...childLines];
  }
}
