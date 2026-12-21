import { BoardGameProject, BoardTile, SystemConfig, TileType } from '../types/game';

/** Generate perimeter track tiles on an 800x600 canvas */
export function generateTrackTiles(cols = 7, rows = 5): BoardTile[] {
  const tiles: BoardTile[] = [];
  const marginX = 76;
  const marginY = 66;
  const usableW = 800 - marginX * 2;
  const usableH = 600 - marginY * 2;
  const cellW = Math.floor(usableW / cols);
  const cellH = Math.floor(usableH / rows);

  const coords: Array<{ r: number; c: number }> = [];
  // Top row left -> right
  for (let c = 0; c < cols; c++) coords.push({ r: 0, c });
  // Right col top+1 -> bottom
  for (let r = 1; r < rows; r++) coords.push({ r, c: cols - 1 });
  // Bottom row right-1 -> left
  for (let c = cols - 2; c >= 0; c--) coords.push({ r: rows - 1, c });
  // Left col bottom-1 -> top+1
  for (let r = rows - 2; r >= 1; r--) coords.push({ r, c: 0 });

  const defaultPattern: Array<{ type: TileType; label: string; icon: string; color: string }> = [
    { type: 'start', label: '출발항', icon: '🚩', color: '#D1FAE5' },
    { type: 'normal', label: '산호초', icon: '🪸', color: '#FFFFFF' },
    { type: 'reward', label: '보물섬', icon: '💰', color: '#FEF3C7' },
    { type: 'event', label: '운명의 바람', icon: '🎴', color: '#EDE9FE' },
    { type: 'shop', label: '무역항', icon: '🏪', color: '#E0F2FE' },
    { type: 'trap', label: '폭풍우', icon: '⛈️', color: '#FEE2E2' },
    { type: 'reward', label: '황금만', icon: '👑', color: '#FEF3C7' },
    { type: 'normal', label: '등대길', icon: '🗼', color: '#FFFFFF' },
    { type: 'event', label: '해적 출몰', icon: '🏴‍☠️', color: '#EDE9FE' },
    { type: 'shop', label: '조선소', icon: '⚓', color: '#E0F2FE' },
    { type: 'reward', label: '진주해협', icon: '🐚', color: '#FEF3C7' },
    { type: 'normal', label: '안개바다', icon: '🌫️', color: '#FFFFFF' },
    { type: 'trap', label: '소용돌이', icon: '🌀', color: '#FEE2E2' },
    { type: 'event', label: '고대 지도', icon: '🗺️', color: '#EDE9FE' },
    { type: 'reward', label: '향신료 섬', icon: '🌶️', color: '#FEF3C7' },
    { type: 'shop', label: '비밀시장', icon: '💎', color: '#E0F2FE' },
    { type: 'normal', label: '고래해역', icon: '🐋', color: '#FFFFFF' },
    { type: 'trap', label: '암초지대', icon: '🪨', color: '#FEE2E2' },
    { type: 'event', label: '선원의 노래', icon: '🎵', color: '#EDE9FE' },
    { type: 'goal', label: '엘도라도', icon: '🏆', color: '#FFE4E6' },
  ];

  coords.forEach((pt, idx) => {
    const preset = defaultPattern[idx % defaultPattern.length];
    const x = marginX + pt.c * cellW + cellW / 2;
    const y = marginY + pt.r * cellH + cellH / 2;
    tiles.push({
      id: `tile-${idx + 1}`,
      index: idx,
      row: pt.r,
      col: pt.c,
      x,
      y,
      width: cellW - 8,
      height: cellH - 8,
      label: idx === 0 ? '출발항' : preset.label,
      sublabel: idx === 0 ? 'START' : `#${idx + 1}`,
      type: idx === 0 ? 'start' : preset.type,
      color: idx === 0 ? '#D1FAE5' : preset.color,
      icon: idx === 0 ? '🚩' : preset.icon,
      value: preset.type === 'reward' ? 200 : preset.type === 'trap' ? -1 : 0,
    });
  });

  return tiles;
}

