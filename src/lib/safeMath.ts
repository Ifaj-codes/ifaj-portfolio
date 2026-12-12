/** Safe recursive-descent math parser, quadratic solver & base converter (zero eval). */

export interface MathResult {
  expression: string;
  answer: string;
  steps: string[];
}

type Token =
  | { type: "num"; value: number }
  | { type: "id"; value: string }
  | { type: "op"; value: string }
  | { type: "lparen" }
  | { type: "rparen" };

const CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  e: Math.E,
  tau: Math.PI * 2,
};

const FUNCTIONS: Record<string, (x: number) => number> = {
  sqrt: Math.sqrt,
  abs: Math.abs,
  sin: (x) => Math.sin((x * Math.PI) / 180),
  cos: (x) => Math.cos((x * Math.PI) / 180),
  tan: (x) => Math.tan((x * Math.PI) / 180),
  sinr: Math.sin,
  cosr: Math.cos,
  tanr: Math.tan,
  log: Math.log10,
  ln: Math.log,
  floor: Math.floor,
  ceil: Math.ceil,
  round: Math.round,
};

function factorial(n: number): number {
  if (!Number.isInteger(n) || n < 0 || n > 170) throw new Error("Factorial requires integer 0..170");
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

function tokenize(expr: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let numStr = "";
      while (i < expr.length && /[0-9.]/.test(expr[i])) {
        numStr += expr[i++];
      }
      const value = Number(numStr);
      if (Number.isNaN(value)) throw new Error(`Invalid number: ${numStr}`);
      tokens.push({ type: "num", value });
      continue;
    }
    if (/[a-zA-Z_]/.test(ch)) {
      let id = "";
      while (i < expr.length && /[a-zA-Z0-9_]/.test(expr[i])) {
        id += expr[i++];
      }
      tokens.push({ type: "id", value: id.toLowerCase() });
      continue;
    }
    if (ch === "(") {
      tokens.push({ type: "lparen" });
      i++;
      continue;
    }
    if (ch === ")") {
      tokens.push({ type: "rparen" });
      i++;
      continue;
    }
    if ("+-*/^%!".includes(ch)) {
      tokens.push({ type: "op", value: ch });
      i++;
      continue;
    }
    throw new Error(`Unsupported character: ${ch}`);
  }
  return tokens;
}

function evaluateTokens(tokens: Token[]): number {
  let pos = 0;

  const peek = (): Token | undefined => tokens[pos];
  const consume = (): Token => tokens[pos++];

  const parseExpr = (): number => parseAddSub();

  const parseAddSub = (): number => {
    let left = parseMulDiv();
    while (peek()?.type === "op" && (peek() as { type: "op"; value: string }).value.match(/^[+-]$/)) {
      const op = (consume() as { type: "op"; value: string }).value;
      const right = parseMulDiv();
      left = op === "+" ? left + right : left - right;
    }
    return left;
  };

  const parseMulDiv = (): number => {
    let left = parsePower();
    while (peek()?.type === "op" && (peek() as { type: "op"; value: string }).value.match(/^[*\/%]$/)) {
      const op = (consume() as { type: "op"; value: string }).value;
      const right = parsePower();
      if (op === "*") left *= right;
      else if (op === "/") {
        if (right === 0) throw new Error("Division by zero");
        left /= right;
      } else {
        left %= right;
      }
    }
    return left;
  };

  const parsePower = (): number => {
    const base = parseUnary();
    if (peek()?.type === "op" && (peek() as { type: "op"; value: string }).value === "^") {
      consume();
      return Math.pow(base, parsePower());
    }
    return base;
  };

  const parseUnary = (): number => {
    if (peek()?.type === "op" && (peek() as { type: "op"; value: string }).value === "-") {
      consume();
      return -parseUnary();
    }
    if (peek()?.type === "op" && (peek() as { type: "op"; value: string }).value === "+") {
      consume();
      return parseUnary();
    }
    return parsePostfix();
  };

  const parsePostfix = (): number => {
    let val = parsePrimary();
    while (peek()?.type === "op" && (peek() as { type: "op"; value: string }).value === "!") {
      consume();
      val = factorial(val);
    }
    return val;
  };

  const parsePrimary = (): number => {
    const tok = peek();
    if (!tok) throw new Error("Unexpected end of expression");
    if (tok.type === "num") {
      consume();
      return tok.value;
    }
    if (tok.type === "lparen") {
      consume();
      const val = parseExpr();
      if (peek()?.type !== "rparen") throw new Error("Missing closing parenthesis");
      consume();
      return val;
    }
    if (tok.type === "id") {
      consume();
      if (tok.value in CONSTANTS) return CONSTANTS[tok.value];
      if (tok.value in FUNCTIONS) {
        if (peek()?.type !== "lparen") throw new Error(`Expected '(' after ${tok.value}`);
        consume();
        const arg = parseExpr();
        if (peek()?.type !== "rparen") throw new Error(`Missing ')' for ${tok.value}`);
        consume();
        return FUNCTIONS[tok.value](arg);
      }
      throw new Error(`Unknown identifier: ${tok.value}`);
    }
    throw new Error("Unexpected token");
  };

  const result = parseExpr();
  if (pos < tokens.length) throw new Error("Unexpected trailing tokens");
  return result;
}

