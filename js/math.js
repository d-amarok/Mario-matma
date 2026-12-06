// Progressive Math Puzzle Generator tailored for an 8-year-old (7 levels)

export const LEVEL_MATH_CURRICULUM = [
  {
    level: 1,
    badge: 'Dodawanie do 20',
    shortOps: '+',
    description: 'Proste dodawanie na rozgrzewkę w słonecznych rurach.'
  },
  {
    level: 2,
    badge: 'Odejmowanie do 25',
    shortOps: '−',
    description: 'Proste odejmowanie w podziemnych kanałach.'
  },
  {
    level: 3,
    badge: 'Dodawanie i odejmowanie do 50',
    shortOps: '+ −',
    description: 'Większe liczby i mieszane działania w wodociągach.'
  },
  {
    level: 4,
    badge: 'Proste mnożenie (×2, ×3, ×4, ×5, ×10)',
    shortOps: '×',
    description: 'Podstawy tabliczki mnożenia w szmaragdowych rurach.'
  },
  {
    level: 5,
    badge: 'Tabliczka mnożenia do 100',
    shortOps: '×',
    description: 'Pełna tabliczka mnożenia wysoko ponad chmurami.'
  },
  {
    level: 6,
    badge: 'Proste dzielenie (bez reszty)',
    shortOps: '÷',
    description: 'Równe dzielenie kryształów i monet w kanałach.'
  },
  {
    level: 7,
    badge: 'Wielki Miks (+ − × ÷)',
    shortOps: '+ − × ÷',
    description: 'Wszystkie działania naraz w Zamku Mistrza Matematyki!'
  }
];

const recentExpressions = [];

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildOptions(answer, op, a, b) {
  const candidates = new Set([answer]);
  const offsets = [];

  if (op === '×') {
    offsets.push(a, -a, b, -b, 1, -1, 2, -2, 10, -10);
  } else if (op === '÷') {
    offsets.push(1, -1, 2, -2, 3, -3);
  } else if (answer >= 20) {
    offsets.push(1, -1, 2, -2, 10, -10, 5, -5);
  } else {
    offsets.push(1, -1, 2, -2, 3, -3, 4);
  }

  for (const delta of shuffle(offsets)) {
    if (candidates.size >= 4) break;
    const val = answer + delta;
    if (val >= 0 && val !== answer) {
      candidates.add(val);
    }
  }

  let fallback = 1;
  while (candidates.size < 4) {
    if (answer + fallback >= 0) candidates.add(answer + fallback);
    if (candidates.size < 4 && answer - fallback >= 0) candidates.add(answer - fallback);
    fallback++;
  }

  return shuffle(Array.from(candidates));
}

function buildHint(op, a, b, answer) {
  if (op === '+') {
    if (a <= 10 && b <= 10 && a + b > 10) {
      const toTen = 10 - a;
      const rem = b - toTen;
      return `Dopełnij do dziesiątki: ${a} + ${toTen} = 10, a potem dodaj jeszcze ${rem}!`;
    }
    if (a >= 10 && b >= 10) {
      const tensA = Math.floor(a / 10) * 10;
      const onesA = a % 10;
      const tensB = Math.floor(b / 10) * 10;
      const onesB = b % 10;
      return `Dodaj najpierw dziesiątki (${tensA} + ${tensB} = ${tensA + tensB}), a potem jedności (${onesA} + ${onesB} = ${onesA + onesB}).`;
    }
    return `Zacznij od liczby ${Math.max(a, b)} i policz jeszcze ${Math.min(a, b)} kroków w górę!`;
  }

  if (op === '−') {
    if (a > 10 && b < 10 && (a % 10) < b) {
      const ones = a % 10;
      const rest = b - ones;
      return `Odejmij na dwa razy: najpierw ${a} − ${ones} = ${a - ones}, a potem odejmij jeszcze ${rest}.`;
    }
    return `Pomyśl odwrotnie: ile trzeba dodać do ${b}, żeby dostać ${a}?`;
  }

  if (op === '×') {
    if (b === 2 || a === 2) {
      const other = a === 2 ? b : a;
      return `Mnożenie przez 2 to po prostu podwojenie: ${other} + ${other}!`;
    }
    if (b === 10 || a === 10) {
      const other = a === 10 ? b : a;
      return `Kiedy mnożymy przez 10, wystarczy dopisać zero na końcu liczby ${other}!`;
    }
    if (b === 5 || a === 5) {
      const other = a === 5 ? b : a;
      return `Policz piątkami ${other} razy: 5, 10, 15...`;
    }
    const groups = Math.min(a, b);
    const size = Math.max(a, b);
    return `Wyobraź sobie ${groups} skrzynek, a w każdej po ${size} złotych monet. Dodaj je do siebie!`;
  }

  if (op === '÷') {
    return `Pomyśl o mnożeniu! Jaka liczba pomnożona przez ${b} daje dokładnie ${a}? ( ? × ${b} = ${a} )`;
  }

  return `Policz spokojnie krok po kroku!`;
}

