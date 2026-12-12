// Supports + - * / % ^ and parentheses. Example: (2+3)*4^2
export function calculate(expr) {
  const clean = String(expr).replace(/\s+/g, '');
  const tokens = clean.match(/\d*\.?\d+|[+\-*/%^()]/g);
  if (!tokens || tokens.join('') !== clean) throw new Error('Invalid expression');

  let i = 0;
  const peek = () => tokens[i];
  const next = () => tokens[i++];

  function parseExpr() {
    let v = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = next();
      const r = parseTerm();
      v = op === '+' ? v + r : v - r;
    }
    return v;
  }

  function parseTerm() {
    let v = parseFactor();
    while (peek() === '*' || peek() === '/' || peek() === '%') {
      const op = next();
      const r = parseFactor();
      v = op === '*' ? v * r : op === '/' ? v / r : v % r;
    }
    return v;
  }

  function parseFactor() {
    const base = parseUnary();
    if (peek() === '^') {
      next();
      return base ** parseFactor();
    }
    return base;
  }

  function parseUnary() {
    if (peek() === '-') { next(); return -parseUnary(); }
    if (peek() === '+') { next(); return parseUnary(); }
    return parseAtom();
  }

  function parseAtom() {
    const t = next();
    if (t === '(') {
      const v = parseExpr();
      if (next() !== ')') throw new Error('Missing )');
      return v;
    }
    const n = Number(t);
    if (t === undefined || Number.isNaN(n)) throw new Error('Invalid expression');
    return n;
  }

  const result = parseExpr();
  if (i !== tokens.length) throw new Error('Invalid expression');
  if (!Number.isFinite(result)) throw new Error('Result is not a finite number');
  return result;
}
