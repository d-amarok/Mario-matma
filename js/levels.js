// 7 handcrafted Super Mario-style pipe & channel levels with progressive math difficulty
// World coordinates: virtual height = 480px, standard ground top = 408px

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
    worldWidth: 3250,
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
      { x: 0, w: 980 },
      { x: 1090, w: 790 },
      { x: 1990, w: 1260 }
    ],
    platforms: [
      { x: 320, y: 312, w: 120 },
      { x: 700, y: 292, w: 120 },
      { x: 1380, y: 296, w: 160 },
      { x: 2220, y: 300, w: 160 },
      { x: 2560, y: 256, w: 120 }
    ],
    movingPlatforms: [],
    pipes: [
      { id: 'l1-p1', x: 520, h: 68, kind: 'normal' },
      { id: 'l1-p2', x: 860, h: 86, kind: 'math', label: 'Kanał +' },
      { id: 'l1-p3', x: 1220, h: 72, kind: 'warp', targetX: 1445, targetY: 240, label: 'Tunel' },
      { id: 'l1-p4', x: 1700, h: 96, kind: 'math', label: 'Kanał +' },
      { id: 'l1-p5', x: 2110, h: 70, kind: 'normal' },
      { id: 'l1-p6', x: 2440, h: 88, kind: 'math', label: 'Kanał +' }
    ],
    blocks: [
      { id: 'l1-b1', x: 360, y: 224, kind: 'math' },
      { id: 'l1-b2', x: 400, y: 224, kind: 'brick' },
      { id: 'l1-b3', x: 1150, y: 292, kind: 'brick' },
      { id: 'l1-b4', x: 1440, y: 204, kind: 'math' },
      { id: 'l1-b5', x: 2280, y: 208, kind: 'math' },
      { id: 'l1-b6', x: 2600, y: 166, kind: 'brick' }
    ],
    coins: [
      ...coinRow(180, 358, 3),
      ...coinArc(490, 250, 4, 34, 38),
      ...coinRow(718, 250, 3),
      ...coinArc(975, 290, 4, 34, 46),
      ...coinRow(1395, 252, 4),
      ...coinArc(1875, 286, 4, 34, 46),
      ...coinRow(2235, 256, 4),
      ...coinRow(2575, 214, 3)
    ],
    enemies: [
      { x: 640, minX: 590, maxX: 830, speed: 58, type: 'goomba' },
      { x: 1540, minX: 1320, maxX: 1670, speed: 62, type: 'goomba' },
      { x: 2320, minX: 2180, maxX: 2410, speed: 65, type: 'goomba' }
    ],
    goalX: 2960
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
    worldWidth: 3450,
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
      { x: 0, w: 820 },
      { x: 940, w: 720 },
      { x: 1790, w: 690 },
      { x: 2610, w: 840 }
    ],
    platforms: [
      { x: 260, y: 310, w: 140 },
      { x: 610, y: 270, w: 120 },
      { x: 1180, y: 295, w: 160 },
      { x: 1960, y: 280, w: 150 },
      { x: 2260, y: 235, w: 140 },
      { x: 2760, y: 300, w: 130 }
    ],
    movingPlatforms: [],
    pipes: [
      { id: 'l2-p1', x: 450, h: 76, kind: 'math', label: 'Kanał −' },
      { id: 'l2-p2', x: 740, h: 66, kind: 'normal' },
      { id: 'l2-p3', x: 1030, h: 86, kind: 'normal' },
      { id: 'l2-p4', x: 1490, h: 94, kind: 'math', label: 'Kanał −' },
      { id: 'l2-p5', x: 1850, h: 72, kind: 'warp', targetX: 2310, targetY: 185, label: 'Skok!' },
      { id: 'l2-p6', x: 2670, h: 86, kind: 'math', label: 'Kanał −' }
    ],
    blocks: [
      { id: 'l2-b1', x: 310, y: 220, kind: 'math' },
      { id: 'l2-b2', x: 650, y: 182, kind: 'brick' },
      { id: 'l2-b3', x: 1240, y: 205, kind: 'math' },
      { id: 'l2-b4', x: 2020, y: 192, kind: 'math' },
      { id: 'l2-b5', x: 2810, y: 210, kind: 'brick' }
    ],
    coins: [
      ...coinRow(150, 358, 3),
      ...coinRow(278, 268, 3),
      ...coinArc(820, 285, 4, 34, 48),
      ...coinRow(1200, 250, 4),
      ...coinArc(1660, 282, 4, 36, 48),
      ...coinRow(2275, 192, 4),
      ...coinArc(2480, 282, 4, 36, 48)
    ],
    enemies: [
      { x: 580, minX: 525, maxX: 720, speed: 68, type: 'beetle' },
      { x: 1290, minX: 1110, maxX: 1460, speed: 72, type: 'goomba' },
      { x: 2100, minX: 1940, maxX: 2430, speed: 75, type: 'beetle' },
      { x: 2880, minX: 2750, maxX: 3060, speed: 70, type: 'goomba' }
    ],
    goalX: 3160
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
    worldWidth: 3650,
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
      { x: 960, w: 660 },
      { x: 1890, w: 660 },
      { x: 2780, w: 870 }
    ],
    platforms: [
      { x: 310, y: 305, w: 140 },
      { x: 1180, y: 295, w: 150 },
      { x: 2050, y: 285, w: 160 },
      { x: 2920, y: 290, w: 150 }
    ],
    movingPlatforms: [
      { x: 755, y: 342, w: 110, axis: 'x', range: 85, speed: 1.3 },
      { x: 1665, y: 332, w: 110, axis: 'x', range: 105, speed: 1.45 },
      { x: 2595, y: 336, w: 110, axis: 'y', range: 52, speed: 1.6 }
    ],
    pipes: [
      { id: 'l3-p1', x: 540, h: 86, kind: 'math', label: 'Kanał ±' },
      { id: 'l3-p2', x: 1040, h: 74, kind: 'normal' },
      { id: 'l3-p3', x: 1460, h: 96, kind: 'math', label: 'Kanał ±' },
      { id: 'l3-p4', x: 1940, h: 78, kind: 'warp', targetX: 2110, targetY: 230, label: 'Rura' },
      { id: 'l3-p5', x: 2410, h: 92, kind: 'math', label: 'Kanał ±' },
      { id: 'l3-p6', x: 2840, h: 74, kind: 'normal' }
    ],
    blocks: [
      { id: 'l3-b1', x: 360, y: 216, kind: 'math' },
      { id: 'l3-b2', x: 1235, y: 204, kind: 'math' },
      { id: 'l3-b3', x: 2110, y: 196, kind: 'math' },
      { id: 'l3-b4', x: 2975, y: 200, kind: 'math' }
    ],
    coins: [
      ...coinRow(160, 358, 3),
      ...coinArc(745, 258, 5, 38, 42),
      ...coinRow(1195, 252, 4),
      ...coinArc(1660, 252, 5, 42, 42),
      ...coinRow(2065, 240, 4),
      ...coinRow(2935, 246, 4)
    ],
    enemies: [
      { x: 420, minX: 250, maxX: 520, speed: 70, type: 'goomba' },
      { x: 1290, minX: 1120, maxX: 1430, speed: 78, type: 'beetle' },
      { x: 2220, minX: 2030, maxX: 2380, speed: 78, type: 'goomba' },
      { x: 3060, minX: 2920, maxX: 3250, speed: 82, type: 'beetle' }
    ],
    goalX: 3360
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
    worldWidth: 3800,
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
      { x: 0, w: 780 },
      { x: 930, w: 720 },
      { x: 1840, w: 740 },
      { x: 2790, w: 1010 }
    ],
    platforms: [
      { x: 270, y: 308, w: 130 },
      { x: 1120, y: 294, w: 150 },
      { x: 1360, y: 236, w: 130 },
      { x: 2040, y: 290, w: 150 },
      { x: 2320, y: 232, w: 130 },
      { x: 3000, y: 288, w: 150 }
    ],
    movingPlatforms: [
      { x: 1685, y: 335, w: 115, axis: 'x', range: 70, speed: 1.5 },
      { x: 2625, y: 330, w: 115, axis: 'y', range: 58, speed: 1.55 }
    ],
    pipes: [
      { id: 'l4-p1', x: 470, h: 82, kind: 'math', label: 'Kanał ×' },
      { id: 'l4-p2', x: 670, h: 102, kind: 'normal' },
      { id: 'l4-p3', x: 990, h: 74, kind: 'warp', targetX: 1410, targetY: 185, label: 'Skok!' },
      { id: 'l4-p4', x: 1540, h: 92, kind: 'math', label: 'Kanał ×' },
      { id: 'l4-p5', x: 1900, h: 76, kind: 'normal' },
      { id: 'l4-p6', x: 2470, h: 94, kind: 'math', label: 'Kanał ×' },
      { id: 'l4-p7', x: 2860, h: 80, kind: 'math', label: 'Kanał ×' }
    ],
    blocks: [
      { id: 'l4-b1', x: 318, y: 218, kind: 'math' },
      { id: 'l4-b2', x: 1175, y: 204, kind: 'math' },
      { id: 'l4-b3', x: 1410, y: 148, kind: 'brick' },
      { id: 'l4-b4', x: 2095, y: 200, kind: 'math' },
      { id: 'l4-b5', x: 3055, y: 198, kind: 'math' }
    ],
    coins: [
      ...coinRow(150, 358, 3),
      ...coinArc(780, 265, 4, 38, 48),
      ...coinRow(1375, 195, 3),
      ...coinRow(2055, 246, 4),
      ...coinRow(2335, 190, 3),
      ...coinRow(3015, 244, 4)
    ],
    enemies: [
      { x: 580, minX: 545, maxX: 650, speed: 75, type: 'beetle' },
      { x: 1240, minX: 1080, maxX: 1510, speed: 82, type: 'goomba' },
      { x: 2210, minX: 1980, maxX: 2440, speed: 84, type: 'beetle' },
      { x: 3200, minX: 2960, maxX: 3400, speed: 86, type: 'goomba' }
    ],
    goalX: 3510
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
    worldWidth: 3900,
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
      { x: 0, w: 680 },
      { x: 910, w: 620 },
      { x: 1790, w: 660 },
      { x: 2740, w: 1160 }
    ],
    platforms: [
      { x: 250, y: 300, w: 140 },
      { x: 1090, y: 286, w: 150 },
      { x: 1320, y: 226, w: 130 },
      { x: 1990, y: 280, w: 150 },
      { x: 2940, y: 295, w: 140 },
      { x: 3180, y: 240, w: 140 }
    ],
    movingPlatforms: [
      { x: 720, y: 332, w: 115, axis: 'x', range: 85, speed: 1.6 },
      { x: 1580, y: 318, w: 115, axis: 'x', range: 95, speed: 1.65 },
      { x: 2515, y: 325, w: 115, axis: 'x', range: 100, speed: 1.7 }
    ],
    pipes: [
      { id: 'l5-p1', x: 490, h: 88, kind: 'math', label: 'Złota ×' },
      { id: 'l5-p2', x: 980, h: 72, kind: 'normal' },
      { id: 'l5-p3', x: 1440, h: 94, kind: 'math', label: 'Złota ×' },
      { id: 'l5-p4', x: 1850, h: 76, kind: 'warp', targetX: 2050, targetY: 225, label: 'Chmura' },
      { id: 'l5-p5', x: 2330, h: 92, kind: 'math', label: 'Złota ×' },
      { id: 'l5-p6', x: 2810, h: 82, kind: 'math', label: 'Złota ×' }
    ],
    blocks: [
      { id: 'l5-b1', x: 300, y: 210, kind: 'math' },
      { id: 'l5-b2', x: 1145, y: 196, kind: 'math' },
      { id: 'l5-b3', x: 2045, y: 190, kind: 'math' },
      { id: 'l5-b4', x: 3230, y: 152, kind: 'math' }
    ],
    coins: [
      ...coinRow(140, 355, 3),
      ...coinArc(710, 250, 5, 38, 42),
      ...coinRow(1335, 185, 3),
      ...coinArc(1570, 238, 5, 40, 44),
      ...coinRow(2955, 252, 3),
      ...coinRow(3195, 198, 3)
    ],
    enemies: [
      { x: 380, minX: 210, maxX: 470, speed: 82, type: 'goomba' },
      { x: 1210, minX: 1060, maxX: 1410, speed: 88, type: 'beetle' },
      { x: 2150, minX: 1950, maxX: 2300, speed: 88, type: 'goomba' },
      { x: 3120, minX: 2900, maxX: 3480, speed: 92, type: 'beetle' }
    ],
    goalX: 3610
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
    worldWidth: 4000,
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
      { x: 930, w: 680 },
      { x: 1840, w: 720 },
      { x: 2820, w: 1180 }
    ],
    platforms: [
      { x: 260, y: 300, w: 140 },
      { x: 1120, y: 288, w: 150 },
      { x: 1360, y: 228, w: 130 },
      { x: 2040, y: 282, w: 160 },
      { x: 3020, y: 290, w: 150 },
      { x: 3270, y: 235, w: 140 }
    ],
    movingPlatforms: [
      { x: 755, y: 332, w: 110, axis: 'x', range: 75, speed: 1.65 },
      { x: 1645, y: 326, w: 110, axis: 'y', range: 60, speed: 1.7 },
      { x: 2610, y: 328, w: 110, axis: 'x', range: 95, speed: 1.75 }
    ],
    pipes: [
      { id: 'l6-p1', x: 510, h: 86, kind: 'math', label: 'Kanał ÷' },
      { id: 'l6-p2', x: 995, h: 74, kind: 'warp', targetX: 1410, targetY: 175, label: 'Kryształ' },
      { id: 'l6-p3', x: 1490, h: 94, kind: 'math', label: 'Kanał ÷' },
      { id: 'l6-p4', x: 1910, h: 78, kind: 'normal' },
      { id: 'l6-p5', x: 2430, h: 94, kind: 'math', label: 'Kanał ÷' },
      { id: 'l6-p6', x: 2890, h: 82, kind: 'math', label: 'Kanał ÷' }
    ],
    blocks: [
      { id: 'l6-b1', x: 310, y: 210, kind: 'math' },
      { id: 'l6-b2', x: 1175, y: 198, kind: 'math' },
      { id: 'l6-b3', x: 2100, y: 192, kind: 'math' },
      { id: 'l6-b4', x: 3320, y: 148, kind: 'math' }
    ],
    coins: [
      ...coinRow(145, 355, 3),
      ...coinArc(745, 252, 4, 38, 42),
      ...coinRow(1375, 186, 3),
      ...coinRow(2060, 238, 4),
      ...coinArc(2600, 246, 5, 38, 42),
      ...coinRow(3285, 192, 3)
    ],
    enemies: [
      { x: 390, minX: 220, maxX: 485, speed: 86, type: 'beetle' },
      { x: 1240, minX: 1090, maxX: 1460, speed: 92, type: 'goomba' },
      { x: 2220, minX: 1995, maxX: 2400, speed: 94, type: 'beetle' },
      { x: 3200, minX: 2980, maxX: 3560, speed: 96, type: 'beetle' }
    ],
    goalX: 3710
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
    worldWidth: 4200,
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
      { x: 0, w: 680 },
      { x: 920, w: 640 },
      { x: 1820, w: 680 },
      { x: 2770, w: 560 },
      { x: 3550, w: 650 }
    ],
    platforms: [
      { x: 250, y: 298, w: 140 },
      { x: 1090, y: 286, w: 150 },
      { x: 1320, y: 226, w: 130 },
      { x: 2010, y: 282, w: 160 },
      { x: 2950, y: 282, w: 150 }
    ],
    movingPlatforms: [
      { x: 725, y: 332, w: 110, axis: 'x', range: 85, speed: 1.75 },
      { x: 1605, y: 326, w: 110, axis: 'x', range: 95, speed: 1.85 },
      { x: 2555, y: 328, w: 110, axis: 'y', range: 60, speed: 1.85 },
      { x: 3375, y: 330, w: 110, axis: 'x', range: 65, speed: 1.75 }
    ],
    pipes: [
      { id: 'l7-p1', x: 490, h: 88, kind: 'math', label: 'Miks!' },
      { id: 'l7-p2', x: 990, h: 76, kind: 'warp', targetX: 1370, targetY: 175, label: 'Skok!' },
      { id: 'l7-p3', x: 1455, h: 96, kind: 'math', label: 'Miks!' },
      { id: 'l7-p4', x: 1890, h: 78, kind: 'normal' },
      { id: 'l7-p5', x: 2380, h: 94, kind: 'math', label: 'Miks!' },
      { id: 'l7-p6', x: 2830, h: 82, kind: 'math', label: 'Miks!' },
      { id: 'l7-p7', x: 3630, h: 88, kind: 'math', label: 'Finał!' }
    ],
    blocks: [
      { id: 'l7-b1', x: 300, y: 208, kind: 'math' },
      { id: 'l7-b2', x: 1145, y: 196, kind: 'math' },
      { id: 'l7-b3', x: 2070, y: 192, kind: 'math' },
      { id: 'l7-b4', x: 3005, y: 192, kind: 'math' }
    ],
    coins: [
      ...coinRow(140, 355, 3),
      ...coinArc(715, 250, 4, 40, 44),
      ...coinRow(1335, 185, 3),
      ...coinArc(1595, 245, 5, 40, 44),
      ...coinRow(2030, 238, 4),
      ...coinRow(2965, 238, 4)
    ],
    enemies: [
      { x: 380, minX: 210, maxX: 465, speed: 92, type: 'beetle' },
      { x: 1210, minX: 1080, maxX: 1425, speed: 96, type: 'goomba' },
      { x: 2180, minX: 1975, maxX: 2350, speed: 98, type: 'beetle' },
      { x: 3140, minX: 2920, maxX: 3290, speed: 100, type: 'beetle' }
    ],
    goalX: 3920
  }
];