/** Generate rectangular grid tiles on 800x600 canvas */
export function generateGridTiles(cols = 6, rows = 5): BoardTile[] {
  const tiles: BoardTile[] = [];
  const padX = 70;
  const padY = 55;
  const cellW = Math.floor((800 - padX * 2) / cols);
  const cellH = Math.floor((600 - padY * 2) / rows);

  let idx = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let type: TileType = 'normal';
      let label = `구역 ${r + 1}-${c + 1}`;
      let icon = '⬜';
      let color = '#FFFFFF';

      if (r === 0 && c === 0) {
        type = 'start';
        label = '던전 입구';
        icon = '🚪';
        color = '#D1FAE5';
      } else if (r === rows - 1 && c === cols - 1) {
        type = 'goal';
        label = '보스 제단';
        icon = '🐉';
        color = '#FFE4E6';
      } else if ((r === 1 && c === 2) || (r === 3 && c === 3) || (r === 2 && c === 1)) {
        type = 'obstacle';
        label = '석벽';
        icon = '⛰️';
        color = '#CBD5E1';
      } else if ((r + c) % 5 === 0) {
        type = 'reward';
        label = '보물 상자';
        icon = '💎';
        color = '#FEF3C7';
      } else if ((r * 3 + c) % 7 === 0) {
        type = 'trap';
        label = '가시 함정';
        icon = '⚡';
        color = '#FEE2E2';
      } else if ((r + c * 2) % 6 === 0) {
        type = 'event';
        label = '수수께끼';
        icon = '🔮';
        color = '#EDE9FE';
      } else if (r === 2 && c === 4) {
        type = 'shop';
        label = '모닥불 상점';
        icon = '🔥';
        color = '#E0F2FE';
      }

      tiles.push({
        id: `grid-${idx + 1}`,
        index: idx,
        row: r,
        col: c,
        x: padX + c * cellW + cellW / 2,
        y: padY + r * cellH + cellH / 2,
        width: cellW - 8,
        height: cellH - 8,
        label,
        sublabel: `${String.fromCharCode(65 + c)}${r + 1}`,
        type,
        color,
        icon,
      });
      idx++;
    }
  }
  return tiles;
}

/** Generate 19-hex (radius 2) or 7-hex (radius 1) axial hex board */
export function generateHexTiles(radius = 2): BoardTile[] {
  const tiles: BoardTile[] = [];
  const hexSize = radius === 2 ? 58 : 78;
  const cx = 400;
  const cy = 300;
  const presets: Array<{ type: TileType; label: string; icon: string; color: string }> = [
    { type: 'goal', label: '중앙 성채', icon: '🏰', color: '#FFE4E6' },
    { type: 'reward', label: '황금 광산', icon: '⛏️', color: '#FEF3C7' },
    { type: 'normal', label: '비옥한 평야', icon: '🌾', color: '#ECFCCB' },
    { type: 'shop', label: '교역 도시', icon: '🏘️', color: '#E0F2FE' },
    { type: 'event', label: '신비의 숲', icon: '🌲', color: '#EDE9FE' },
    { type: 'trap', label: '화산 지대', icon: '🌋', color: '#FEE2E2' },
    { type: 'obstacle', label: '험준한 산맥', icon: '⛰️', color: '#CBD5E1' },
  ];

  let idx = 0;
  for (let q = -radius; q <= radius; q++) {
    const r1 = Math.max(-radius, -q - radius);
    const r2 = Math.min(radius, -q + radius);
    for (let r = r1; r <= r2; r++) {
      // Pointy-top hex to pixel
      const x = cx + hexSize * Math.sqrt(3) * (q + r / 2);
      const y = cy + hexSize * (3 / 2) * r;
      const isCenter = q === 0 && r === 0;
      const isCornerStart = q === -radius && r === radius;

      const preset = isCenter
        ? presets[0]
        : isCornerStart
          ? { type: 'start' as TileType, label: '개척 본부', icon: '🚩', color: '#D1FAE5' }
          : presets[((Math.abs(q * 3 + r * 5) + idx) % (presets.length - 1)) + 1];

      tiles.push({
        id: `hex-${idx + 1}`,
        index: idx,
        q,
        r,
        x: Math.round(x),
        y: Math.round(y),
        width: hexSize * 2,
        height: hexSize * 2,
        label: preset.label,
        sublabel: `(${q},${r})`,
        type: preset.type,
        color: preset.color,
        icon: preset.icon,
      });
      idx++;
    }
  }
  return tiles;
}

