// 7 handcrafted Super Mario-style pipe & channel levels with progressive math difficulty
// World coordinates: virtual height = 480px, standard ground top = 408px
// Level geometry invariants verified for kid-friendly play:
// - All pipes: h <= 84px (effortlessly cleared even with a short mobile tap ~110px)
// - All blocks: >= 72px headroom above ground/platform (Mario = 44px tall) & >= 70px horizontally away from pipes
// - All warp pipe exits: clear landing over open platform/ground with zero block overlap
// - All floating platforms: one-way jump-through, reachable (rise <= 112px), clear of pipes

export const WORLD_HEIGHT = 480;
export const GROUND_Y = 408;

function coinArc(startX, peakY, count, spacing = 36, arcHeight = 42) {
  const coins = [];
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const parabola = 4 * t * (1 - t); // 0 at ends, 1 at center
    coins.push({
      x: Math.round(startX + i * spacing),
      y: Math.round(peakY + arcHeight * (1 - parabola))
    });
  }
  return coins;
}

function coinRow(startX, y, count, spacing = 34) {
  const coins = [];
  for (let i = 0; i < count; i++) {
    coins.push({ x: startX + i * spacing, y });
  }
  return coins;
}

export const LEVELS = [
  // =========================================================================
  // LEVEL 1: Słoneczne Rury (Dodawanie do 20)
  // =========================================================================
  {
    number: 1,
    name: 'Słoneczne Rury',
    channelTag: 'Kanał 1-1',
    mathBadge: 'Dodawanie do 20',
    mathOps: '+',
    isUnderground: false,
    hazard: 'water',
    worldWidth: 3320,
    theme: {
      skyTop: '#38bdf8',
      skyBottom: '#bae6fd',
      hillFar: '#4ade80',
      hillNear: '#22c55e',
      groundTop: '#22c55e',
      groundBody: '#b45309',
      groundBrick: '#92400e',
      pipeLight: '#86efac',
      pipeMain: '#22c55e',
      pipeDark: '#15803d',
      pipeOutline: '#052e16',
      hazardColor: '#0284c7',
      hazardGlow: '#7dd3fc'
    },
    grounds: [
      { x: 0, w: 990 },
      { x: 1100, w: 800 },
      { x: 2010, w: 1310 }
    ],
    platforms: [
      { x: 260, y: 312, w: 160 },
      { x: 660, y: 304, w: 130 },
      { x: 1370, y: 304, w: 220 },
      { x: 2210, y: 306, w: 170 },
      { x: 2640, y: 300, w: 150 }
    ],
    movingPlatforms: [],
    pipes: [
      { id: 'l1-p1', x: 510, h: 66, kind: 'normal' },
      { id: 'l1-p2', x: 870, h: 78, kind: 'math', label: 'Kanał +' },
      { id: 'l1-p3', x: 1210, h: 70, kind: 'warp', targetX: 1395, targetY: 252, label: 'Tunel' },
      { id: 'l1-p4', x: 1740, h: 82, kind: 'math', label: 'Kanał +' },
      { id: 'l1-p5', x: 2080, h: 66, kind: 'normal' },
      { id: 'l1-p6', x: 2490, h: 80, kind: 'math', label: 'Kanał +' }
    ],
    blocks: [
      { id: 'l1-b1', x: 320, y: 196, kind: 'math' },
      { id: 'l1-b2', x: 360, y: 196, kind: 'brick' },
      { id: 'l1-b3', x: 1110, y: 292, kind: 'brick' },
      { id: 'l1-b4', x: 1510, y: 188, kind: 'math' },
      { id: 'l1-b5', x: 2275, y: 190, kind: 'math' },
      { id: 'l1-b6', x: 2695, y: 184, kind: 'brick' }
    ],
    coins: [
      ...coinRow(160, 358, 3),
      ...coinArc(480, 248, 4, 34, 38),
      ...coinRow(685, 260, 3),
      ...coinArc(985, 290, 4, 34, 44),
      ...coinRow(1400, 258, 4),
      ...coinArc(1895, 286, 4, 34, 44),
      ...coinRow(2235, 260, 4),
      ...coinRow(2665, 254, 3)
    ],
    enemies: [
      { x: 640, minX: 590, maxX: 840, speed: 58, type: 'goomba' },
      { x: 1540, minX: 1310, maxX: 1710, speed: 62, type: 'goomba' },
      { x: 2320, minX: 2170, maxX: 2460, speed: 65, type: 'goomba' }
    ],
    goalX: 3030
  },

  // =========================================================================
  // LEVEL 2: Podziemne Kanały (Odejmowanie do 25)
  // =========================================================================
  {
    number: 2,
    name: 'Podziemne Kanały',
    channelTag: 'Kanał 1-2',
    mathBadge: 'Odejmowanie do 25',
    mathOps: '−',
    isUnderground: true,
    hazard: 'water',
    worldWidth: 3560,
    theme: {
      skyTop: '#0f172a',
      skyBottom: '#1e293b',
      hillFar: '#1e3a5f',
      hillNear: '#0f2942',
      groundTop: '#38bdf8',
      groundBody: '#1e3a8a',
      groundBrick: '#172554',
      pipeLight: '#67e8f9',
      pipeMain: '#06b6d4',
      pipeDark: '#0e7490',
      pipeOutline: '#083344',
      hazardColor: '#0369a1',
      hazardGlow: '#38bdf8'
    },
    grounds: [
      { x: 0, w: 860 },
      { x: 970, w: 740 },
      { x: 1820, w: 730 },
      { x: 2660, w: 900 }
    ],
    platforms: [
      { x: 220, y: 310, w: 150 },
      { x: 580, y: 302, w: 130 },
      { x: 1180, y: 302, w: 170 },
      { x: 1990, y: 304, w: 170 },
      { x: 2230, y: 236, w: 180 },
      { x: 2870, y: 304, w: 160 }
    ],
    movingPlatforms: [],
    pipes: [
      { id: 'l2-p1', x: 440, h: 74, kind: 'math', label: 'Kanał −' },
      { id: 'l2-p2', x: 770, h: 66, kind: 'normal' },
      { id: 'l2-p3', x: 1030, h: 78, kind: 'normal' },
      { id: 'l2-p4', x: 1530, h: 82, kind: 'math', label: 'Kanał −' },
      { id: 'l2-p5', x: 1860, h: 70, kind: 'warp', targetX: 2280, targetY: 184, label: 'Skok!' },
      { id: 'l2-p6', x: 2720, h: 78, kind: 'math', label: 'Kanał −' }
    ],
    blocks: [
      { id: 'l2-b1', x: 275, y: 194, kind: 'math' },
      { id: 'l2-b2', x: 625, y: 186, kind: 'brick' },
      { id: 'l2-b3', x: 1245, y: 186, kind: 'math' },
      { id: 'l2-b4', x: 2055, y: 188, kind: 'math' },
      { id: 'l2-b5', x: 2930, y: 188, kind: 'brick' }
    ],
    coins: [
      ...coinRow(120, 358, 3),
      ...coinRow(245, 266, 3),
      ...coinArc(855, 285, 4, 34, 46),
      ...coinRow(1205, 258, 4),
      ...coinArc(1705, 282, 4, 34, 46),
      ...coinRow(2260, 190, 4),
      ...coinArc(2545, 282, 4, 34, 46)
    ],
    enemies: [
      { x: 580, minX: 525, maxX: 745, speed: 68, type: 'beetle' },
      { x: 1290, minX: 1120, maxX: 1500, speed: 72, type: 'goomba' },
      { x: 2150, minX: 1960, maxX: 2490, speed: 75, type: 'beetle' },
      { x: 2980, minX: 2810, maxX: 3160, speed: 70, type: 'goomba' }
    ],
    goalX: 3270
  },

  // =========================================================================
  // LEVEL 3: Błękitne Wodociągi (Dodawanie i odejmowanie do 50)
  // =========================================================================
  {
    number: 3,
    name: 'Błękitne Wodociągi',
    channelTag: 'Kanał 2-1',
    mathBadge: 'Dodawanie i odejmowanie do 50',
    mathOps: '+ −',
    isUnderground: false,
    hazard: 'water',
    worldWidth: 3740,
    theme: {
      skyTop: '#f97316',
      skyBottom: '#fde68a',
      hillFar: '#fb923c',
      hillNear: '#ea580c',
      groundTop: '#14b8a6',
      groundBody: '#78350f',
      groundBrick: '#451a03',
      pipeLight: '#5eead4',
      pipeMain: '#14b8a6',
      pipeDark: '#0f766e',
      pipeOutline: '#042f2e',
      hazardColor: '#0ea5e9',
      hazardGlow: '#bae6fd'
    },
    grounds: [
      { x: 0, w: 720 },
      { x: 960, w: 680 },
      { x: 1900, w: 700 },
      { x: 2820, w: 920 }
    ],
    platforms: [
      { x: 270, y: 308, w: 160 },
      { x: 1180, y: 304, w: 170 },
      { x: 2070, y: 300, w: 220 },
      { x: 3020, y: 302, w: 170 }
    ],
    movingPlatforms: [
      { x: 785, y: 344, w: 115, axis: 'x', range: 65, speed: 1.25 },
      { x: 1715, y: 336, w: 115, axis: 'x', range: 80, speed: 1.35 },
      { x: 2655, y: 342, w: 115, axis: 'y', range: 44, speed: 1.5 }
    ],
    pipes: [
      { id: 'l3-p1', x: 540, h: 78, kind: 'math', label: 'Kanał ±' },
      { id: 'l3-p2', x: 1030, h: 72, kind: 'normal' },
      { id: 'l3-p3', x: 1490, h: 82, kind: 'math', label: 'Kanał ±' },
      { id: 'l3-p4', x: 1940, h: 74, kind: 'warp', targetX: 2095, targetY: 248, label: 'Rura' },
      { id: 'l3-p5', x: 2460, h: 82, kind: 'math', label: 'Kanał ±' },
      { id: 'l3-p6', x: 2880, h: 72, kind: 'normal' }
    ],
    blocks: [
      { id: 'l3-b1', x: 330, y: 192, kind: 'math' },
      { id: 'l3-b2', x: 1245, y: 188, kind: 'math' },
      { id: 'l3-b3', x: 2210, y: 184, kind: 'math' },
      { id: 'l3-b4', x: 3085, y: 186, kind: 'math' }
    ],
    coins: [
      ...coinRow(140, 358, 3),
      ...coinArc(750, 260, 5, 38, 40),
      ...coinRow(1200, 258, 4),
      ...coinArc(1680, 256, 5, 40, 40),
      ...coinRow(2095, 254, 4),
      ...coinRow(3040, 256, 4)
    ],
    enemies: [
      { x: 420, minX: 240, maxX: 520, speed: 70, type: 'goomba' },
      { x: 1290, minX: 1120, maxX: 1460, speed: 78, type: 'beetle' },
      { x: 2220, minX: 2040, maxX: 2430, speed: 78, type: 'goomba' },
      { x: 3150, minX: 2980, maxX: 3340, speed: 82, type: 'beetle' }
    ],
    goalX: 3450
  },

  // =========================================================================
  // LEVEL 4: Szmaragdowe Rury Mnożenia (×2, ×3, ×4, ×5, ×10)
  // =========================================================================
  {
    number: 4,
    name: 'Szmaragdowe Rury',
    channelTag: 'Kanał 2-2',
    mathBadge: 'Proste mnożenie (×2–×5, ×10)',
    mathOps: '×',
    isUnderground: true,
    hazard: 'water',
    worldWidth: 3940,
    theme: {
      skyTop: '#022c22',
      skyBottom: '#064e3b',
      hillFar: '#065f46',
      hillNear: '#047857',
      groundTop: '#34d399',
      groundBody: '#065f46',
      groundBrick: '#022c22',
      pipeLight: '#a7f3d0',
      pipeMain: '#10b981',
      pipeDark: '#047857',
      pipeOutline: '#022c22',
      hazardColor: '#059669',
      hazardGlow: '#6ee7b7'
    },
    grounds: [
      { x: 0, w: 800 },
      { x: 920, w: 780 },
      { x: 1900, w: 760 },
      { x: 2880, w: 1060 }
    ],
    platforms: [
      { x: 240, y: 308, w: 150 },
      { x: 1110, y: 304, w: 170 },
      { x: 1320, y: 236, w: 190 },
      { x: 2070, y: 302, w: 170 },
      { x: 2290, y: 236, w: 160 },
      { x: 3090, y: 302, w: 170 }
    ],
    movingPlatforms: [
      { x: 1740, y: 342, w: 115, axis: 'x', range: 55, speed: 1.4 },
      { x: 2715, y: 338, w: 115, axis: 'y', range: 48, speed: 1.5 }
    ],
    pipes: [
      { id: 'l4-p1', x: 470, h: 78, kind: 'math', label: 'Kanał ×' },
      { id: 'l4-p2', x: 680, h: 84, kind: 'normal' },
      { id: 'l4-p3', x: 970, h: 72, kind: 'warp', targetX: 1345, targetY: 184, label: 'Skok!' },
      { id: 'l4-p4', x: 1590, h: 82, kind: 'math', label: 'Kanał ×' },
      { id: 'l4-p5', x: 1940, h: 74, kind: 'normal' },
      { id: 'l4-p6', x: 2540, h: 84, kind: 'math', label: 'Kanał ×' },
      { id: 'l4-p7', x: 2940, h: 78, kind: 'math', label: 'Kanał ×' }
    ],
    blocks: [
      { id: 'l4-b1', x: 295, y: 192, kind: 'math' },
      { id: 'l4-b2', x: 1175, y: 188, kind: 'math' },
      { id: 'l4-b3', x: 1450, y: 120, kind: 'brick' },
      { id: 'l4-b4', x: 2135, y: 186, kind: 'math' },
      { id: 'l4-b5', x: 3155, y: 186, kind: 'math' }
    ],
    coins: [
      ...coinRow(130, 358, 3),
      ...coinArc(790, 272, 4, 34, 46),
      ...coinRow(1345, 192, 3),
      ...coinRow(2095, 256, 4),
      ...coinRow(2320, 192, 3),
      ...coinRow(3115, 256, 4)
    ],
    enemies: [
      { x: 580, minX: 550, maxX: 660, speed: 75, type: 'beetle' },
      { x: 1260, minX: 1080, maxX: 1550, speed: 82, type: 'goomba' },
      { x: 2260, minX: 2040, maxX: 2510, speed: 84, type: 'beetle' },
      { x: 3320, minX: 3040, maxX: 3520, speed: 86, type: 'goomba' }
    ],
    goalX: 3650
  },

  // =========================================================================
  // LEVEL 5: Kraina Chmur i Rur (Tabliczka mnożenia do 100)
  // =========================================================================
  {
    number: 5,
    name: 'Kraina Chmur i Rur',
    channelTag: 'Kanał 3-1',
    mathBadge: 'Tabliczka mnożenia do 100',
    mathOps: '×',
    isUnderground: false,
    hazard: 'sky',
    worldWidth: 4040,
    theme: {
      skyTop: '#2563eb',
      skyBottom: '#a5f3fc',
      hillFar: '#e0f2fe',
      hillNear: '#ffffff',
      groundTop: '#facc15',
      groundBody: '#d97706',
      groundBrick: '#b45309',
      pipeLight: '#fef08a',
      pipeMain: '#eab308',
      pipeDark: '#a16207',
      pipeOutline: '#422006',
      hazardColor: '#38bdf8',
      hazardGlow: '#e0f2fe'
    },
    grounds: [
      { x: 0, w: 690 },
      { x: 920, w: 720 },
      { x: 1900, w: 680 },
      { x: 2860, w: 1180 }
    ],
    platforms: [
      { x: 240, y: 306, w: 160 },
      { x: 1120, y: 302, w: 160 },
      { x: 1320, y: 236, w: 150 },
      { x: 2070, y: 300, w: 220 },
      { x: 3070, y: 302, w: 160 },
      { x: 3290, y: 238, w: 160 }
    ],
    movingPlatforms: [
      { x: 750, y: 338, w: 115, axis: 'x', range: 65, speed: 1.5 },
      { x: 1710, y: 328, w: 115, axis: 'x', range: 80, speed: 1.55 },
      { x: 2665, y: 332, w: 115, axis: 'x', range: 85, speed: 1.6 }
    ],
    pipes: [
      { id: 'l5-p1', x: 510, h: 80, kind: 'math', label: 'Złota ×' },
      { id: 'l5-p2', x: 980, h: 72, kind: 'normal' },
      { id: 'l5-p3', x: 1540, h: 82, kind: 'math', label: 'Złota ×' },
      { id: 'l5-p4', x: 1940, h: 74, kind: 'warp', targetX: 2095, targetY: 248, label: 'Chmura' },
      { id: 'l5-p5', x: 2450, h: 82, kind: 'math', label: 'Złota ×' },
      { id: 'l5-p6', x: 2920, h: 78, kind: 'math', label: 'Złota ×' }
    ],
    blocks: [
      { id: 'l5-b1', x: 300, y: 190, kind: 'math' },
      { id: 'l5-b2', x: 1180, y: 186, kind: 'math' },
      { id: 'l5-b3', x: 2210, y: 184, kind: 'math' },
      { id: 'l5-b4', x: 3350, y: 122, kind: 'math' }
    ],
    coins: [
      ...coinRow(130, 355, 3),
      ...coinArc(725, 254, 5, 38, 40),
      ...coinRow(1345, 192, 3),
      ...coinArc(1685, 246, 5, 40, 42),
      ...coinRow(3095, 256, 3),
      ...coinRow(3315, 194, 3)
    ],
    enemies: [
      { x: 390, minX: 210, maxX: 485, speed: 82, type: 'goomba' },
      { x: 1250, minX: 1080, maxX: 1510, speed: 88, type: 'beetle' },
      { x: 2220, minX: 2040, maxX: 2420, speed: 88, type: 'goomba' },
      { x: 3260, minX: 3020, maxX: 3600, speed: 92, type: 'beetle' }
    ],
    goalX: 3740
  },

  // =========================================================================
  // LEVEL 6: Kryształowe Kanały (Proste dzielenie)
  // =========================================================================
  {
    number: 6,
    name: 'Kryształowe Kanały',
    channelTag: 'Kanał 3-2',
    mathBadge: 'Proste dzielenie (÷)',
    mathOps: '÷',
    isUnderground: true,
    hazard: 'water',
    worldWidth: 4140,
    theme: {
      skyTop: '#2e1065',
      skyBottom: '#4c1d95',
      hillFar: '#5b21b6',
      hillNear: '#3b0764',
      groundTop: '#c084fc',
      groundBody: '#581c87',
      groundBrick: '#3b0764',
      pipeLight: '#e9d5ff',
      pipeMain: '#a855f7',
      pipeDark: '#7e22ce',
      pipeOutline: '#2e1065',
      hazardColor: '#7c3aed',
      hazardGlow: '#ddd6fe'
    },
    grounds: [
      { x: 0, w: 720 },
      { x: 940, w: 730 },
      { x: 1910, w: 730 },
      { x: 2910, w: 1230 }
    ],
    platforms: [
      { x: 240, y: 306, w: 160 },
      { x: 1130, y: 302, w: 160 },
      { x: 1340, y: 236, w: 160 },
      { x: 2090, y: 300, w: 180 },
      { x: 3120, y: 302, w: 160 },
      { x: 3350, y: 238, w: 160 }
    ],
    movingPlatforms: [
      { x: 775, y: 338, w: 115, axis: 'x', range: 60, speed: 1.55 },
      { x: 1730, y: 334, w: 115, axis: 'y', range: 50, speed: 1.6 },
      { x: 2720, y: 334, w: 115, axis: 'x', range: 80, speed: 1.65 }
    ],
    pipes: [
      { id: 'l6-p1', x: 520, h: 80, kind: 'math', label: 'Kanał ÷' },
      { id: 'l6-p2', x: 1000, h: 74, kind: 'warp', targetX: 1390, targetY: 184, label: 'Kryształ' },
      { id: 'l6-p3', x: 1570, h: 82, kind: 'math', label: 'Kanał ÷' },
      { id: 'l6-p4', x: 1960, h: 74, kind: 'normal' },
      { id: 'l6-p5', x: 2510, h: 84, kind: 'math', label: 'Kanał ÷' },
      { id: 'l6-p6', x: 2970, h: 78, kind: 'math', label: 'Kanał ÷' }
    ],
    blocks: [
      { id: 'l6-b1', x: 300, y: 190, kind: 'math' },
      { id: 'l6-b2', x: 1190, y: 186, kind: 'math' },
      { id: 'l6-b3', x: 2160, y: 184, kind: 'math' },
      { id: 'l6-b4', x: 3410, y: 122, kind: 'math' }
    ],
    coins: [
      ...coinRow(130, 355, 3),
      ...coinArc(760, 256, 4, 38, 40),
      ...coinRow(1365, 192, 3),
      ...coinRow(2115, 254, 4),
      ...coinArc(2690, 250, 5, 38, 42),
      ...coinRow(3375, 194, 3)
    ],
    enemies: [
      { x: 400, minX: 220, maxX: 495, speed: 86, type: 'beetle' },
      { x: 1270, minX: 1100, maxX: 1540, speed: 92, type: 'goomba' },
      { x: 2260, minX: 2060, maxX: 2480, speed: 94, type: 'beetle' },
      { x: 3320, minX: 3070, maxX: 3680, speed: 96, type: 'beetle' }
    ],
    goalX: 3840
  },

  // =========================================================================
  // LEVEL 7: Lawowy Zamek Mistrza (Wielki Miks + − × ÷)
  // =========================================================================
  {
    number: 7,
    name: 'Lawowy Zamek Mistrza',
    channelTag: 'Finał 4-1',
    mathBadge: 'Wielki Miks (+ − × ÷)',
    mathOps: '+ − × ÷',
    isUnderground: true,
    hazard: 'lava',
    worldWidth: 4320,
    theme: {
      skyTop: '#1c1917',
      skyBottom: '#450a0a',
      hillFar: '#7f1d1d',
      hillNear: '#450a0a',
      groundTop: '#78716c',
      groundBody: '#44403c',
      groundBrick: '#292524',
      pipeLight: '#fda4af',
      pipeMain: '#e11d48',
      pipeDark: '#9f1239',
      pipeOutline: '#4c0519',
      hazardColor: '#ef4444',
      hazardGlow: '#facc15'
    },
    grounds: [
      { x: 0, w: 690 },
      { x: 930, w: 720 },
      { x: 1910, w: 700 },
      { x: 2870, w: 590 },
      { x: 3680, w: 640 }
    ],
    platforms: [
      { x: 240, y: 304, w: 160 },
      { x: 1140, y: 302, w: 160 },
      { x: 1350, y: 236, w: 160 },
      { x: 2090, y: 300, w: 180 },
      { x: 3080, y: 300, w: 170 }
    ],
    movingPlatforms: [
      { x: 755, y: 338, w: 115, axis: 'x', range: 65, speed: 1.65 },
      { x: 1720, y: 332, w: 115, axis: 'x', range: 80, speed: 1.7 },
      { x: 2685, y: 334, w: 115, axis: 'y', range: 50, speed: 1.75 },
      { x: 3515, y: 336, w: 115, axis: 'x', range: 55, speed: 1.65 }
    ],
    pipes: [
      { id: 'l7-p1', x: 500, h: 80, kind: 'math', label: 'Miks!' },
      { id: 'l7-p2', x: 990, h: 74, kind: 'warp', targetX: 1400, targetY: 184, label: 'Skok!' },
      { id: 'l7-p3', x: 1560, h: 84, kind: 'math', label: 'Miks!' },
      { id: 'l7-p4', x: 1960, h: 74, kind: 'normal' },
      { id: 'l7-p5', x: 2480, h: 84, kind: 'math', label: 'Miks!' },
      { id: 'l7-p6', x: 2930, h: 78, kind: 'math', label: 'Miks!' },
      { id: 'l7-p7', x: 3740, h: 82, kind: 'math', label: 'Finał!' }
    ],
    blocks: [
      { id: 'l7-b1', x: 300, y: 188, kind: 'math' },
      { id: 'l7-b2', x: 1200, y: 186, kind: 'math' },
      { id: 'l7-b3', x: 2160, y: 184, kind: 'math' },
      { id: 'l7-b4', x: 3145, y: 184, kind: 'math' }
    ],
    coins: [
      ...coinRow(130, 355, 3),
      ...coinArc(735, 254, 4, 40, 42),
      ...coinRow(1375, 192, 3),
      ...coinArc(1695, 250, 5, 40, 42),
      ...coinRow(2115, 254, 4),
      ...coinRow(3105, 254, 4)
    ],
    enemies: [
      { x: 390, minX: 210, maxX: 475, speed: 92, type: 'beetle' },
      { x: 1270, minX: 1100, maxX: 1530, speed: 96, type: 'goomba' },
      { x: 2260, minX: 2060, maxX: 2450, speed: 98, type: 'beetle' },
      { x: 3210, minX: 3030, maxX: 3420, speed: 100, type: 'beetle' }
    ],
    goalX: 4030
  }
];