function formatNum(n: number): string {
  if (!Number.isFinite(n)) return String(n);
  if (Math.abs(n - Math.round(n)) < 1e-10) return String(Math.round(n));
  return Number(n.toPrecision(10)).toString();
}

export function trySolveMath(input: string): MathResult | null {
  const clean = input.trim();

  // 1. Percentage phrase: "15% of 480"
  const pctMatch = clean.match(/(-?\d+(?:\.\d+)?)\s*%\s*of\s*(-?\d+(?:\.\d+)?)/i);
  if (pctMatch) {
    const pct = Number(pctMatch[1]);
    const whole = Number(pctMatch[2]);
    const ans = (pct / 100) * whole;
    return {
      expression: `${pct}% of ${whole}`,
      answer: formatNum(ans),
      steps: [`(${pct} / 100) × ${whole} = ${formatNum(ans)}`],
    };
  }

  // 2. Quadratic equation: ax^2 + bx + c = 0
  const quadMatch = clean.replace(/\s+/g, "").match(/([+-]?\d*\.?\d*)x\^2([+-]\d*\.?\d*x)?([+-]\d+(?:\.\d+)?)?=0/i);
  if (quadMatch) {
    const aStr = quadMatch[1];
    const a = aStr === "" || aStr === "+" ? 1 : aStr === "-" ? -1 : Number(aStr);
    const bRaw = quadMatch[2] ? quadMatch[2].replace(/x/i, "") : "0";
    const b = bRaw === "+" ? 1 : bRaw === "-" ? -1 : Number(bRaw);
    const c = quadMatch[3] ? Number(quadMatch[3]) : 0;
    if (a !== 0 && !Number.isNaN(a) && !Number.isNaN(b) && !Number.isNaN(c)) {
      const disc = b * b - 4 * a * c;
      const steps = [`a = ${a}, b = ${b}, c = ${c}`, `Δ = b² - 4ac = ${formatNum(disc)}`];
      if (disc > 0) {
        const x1 = (-b + Math.sqrt(disc)) / (2 * a);
        const x2 = (-b - Math.sqrt(disc)) / (2 * a);
        return { expression: `${a}x² + ${b}x + ${c} = 0`, answer: `x₁ = ${formatNum(x1)}, x₂ = ${formatNum(x2)}`, steps };
      }
      if (disc === 0) {
        const x = -b / (2 * a);
        return { expression: `${a}x² + ${b}x + ${c} = 0`, answer: `x = ${formatNum(x)}`, steps };
      }
      const real = -b / (2 * a);
      const imag = Math.sqrt(-disc) / (2 * a);
      return {
        expression: `${a}x² + ${b}x + ${c} = 0`,
        answer: `x = ${formatNum(real)} ± ${formatNum(imag)}i`,
        steps,
      };
    }
  }

  // 3. Base conversion: "convert 255 to binary / hex"
  const baseMatch = clean.match(/(\d+)\s+(?:to|in)\s+(bin|binary|hex|hexadecimal|oct|octal)/i);
  if (baseMatch) {
    const num = Number(baseMatch[1]);
    const target = baseMatch[2].toLowerCase();
    if (Number.isInteger(num) && num >= 0) {
      if (target.startsWith("bin")) return { expression: `${num}₁₀ → Binary`, answer: `0b${num.toString(2)}`, steps: [`Base-2: ${num.toString(2)}`] };
      if (target.startsWith("hex")) return { expression: `${num}₁₀ → Hex`, answer: `0x${num.toString(16).toUpperCase()}`, steps: [`Base-16: ${num.toString(16).toUpperCase()}`] };
      if (target.startsWith("oct")) return { expression: `${num}₁₀ → Octal`, answer: `0o${num.toString(8)}`, steps: [`Base-8: ${num.toString(8)}`] };
    }
  }

  // 4. General math expression extraction
  const stripped = clean
    .replace(/^(what\s+is|calculate|compute|solve|eval|evaluate|math)\s+/i, "")
    .replace(/[?=]+$/g, "")
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .trim();

  if (!/[0-9]/.test(stripped) || (!/[+\-*/^%!]/.test(stripped) && !/\b(sqrt|sin|cos|tan|log|ln|abs)\b/i.test(stripped))) {
    return null;
  }

  try {
    const tokens = tokenize(stripped);
    const val = evaluateTokens(tokens);
    return {
      expression: stripped,
      answer: formatNum(val),
      steps: [`Evaluated ${stripped} = ${formatNum(val)}`],
    };
  } catch {
    return null;
  }
}