const DEFAULT_SYSTEM_TRACK: SystemConfig = {
  minPlayers: 2,
  maxPlayers: 4,
  turnOrder: 'clockwise',
  movementMode: 'dice_track',
  diceCount: 1,
  diceSides: 6,
  startingHandSize: 2,
  resources: [
    { id: 'gold', name: '골드', icon: '🪙', color: '#D97706', startAmount: 500 },
    { id: 'hp', name: '체력', icon: '❤️', color: '#DC2626', startAmount: 5 },
    { id: 'vp', name: '승점(VP)', icon: '⭐', color: '#4F46E5', startAmount: 0 },
  ],
  turnPhases: [
    { id: 'p1', type: 'roll_dice', label: '주사위 굴리기', description: '주사위를 굴려 이동력을 결정합니다.', enabled: true },
    { id: 'p2', type: 'move_piece', label: '말 이동하기', description: '주사위 눈금만큼 보드 위를 이동합니다.', enabled: true },
    { id: 'p3', type: 'resolve_tile', label: '칸 효과 발동', description: '도착한 칸의 자동 규칙을 실행합니다.', enabled: true },
    { id: 'p4', type: 'play_card', label: '카드 사용 / 상점', description: '손패의 카드를 사용하거나 자원을 소비합니다.', enabled: true },
    { id: 'p5', type: 'end_turn', label: '턴 종료', description: '다음 플레이어에게 차례를 넘깁니다.', enabled: true },
  ],
  tileRules: [
    { id: 'r1', trigger: 'pass_start', action: 'gain_resource', resourceId: 'gold', amount: 200, enabled: true, label: '출발항 통과 시 골드 +200' },
    { id: 'r2', trigger: 'reward', action: 'gain_resource', resourceId: 'gold', amount: 250, enabled: true, label: '보상 칸 도착 시 골드 +250' },
    { id: 'r3', trigger: 'event', action: 'draw_card', amount: 1, enabled: true, label: '이벤트 칸 도착 시 카드 1장 뽑기' },
    { id: 'r4', trigger: 'trap', action: 'lose_resource', resourceId: 'hp', amount: 1, enabled: true, label: '함정 칸 도착 시 체력 -1' },
    { id: 'r5', trigger: 'shop', action: 'gain_vp', amount: 1, enabled: true, label: '상점/무역항 방문 시 승점 +1' },
    { id: 'r6', trigger: 'goal', action: 'gain_vp', amount: 3, enabled: true, label: '목표 지점 도착 시 승점 +3' },
  ],
  winCondition: {
    type: 'vp_target',
    targetValue: 10,
    resourceId: 'gold',
    maxRounds: 15,
  },
  customNotes: '각 플레이어는 항해 선장이 되어 황금 항로를 개척합니다. 먼저 승점 10점을 달성하거나 가장 부유한 항해사가 승리합니다!',
};

