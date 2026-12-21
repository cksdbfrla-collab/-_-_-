export type StudioTab = 'board' | 'cards' | 'system' | 'playtest' | 'print';

export type BoardType = 'track' | 'grid' | 'hex';

export type TileType =
  | 'start'
  | 'normal'
  | 'reward'
  | 'event'
  | 'trap'
  | 'shop'
  | 'goal'
  | 'obstacle';

export interface BoardTile {
  id: string;
  index: number;
  label: string;
  sublabel?: string;
  type: TileType;
  color: string;
  icon: string;
  value?: number;
  // Position in logical 800x600 board coordinates (center of tile)
  x: number;
  y: number;
  width: number;
  height: number;
  row?: number;
  col?: number;
  q?: number;
  r?: number;
}

export interface BoardDecoration {
  id: string;
  label: string;
  icon: string;
  color: string;
  x: number;
  y: number;
  size: number;
}

export type CardCategory = 'action' | 'item' | 'event' | 'character' | 'quest';

export type CardEffectType = 'gold' | 'vp' | 'hp' | 'move' | 'draw' | 'none';

export interface GameCard {
  id: string;
  title: string;
  category: CardCategory;
  cost: number;
  power: number;
  icon: string;
  accentColor: string;
  description: string;
  quantity: number;
  effectType: CardEffectType;
  effectAmount: number;
}

export type PieceShape = 'meeple' | 'circle' | 'shield' | 'star' | 'gem';

export interface GamePiece {
  id: string;
  name: string;
  shape: PieceShape;
  color: string;
  icon: string;
  quantity: number;
  role: 'player' | 'token' | 'boss';
}

export interface GameResource {
  id: string;
  name: string;
  icon: string;
  color: string;
  startAmount: number;
}

export type PhaseType =
  | 'roll_dice'
  | 'move_piece'
  | 'resolve_tile'
  | 'draw_card'
  | 'play_card'
  | 'trade_shop'
  | 'end_turn';

export interface TurnPhase {
  id: string;
  type: PhaseType;
  label: string;
  description: string;
  enabled: boolean;
}

export type RuleTrigger = TileType | 'pass_start';

export type RuleActionType =
  | 'gain_resource'
  | 'lose_resource'
  | 'gain_vp'
  | 'draw_card'
  | 'extra_turn'
  | 'move_steps';

export interface TileRule {
  id: string;
  trigger: RuleTrigger;
  action: RuleActionType;
  resourceId?: string;
  amount: number;
  enabled: boolean;
  label: string;
}

export type WinConditionType =
  | 'vp_target'
  | 'resource_target'
  | 'reach_goal'
  | 'max_rounds'
  | 'last_standing';

export interface WinCondition {
  type: WinConditionType;
  targetValue: number;
  resourceId?: string;
  maxRounds: number;
}

export interface SystemConfig {
  minPlayers: number;
  maxPlayers: number;
  turnOrder: 'clockwise' | 'rotate_first' | 'simultaneous';
  movementMode: 'dice_track' | 'dice_free' | 'card_move' | 'free_sandbox';
  diceCount: number;
  diceSides: 4 | 6 | 8 | 10 | 12;
  startingHandSize: number;
  resources: GameResource[];
  turnPhases: TurnPhase[];
  tileRules: TileRule[];
  winCondition: WinCondition;
  customNotes: string;
}

export interface BoardGameProject {
  id: string;
  name: string;
  tagline: string;
  themeColor: string;
  boardType: BoardType;
  boardBgColor: string;
  centerTitle: string;
  centerSubtitle: string;
  tiles: BoardTile[];
  decorations: BoardDecoration[];
  cards: GameCard[];
  pieces: GamePiece[];
  system: SystemConfig;
  updatedAt: string;
}

export const TILE_TYPE_META: Record<
  TileType,
  { label: string; color: string; bg: string; icon: string; desc: string }
> = {
  start: {
    label: '출발',
    color: '#059669',
    bg: '#D1FAE5',
    icon: '🚩',
    desc: '게임 시작 지점',
  },
  normal: {
    label: '일반',
    color: '#475569',
    bg: '#FFFFFF',
    icon: '⬜',
    desc: '기본 이동 칸',
  },
  reward: {
    label: '보상',
    color: '#D97706',
    bg: '#FEF3C7',
    icon: '💰',
    desc: '자원/점수 획득',
  },
  event: {
    label: '이벤트',
    color: '#7C3AED',
    bg: '#EDE9FE',
    icon: '🎴',
    desc: '카드 뽑기/특수 사건',
  },
  trap: {
    label: '함정',
    color: '#DC2626',
    bg: '#FEE2E2',
    icon: '⚡',
    desc: '피해/패널티 발생',
  },
  shop: {
    label: '상점',
    color: '#0284C7',
    bg: '#E0F2FE',
    icon: '🏪',
    desc: '아이템/업그레이드',
  },
  goal: {
    label: '목표',
    color: '#E11D48',
    bg: '#FFE4E6',
    icon: '👑',
    desc: '결승점/승리 거점',
  },
  obstacle: {
    label: '장애물',
    color: '#334155',
    bg: '#CBD5E1',
    icon: '⛰️',
    desc: '이동 불가 지형',
  },
};

export const CARD_CATEGORY_META: Record<
  CardCategory,
  { label: string; color: string; bg: string }
> = {
  action: { label: '액션', color: '#4F46E5', bg: '#EEF2FF' },
  item: { label: '아이템', color: '#0284C7', bg: '#E0F2FE' },
  event: { label: '이벤트', color: '#9333EA', bg: '#F3E8FF' },
  character: { label: '캐릭터', color: '#059669', bg: '#D1FAE5' },
  quest: { label: '퀘스트', color: '#D97706', bg: '#FEF3C7' },
};