function buildVisual(op, a, b) {
  if (op === '+' && a <= 12 && b <= 12) {
    return { type: 'add', a, b };
  }
  if (op === '−' && a <= 18) {
    return { type: 'sub', a, b };
  }
  if (op === '×' && a <= 6 && b <= 6) {
    return { type: 'mul', groups: Math.min(a, b), perGroup: Math.max(a, b) };
  }
  if (op === '÷' && a <= 24 && b <= 6) {
    return { type: 'div', total: a, groups: b };
  }
  return { type: 'none' };
}

function createRawPuzzle(levelNumber, step = 0) {
  const harder = step >= 3;
  let a, b, op, answer;

  switch (levelNumber) {
    case 1: {
      // Simple addition up to 20
      op = '+';
      if (!harder) {
        a = randInt(2, 9);
        b = randInt(2, 8);
      } else {
        a = randInt(6, 13);
        b = randInt(4, 20 - a);
      }
      answer = a + b;
      break;
    }

    case 2: {
      // Simple subtraction up to 25
      op = '−';
      if (!harder) {
        a = randInt(7, 15);
        b = randInt(2, Math.min(9, a - 1));
      } else {
        a = randInt(14, 25);
        b = randInt(4, Math.min(12, a - 2));
      }
      answer = a - b;
      break;
    }

    case 3: {
      // Addition and subtraction up to 50 (kid-friendly numbers)
      op = Math.random() < 0.5 ? '+' : '−';
      if (op === '+') {
        a = randInt(12, 32);
        b = randInt(6, Math.min(19, 50 - a));
        answer = a + b;
      } else {
        a = randInt(22, 50);
        b = randInt(7, Math.min(24, a - 5));
        answer = a - b;
      }
      break;
    }

    case 4: {
      // Basic multiplication tables: 2, 3, 4, 5, 10
      op = '×';
      const base = pick(harder ? [3, 4, 5, 10] : [2, 3, 4, 5, 10]);
      const mult = randInt(2, harder ? 9 : 6);
      if (Math.random() < 0.5) {
        a = base;
        b = mult;
      } else {
        a = mult;
        b = base;
      }
      answer = a * b;
      break;
    }

    case 5: {
      // Full multiplication table up to 10 × 10
      op = '×';
      a = randInt(harder ? 5 : 3, 9);
      b = randInt(harder ? 4 : 3, 9);
      answer = a * b;
      break;
    }

    case 6: {
      // Simple exact division
      op = '÷';
      const divisors = harder ? [3, 4, 5, 6, 7, 8] : [2, 3, 4, 5];
      b = pick(divisors);
      answer = randInt(2, harder ? 9 : 7);
      a = b * answer;
      break;
    }

    case 7:
    default: {
      // Grand Mix of all 4 operations for an 8-year-old!
      const roll = pick(['+', '−', '×', '÷']);
      op = roll;
      if (op === '+') {
        a = randInt(24, 65);
        b = randInt(13, Math.min(35, 99 - a));
        answer = a + b;
      } else if (op === '−') {
        a = randInt(35, 95);
        b = randInt(12, Math.min(38, a - 8));
        answer = a - b;
      } else if (op === '×') {
        a = randInt(4, 9);
        b = randInt(4, 9);
        answer = a * b;
      } else {
        b = pick([3, 4, 5, 6, 7, 8, 9]);
        answer = randInt(3, 9);
        a = b * answer;
      }
      break;
    }
  }

  return { a, b, op, answer };
}

export function generateMathPuzzle(levelNumber, step = 0) {
  let raw = null;
  for (let attempt = 0; attempt < 10; attempt++) {
    const candidate = createRawPuzzle(levelNumber, step);
    const expr = `${candidate.a} ${candidate.op} ${candidate.b}`;
    if (!recentExpressions.includes(expr)) {
      raw = candidate;
      recentExpressions.push(expr);
      if (recentExpressions.length > 14) recentExpressions.shift();
      break;
    }
  }
  if (!raw) raw = createRawPuzzle(levelNumber, step);

  const expression = `${raw.a} ${raw.op} ${raw.b}`;
  return {
    story: '',
    expression,
    question: `${expression} = ?`,
    answer: raw.answer,
    options: buildOptions(raw.answer, raw.op, raw.a, raw.b),
    operation: raw.op,
    a: raw.a,
    b: raw.b,
    hint: buildHint(raw.op, raw.a, raw.b, raw.answer),
    visual: buildVisual(raw.op, raw.a, raw.b),
    source: 'builtin'
  };
}