export const STARTER_TEMPLATES: BoardGameProject[] = [
  {
    id: 'tpl-treasure-voyage',
    name: '황금 항로 대항해',
    tagline: '주사위와 무역 카드로 바다를 지배하는 순환 트랙 보드게임',
    themeColor: '#4F46E5',
    boardType: 'track',
    boardBgColor: '#F8FAFC',
    centerTitle: '황금 항로 대항해',
    centerSubtitle: 'GOLDEN VOYAGE • 2~4인 전략 항해',
    tiles: generateTrackTiles(7, 5),
    decorations: [
      { id: 'dec-1', label: '나침반', icon: '🧭', color: '#4F46E5', x: 222, y: 212, size: 38 },
      { id: 'dec-2', label: '보물 덱', icon: '📦', color: '#D97706', x: 578, y: 212, size: 38 },
    ],
    cards: [
      {
        id: 'card-1',
        title: '순풍의 돛',
        category: 'action',
        cost: 100,
        power: 3,
        icon: '⛵',
        accentColor: '#4F46E5',
        description: '강한 순풍을 타고 즉시 앞으로 3칸 추가 이동합니다.',
        quantity: 3,
        effectType: 'move',
        effectAmount: 3,
      },
      {
        id: 'card-2',
        title: '숨겨진 보물 지도',
        category: 'quest',
        cost: 0,
        power: 5,
        icon: '🗺️',
        accentColor: '#D97706',
        description: '고대 섬의 좌표를 해독해 즉시 골드 +300을 획득합니다.',
        quantity: 3,
        effectType: 'gold',
        effectAmount: 300,
      },
      {
        id: 'card-3',
        title: '황금 왕관 계약',
        category: 'item',
        cost: 200,
        power: 4,
        icon: '👑',
        accentColor: '#E11D48',
        description: '왕실에 특산품을 납품하여 즉시 승점(VP) +2를 얻습니다.',
        quantity: 2,
        effectType: 'vp',
        effectAmount: 2,
      },
      {
        id: 'card-4',
        title: '선박 수리 키트',
        category: 'item',
        cost: 100,
        power: 2,
        icon: '🛠️',
        accentColor: '#059669',
        description: '폭풍우 피해를 복구하여 체력을 +2 회복합니다.',
        quantity: 3,
        effectType: 'hp',
        effectAmount: 2,
      },
      {
        id: 'card-5',
        title: '해적선의 약탈',
        category: 'event',
        cost: 0,
        power: 3,
        icon: '🏴‍☠️',
        accentColor: '#7C3AED',
        description: '뜻밖의 전리품! 카드를 2장 더 뽑습니다.',
        quantity: 2,
        effectType: 'draw',
        effectAmount: 2,
      },
      {
        id: 'card-6',
        title: '전설의 항해사',
        category: 'character',
        cost: 150,
        power: 5,
        icon: '🧭',
        accentColor: '#0284C7',
        description: '숙련된 항해술로 승점(VP) +3을 즉시 획득합니다.',
        quantity: 2,
        effectType: 'vp',
        effectAmount: 3,
      },
    ],
    pieces: [
      { id: 'piece-1', name: '루비 선장', shape: 'meeple', color: '#EF4444', icon: '⚓', quantity: 1, role: 'player' },
      { id: 'piece-2', name: '사파이어 선장', shape: 'meeple', color: '#3B82F6', icon: '⛵', quantity: 1, role: 'player' },
      { id: 'piece-3', name: '에메랄드 선장', shape: 'meeple', color: '#10B981', icon: '🧭', quantity: 1, role: 'player' },
      { id: 'piece-4', name: '골드 선장', shape: 'meeple', color: '#F59E0B', icon: '👑', quantity: 1, role: 'player' },
      { id: 'piece-5', name: '보물 토큰', shape: 'circle', color: '#D97706', icon: '🪙', quantity: 12, role: 'token' },
      { id: 'piece-6', name: '함대 요새', shape: 'shield', color: '#6366F1', icon: '🛡️', quantity: 6, role: 'token' },
    ],
    system: DEFAULT_SYSTEM_TRACK,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'tpl-hex-kingdom',
    name: '헥사 왕국 개척전',
    tagline: '육각(Hex) 지형 위에서 자원을 모으고 성채를 점령하는 전략맵',
    themeColor: '#059669',
    boardType: 'hex',
    boardBgColor: '#F0FDF4',
    centerTitle: '헥사 왕국',
    centerSubtitle: 'HEX KINGDOM',
    tiles: generateHexTiles(2),
    decorations: [],
    cards: [
      {
        id: 'hc-1',
        title: '성채 건설',
        category: 'action',
        cost: 200,
        power: 4,
        icon: '🏰',
        accentColor: '#059669',
        description: '영토에 요새를 세워 승점(VP) +2를 획득합니다.',
        quantity: 4,
        effectType: 'vp',
        effectAmount: 2,
      },
      {
        id: 'hc-2',
        title: '풍년의 축복',
        category: 'event',
        cost: 0,
        power: 3,
        icon: '🌾',
        accentColor: '#D97706',
        description: '수확이 넘쳐나 골드 +250을 즉시 얻습니다.',
        quantity: 4,
        effectType: 'gold',
        effectAmount: 250,
      },
      {
        id: 'hc-3',
        title: '정찰 기사단',
        category: 'character',
        cost: 100,
        power: 3,
        icon: '🛡️',
        accentColor: '#4F46E5',
        description: '정찰을 통해 새 전략 카드 2장을 뽑습니다.',
        quantity: 3,
        effectType: 'draw',
        effectAmount: 2,
      },
    ],
    pieces: [
      { id: 'hp-1', name: '붉은 영주', shape: 'shield', color: '#DC2626', icon: '⚔️', quantity: 1, role: 'player' },
      { id: 'hp-2', name: '푸른 영주', shape: 'shield', color: '#2563EB', icon: '🛡️', quantity: 1, role: 'player' },
      { id: 'hp-3', name: '초록 영주', shape: 'shield', color: '#059669', icon: '🏹', quantity: 1, role: 'player' },
      { id: 'hp-4', name: '개척 마커', shape: 'gem', color: '#7C3AED', icon: '💎', quantity: 10, role: 'token' },
    ],
    system: {
      ...DEFAULT_SYSTEM_TRACK,
      movementMode: 'dice_free',
      diceCount: 2,
      diceSides: 6,
      winCondition: { type: 'vp_target', targetValue: 12, resourceId: 'gold', maxRounds: 20 },
      customNotes: '육각 지형을 점령하고 중앙 성채를 차지하세요. 2개의 주사위 합으로 행동력을 얻습니다.',
    },
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'tpl-dungeon-grid',
    name: '미궁 던전 탐험대',
    tagline: '사각 그리드 던전을 돌파해 보스 제단에 도달하는 탐험 보드게임',
    themeColor: '#E11D48',
    boardType: 'grid',
    boardBgColor: '#FFF1F2',
    centerTitle: '미궁 던전',
    centerSubtitle: 'DUNGEON CRAWLER',
    tiles: generateGridTiles(6, 5),
    decorations: [],
    cards: [
      {
        id: 'dc-1',
        title: '화염구 주문',
        category: 'action',
        cost: 100,
        power: 5,
        icon: '🔥',
        accentColor: '#DC2626',
        description: '강력한 마법으로 장애물을 돌파하고 승점 +2를 얻습니다.',
        quantity: 3,
        effectType: 'vp',
        effectAmount: 2,
      },
      {
        id: 'dc-2',
        title: '치유의 물약',
        category: 'item',
        cost: 50,
        power: 2,
        icon: '🧪',
        accentColor: '#059669',
        description: '체력을 +2 회복합니다.',
        quantity: 4,
        effectType: 'hp',
        effectAmount: 2,
      },
      {
        id: 'dc-3',
        title: '신속의 장화',
        category: 'item',
        cost: 80,
        power: 3,
        icon: '🥾',
        accentColor: '#4F46E5',
        description: '즉시 2칸 더 전진합니다.',
        quantity: 3,
        effectType: 'move',
        effectAmount: 2,
      },
    ],
    pieces: [
      { id: 'dp-1', name: '용사', shape: 'meeple', color: '#E11D48', icon: '⚔️', quantity: 1, role: 'player' },
      { id: 'dp-2', name: '마법사', shape: 'meeple', color: '#7C3AED', icon: '🔮', quantity: 1, role: 'player' },
      { id: 'dp-3', name: '도적', shape: 'meeple', color: '#059669', icon: '🗡️', quantity: 1, role: 'player' },
      { id: 'dp-4', name: '드래곤 보스', shape: 'star', color: '#1E293B', icon: '🐉', quantity: 1, role: 'boss' },
    ],
    system: {
      ...DEFAULT_SYSTEM_TRACK,
      winCondition: { type: 'reach_goal', targetValue: 1, resourceId: 'gold', maxRounds: 15 },
      customNotes: '던전 입구에서 출발해 함정과 석벽을 피해 보스 제단에 가장 먼저 도달하는 영웅이 승리합니다!',
    },
    updatedAt: new Date().toISOString(),
  },
];

export function createBlankProject(): BoardGameProject {
  return {
    id: `proj-${Date.now()}`,
    name: '나만의 새 보드게임',
    tagline: '클릭만으로 보드와 규칙을 완성하는 커스텀 게임',
    themeColor: '#4F46E5',
    boardType: 'track',
    boardBgColor: '#FFFFFF',
    centerTitle: 'MY BOARD GAME',
    centerSubtitle: 'CUSTOM STUDIO EDITION',
    tiles: generateTrackTiles(5, 4),
    decorations: [],
    cards: [
      {
        id: 'blank-c1',
        title: '행운의 카드',
        category: 'action',
        cost: 0,
        power: 2,
        icon: '✨',
        accentColor: '#4F46E5',
        description: '즉시 골드 +200을 획득합니다.',
        quantity: 4,
        effectType: 'gold',
        effectAmount: 200,
      },
      {
        id: 'blank-c2',
        title: '보너스 승점',
        category: 'quest',
        cost: 100,
        power: 3,
        icon: '⭐',
        accentColor: '#D97706',
        description: '승점(VP) +2를 얻습니다.',
        quantity: 3,
        effectType: 'vp',
        effectAmount: 2,
      },
    ],
    pieces: [
      { id: 'bp-1', name: '플레이어 1', shape: 'meeple', color: '#4F46E5', icon: '1', quantity: 1, role: 'player' },
      { id: 'bp-2', name: '플레이어 2', shape: 'meeple', color: '#EC4899', icon: '2', quantity: 1, role: 'player' },
      { id: 'bp-3', name: '토큰', shape: 'circle', color: '#10B981', icon: '★', quantity: 8, role: 'token' },
    ],
    system: DEFAULT_SYSTEM_TRACK,
    updatedAt: new Date().toISOString(),
  };
}
