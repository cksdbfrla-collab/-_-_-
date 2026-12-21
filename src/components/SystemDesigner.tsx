import React from 'react';
import {
  Dices,
  Trophy,
  Zap,
  Users,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  BookOpen,
  Play,
  Printer,
  Sparkles,
  CheckCircle2,
  Coins,
} from 'lucide-react';
import {
  BoardGameProject,
  GameResource,
  RuleActionType,
  RuleTrigger,
  SystemConfig,
  TileRule,
  WinConditionType,
} from '../types/game';
import { describeTriggerLabel, describeWinCondition } from '../utils/exportUtils';

interface SystemDesignerProps {
  project: BoardGameProject;
  onChange: (updated: BoardGameProject) => void;
  onNavigateTab: (tab: 'playtest' | 'print') => void;
}

const RESOURCE_PRESETS: Array<Omit<GameResource, 'id'>> = [
  { name: '행동력', icon: '⚡', color: '#4F46E5', startAmount: 3 },
  { name: '마나', icon: '💧', color: '#0284C7', startAmount: 5 },
  { name: '식량', icon: '🌾', color: '#65A30D', startAmount: 4 },
  { name: '명성', icon: '🏅', color: '#EA580C', startAmount: 0 },
];

const SYSTEM_RECIPES: Array<{
  id: string;
  name: string;
  desc: string;
  badge: string;
  apply: (sys: SystemConfig) => SystemConfig;
}> = [
  {
    id: 'economy',
    name: '경제·자산 경쟁형',
    desc: '출발 통과 월급 + 보상 골드 축적, 먼저 골드 1,500 달성 시 승리',
    badge: '부루마블형',
    apply: (sys) => ({
      ...sys,
      diceCount: 2,
      diceSides: 6,
      movementMode: 'dice_track',
      winCondition: { type: 'resource_target', targetValue: 1500, resourceId: 'gold', maxRounds: 15 },
      tileRules: [
        { id: 'eco-1', trigger: 'pass_start', action: 'gain_resource', resourceId: 'gold', amount: 300, enabled: true, label: '출발 통과 시 월급 골드 +300' },
        { id: 'eco-2', trigger: 'reward', action: 'gain_resource', resourceId: 'gold', amount: 250, enabled: true, label: '보상 칸 도착 시 골드 +250' },
        { id: 'eco-3', trigger: 'trap', action: 'lose_resource', resourceId: 'gold', amount: 150, enabled: true, label: '함정 칸 도착 시 세금 골드 -150' },
        { id: 'eco-4', trigger: 'event', action: 'draw_card', amount: 1, enabled: true, label: '이벤트 칸 도착 시 카드 1장 뽑기' },
        { id: 'eco-5', trigger: 'shop', action: 'gain_vp', amount: 2, enabled: true, label: '상점 투자 시 승점 +2' },
      ],
    }),
  },
  {
    id: 'race',
    name: '던전 돌파·레이스형',
    desc: '1D6 주사위로 전진해 목표(👑) 칸에 가장 먼저 도달하면 즉시 승리',
    badge: '탐험/레이스',
    apply: (sys) => ({
      ...sys,
      diceCount: 1,
      diceSides: 6,
      movementMode: 'dice_track',
      winCondition: { type: 'reach_goal', targetValue: 1, resourceId: 'gold', maxRounds: 20 },
      tileRules: [
        { id: 'rc-1', trigger: 'reward', action: 'move_steps', amount: 2, enabled: true, label: '보상 칸 도착 시 2칸 추가 전진' },
        { id: 'rc-2', trigger: 'trap', action: 'lose_resource', resourceId: 'hp', amount: 1, enabled: true, label: '함정 칸 도착 시 체력 -1' },
        { id: 'rc-3', trigger: 'event', action: 'draw_card', amount: 1, enabled: true, label: '이벤트 칸 도착 시 카드 1장 뽑기' },
        { id: 'rc-4', trigger: 'shop', action: 'gain_resource', resourceId: 'hp', amount: 1, enabled: true, label: '휴식 상점 도착 시 체력 +1' },
      ],
    }),
  },
  {
    id: 'euro',
    name: '전략 승점(VP) 경쟁형',
    desc: '10라운드 동안 상점·목표·카드로 승점(VP)을 모아 최고 점수 승리',
    badge: '전략 유로',
    apply: (sys) => ({
      ...sys,
      diceCount: 2,
      diceSides: 6,
      movementMode: 'dice_free',
      winCondition: { type: 'max_rounds', targetValue: 10, resourceId: 'vp', maxRounds: 10 },
      tileRules: [
        { id: 'eu-1', trigger: 'reward', action: 'gain_resource', resourceId: 'gold', amount: 200, enabled: true, label: '자원지 도착 시 골드 +200' },
        { id: 'eu-2', trigger: 'shop', action: 'gain_vp', amount: 2, enabled: true, label: '도시 도착 시 승점 +2' },
        { id: 'eu-3', trigger: 'goal', action: 'gain_vp', amount: 3, enabled: true, label: '중앙 성채 도착 시 승점 +3' },
        { id: 'eu-4', trigger: 'event', action: 'draw_card', amount: 1, enabled: true, label: '사건 지대 도착 시 전략 카드 +1' },
      ],
    }),
  },
  {
    id: 'survival',
    name: '서바이벌 생존형',
    desc: '함정이 가득한 보드에서 체력을 지키며 최후의 1인이 될 때까지 생존',
    badge: '서바이벌',
    apply: (sys) => ({
      ...sys,
      diceCount: 1,
      diceSides: 8,
      movementMode: 'dice_track',
      winCondition: { type: 'last_standing', targetValue: 1, resourceId: 'hp', maxRounds: 20 },
      tileRules: [
        { id: 'sv-1', trigger: 'trap', action: 'lose_resource', resourceId: 'hp', amount: 2, enabled: true, label: '치명적 함정 도착 시 체력 -2' },
        { id: 'sv-2', trigger: 'shop', action: 'gain_resource', resourceId: 'hp', amount: 1, enabled: true, label: '보급소 도착 시 체력 +1 회복' },
        { id: 'sv-3', trigger: 'event', action: 'draw_card', amount: 1, enabled: true, label: '이벤트 칸 도착 시 생존 카드 +1' },
        { id: 'sv-4', trigger: 'reward', action: 'gain_vp', amount: 1, enabled: true, label: '보급 상자 발견 시 승점 +1' },
      ],
    }),
  },
];

export const SystemDesigner: React.FC<SystemDesignerProps> = ({
  project,
  onChange,
  onNavigateTab,
}) => {
  const { system } = project;

  const updateSystem = (patch: Partial<SystemConfig>) => {
    onChange({
      ...project,
      system: { ...system, ...patch },
    });
  };

  const togglePhase = (id: string) => {
    updateSystem({
      turnPhases: system.turnPhases.map((p) =>
        p.id === id ? { ...p, enabled: !p.enabled } : p
      ),
    });
  };

  const movePhase = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= system.turnPhases.length) return;
    const next = [...system.turnPhases];
    [next[idx], next[target]] = [next[target], next[idx]];
    updateSystem({ turnPhases: next });
  };

  const updateRule = (id: string, patch: Partial<TileRule>) => {
    updateSystem({
      tileRules: system.tileRules.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    });
  };

  const addRule = () => {
    const newRule: TileRule = {
      id: `rule-${Date.now()}`,
      trigger: 'reward',
      action: 'gain_resource',
      resourceId: system.resources[0]?.id || 'gold',
      amount: 100,
      enabled: true,
      label: '새 자동 규칙',
    };
    updateSystem({ tileRules: [...system.tileRules, newRule] });
  };

  const deleteRule = (id: string) => {
    updateSystem({ tileRules: system.tileRules.filter((r) => r.id !== id) });
  };

  const addPresetResource = (preset: Omit<GameResource, 'id'>) => {
    if (system.resources.some((r) => r.name === preset.name)) return;
    const next: GameResource = {
      ...preset,
      id: `res-${Date.now()}-${Math.floor(Math.random() * 100)}`,
    };
    updateSystem({ resources: [...system.resources, next] });
  };

  const updateResource = (id: string, patch: Partial<GameResource>) => {
    updateSystem({
      resources: system.resources.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    });
  };

  const removeResource = (id: string) => {
    if (system.resources.length <= 1) return;
    updateSystem({ resources: system.resources.filter((r) => r.id !== id) });
  };

  const actionLabelText = (rule: TileRule) => {
    const res = system.resources.find((r) => r.id === rule.resourceId);
    const resName = res ? res.name : '골드';
    switch (rule.action) {
      case 'gain_resource':
        return `${resName} +${rule.amount}`;
      case 'lose_resource':
        return `${resName} -${rule.amount}`;
      case 'gain_vp':
        return `승점(VP) +${rule.amount}`;
      case 'draw_card':
        return `카드 ${rule.amount}장 뽑기`;
      case 'extra_turn':
        return `추가 턴 1회`;
      case 'move_steps':
        return `${rule.amount}칸 추가 이동`;
      default:
        return '';
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-1 overflow-hidden">
      {/* Left Sidebar: 1-Click Mechanic Recipes */}
      <aside className="flex w-72 shrink-0 flex-col border-r border-slate-200 bg-white overflow-y-auto p-4">
        <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-indigo-600 mb-1">
          <Sparkles className="h-4 w-4" />
          원클릭 시스템 레시피
        </div>
        <p className="text-[11px] text-slate-500 mb-4 leading-relaxed">
          원하는 보드게임 장르를 클릭하면 턴 구조·자동 규칙·승리 조건이 한 번에 세팅됩니다.
        </p>

        <div className="space-y-2.5">
          {SYSTEM_RECIPES.map((recipe) => (
            <button
              key={recipe.id}
              type="button"
              onClick={() => updateSystem(recipe.apply(system))}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-3 text-left transition hover:border-indigo-400 hover:bg-indigo-50/50 hover:shadow-xs group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-900 group-hover:text-indigo-700">
                  {recipe.name}
                </span>
                <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-indigo-600 border border-indigo-100">
                  {recipe.badge}
                </span>
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500 leading-snug">
                {recipe.desc}
              </p>
            </button>
          ))}
        </div>

        <div className="mt-6 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-4 text-white shadow-md">
          <div className="text-xs font-extrabold">클릭으로 완성한 규칙, 바로 플레이!</div>
          <p className="mt-1 text-[11px] text-indigo-100 leading-relaxed">
            여기서 클릭해 설정한 주사위, 칸 효과, 승리 조건은 <strong>테스트 플레이</strong> 탭에서 자동으로 동작합니다.
          </p>
          <button
            type="button"
            onClick={() => onNavigateTab('playtest')}
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-white py-2 text-xs font-extrabold text-indigo-700 hover:bg-indigo-50 transition"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            지금 테스트 플레이 해보기
          </button>
        </div>
      </aside>

      {/* Center Scrollable Modular Click-Builder */}
      <main className="flex-1 overflow-y-auto canvas-dot-grid p-6">
        <div className="mx-auto max-w-4xl space-y-6 pb-10">
          {/* Header Banner */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-xs">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                클릭형 보드게임 시스템 설계기
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                코딩 없이 버튼을 클릭해 플레이어·주사위·턴 순서·칸 자동 규칙·승리 조건을 완성하세요.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700">
                활성 규칙 {system.tileRules.filter((r) => r.enabled).length}개 연동 중
              </span>
            </div>
          </div>

          {/* 1. Players, Movement & Dice */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-5">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Users className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">1. 인원 · 이동 방식 · 주사위</h3>
                <p className="text-[11px] text-slate-500">게임의 기본 뼈대를 클릭해 선택하세요.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Player Count */}
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                <div className="text-xs font-bold text-slate-700 mb-2">최대 플레이어 수</div>
                <div className="flex gap-1.5">
                  {[2, 3, 4, 5, 6].map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => updateSystem({ maxPlayers: cnt })}
                      className={`flex-1 rounded-lg py-2 text-xs font-extrabold transition ${
                        system.maxPlayers === cnt
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {cnt}인
                    </button>
                  ))}
                </div>
              </div>

              {/* Starting Hand */}
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                <div className="text-xs font-bold text-slate-700 mb-2">시작 손패 카드 수</div>
                <div className="flex gap-1.5">
                  {[0, 1, 2, 3, 4, 5].map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => updateSystem({ startingHandSize: cnt })}
                      className={`flex-1 rounded-lg py-2 text-xs font-extrabold transition ${
                        system.startingHandSize === cnt
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {cnt}장
                    </button>
                  ))}
                </div>
              </div>

              {/* Dice Config */}
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-2">
                  <Dices className="h-3.5 w-3.5 text-indigo-600" />
                  주사위 종류 (클릭 선택)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { count: 1, sides: 6 as const, label: '1D6 (기본)' },
                    { count: 2, sides: 6 as const, label: '2D6 (더블)' },
                    { count: 1, sides: 4 as const, label: '1D4' },
                    { count: 1, sides: 8 as const, label: '1D8' },
                    { count: 1, sides: 10 as const, label: '1D10' },
                    { count: 1, sides: 12 as const, label: '1D12' },
                  ].map((d) => {
                    const active = system.diceCount === d.count && system.diceSides === d.sides;
                    return (
                      <button
                        key={d.label}
                        type="button"
                        onClick={() => updateSystem({ diceCount: d.count, diceSides: d.sides })}
                        className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                          active
                            ? 'bg-indigo-600 text-white shadow-xs'
                            : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        🎲 {d.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Movement Mode */}
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                <div className="text-xs font-bold text-slate-700 mb-2">말 이동 방식</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: 'dice_track' as const, label: '주사위 순서 이동' },
                    { id: 'dice_free' as const, label: '주사위 + 클릭 이동' },
                    { id: 'card_move' as const, label: '카드 중심 이동' },
                    { id: 'free_sandbox' as const, label: '자유 배치(샌드박스)' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => updateSystem({ movementMode: m.id })}
                      className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                        system.movementMode === m.id
                          ? 'bg-indigo-600 text-white'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 2. Resources */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <Coins className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">2. 게임 자원(스탯) 시스템</h3>
                  <p className="text-[11px] text-slate-500">플레이어가 보유할 초기 자원과 수치를 설정합니다.</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {RESOURCE_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => addPresetResource(preset)}
                    className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:border-indigo-300 hover:bg-indigo-50"
                  >
                    <Plus className="h-3 w-3" />
                    {preset.icon} {preset.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-[repeat(auto-fit,minmax(175px,1fr))] gap-3">
              {system.resources.map((res) => (
                <div
                  key={res.id}
                  className="flex flex-col gap-2 overflow-hidden rounded-xl border border-slate-200 bg-slate-50/50 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <span className="text-lg shrink-0">{res.icon}</span>
                      <input
                        type="text"
                        value={res.name}
                        onChange={(e) => updateResource(res.id, { name: e.target.value })}
                        className="w-full min-w-0 bg-transparent text-xs font-extrabold text-slate-900 focus:outline-none focus:underline"
                      />
                    </div>
                    {system.resources.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeResource(res.id)}
                        className="shrink-0 rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-500"
                        title="자원 삭제"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-slate-200/70 pt-2">
                    <span className="whitespace-nowrap text-[11px] font-semibold text-slate-500">
                      시작 수량
                    </span>
                    <input
                      type="number"
                      value={res.startAmount}
                      onChange={(e) =>
                        updateResource(res.id, { startAmount: Number(e.target.value) })
                      }
                      className="w-20 min-w-0 rounded-lg border border-slate-200 bg-white px-2 py-1 text-right text-xs font-extrabold text-slate-900"
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 3. Turn Phases Flow Builder */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">3. 턴 진행 단계 (클릭 ON/OFF & 순서)</h3>
                <p className="text-[11px] text-slate-500">한 차례 동안 진행할 페이즈 블록을 켜거나 순서를 바꾸세요.</p>
              </div>
            </div>

            <div className="space-y-2">
              {system.turnPhases.map((phase, idx) => (
                <div
                  key={phase.id}
                  className={`flex items-center justify-between gap-3 rounded-xl border p-3 transition ${
                    phase.enabled
                      ? 'border-indigo-200 bg-indigo-50/40'
                      : 'border-slate-200 bg-slate-50 opacity-60'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => togglePhase(phase.id)}
                    className="flex flex-1 items-center gap-3 text-left"
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                        phase.enabled
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div>
                      <div className="text-xs font-extrabold text-slate-900">{phase.label}</div>
                      <div className="text-[11px] text-slate-500">{phase.description}</div>
                    </div>
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => movePhase(idx, -1)}
                      disabled={idx === 0}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-white disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => movePhase(idx, 1)}
                      disabled={idx === system.turnPhases.length - 1}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-white disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => togglePhase(phase.id)}
                      className={`ml-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold ${
                        phase.enabled
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {phase.enabled ? 'ON' : 'OFF'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 4. WHEN-THEN Click Rule Builder */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                  <Zap className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    4. 칸·이벤트 자동 규칙 빌더 (WHEN → THEN)
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    특정 칸에 도착하거나 출발을 통과할 때 자동 발동할 규칙을 클릭해서 조립하세요.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={addRule}
                className="flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700 transition"
              >
                <Plus className="h-3.5 w-3.5" />
                규칙 블록 추가
              </button>
            </div>

            <div className="space-y-2.5">
              {system.tileRules.map((rule) => (
                <div
                  key={rule.id}
                  className={`flex flex-wrap items-center gap-2 rounded-xl border p-3 transition ${
                    rule.enabled
                      ? 'border-slate-200 bg-slate-50/70'
                      : 'border-slate-100 bg-slate-50 opacity-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={rule.enabled}
                    onChange={(e) => updateRule(rule.id, { enabled: e.target.checked })}
                    className="h-4 w-4 accent-indigo-600 rounded"
                  />
                  <span className="rounded-md bg-violet-100 px-2 py-0.5 text-[10px] font-extrabold text-violet-700">
                    WHEN
                  </span>
                  <select
                    value={rule.trigger}
                    onChange={(e) =>
                      updateRule(rule.id, { trigger: e.target.value as RuleTrigger })
                    }
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800"
                  >
                    <option value="pass_start">🚩 출발 칸 통과</option>
                    <option value="reward">💰 보상 칸 도착</option>
                    <option value="event">🎴 이벤트 칸 도착</option>
                    <option value="trap">⚡ 함정 칸 도착</option>
                    <option value="shop">🏪 상점 칸 도착</option>
                    <option value="goal">👑 목표 칸 도착</option>
                    <option value="normal">⬜ 일반 칸 도착</option>
                  </select>

                  <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700">
                    THEN
                  </span>
                  <select
                    value={rule.action}
                    onChange={(e) =>
                      updateRule(rule.id, { action: e.target.value as RuleActionType })
                    }
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800"
                  >
                    <option value="gain_resource">자원 획득 (+)</option>
                    <option value="lose_resource">자원 감소 (-)</option>
                    <option value="gain_vp">승점(VP) 획득</option>
                    <option value="draw_card">카드 뽑기</option>
                    <option value="move_steps">추가 이동</option>
                    <option value="extra_turn">추가 턴 1회</option>
                  </select>

                  {(rule.action === 'gain_resource' || rule.action === 'lose_resource') && (
                    <select
                      value={rule.resourceId || system.resources[0]?.id}
                      onChange={(e) => updateRule(rule.id, { resourceId: e.target.value })}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-bold text-slate-800"
                    >
                      {system.resources.map((res) => (
                        <option key={res.id} value={res.id}>
                          {res.icon} {res.name}
                        </option>
                      ))}
                    </select>
                  )}

                  {rule.action !== 'extra_turn' && (
                    <input
                      type="number"
                      min={1}
                      value={rule.amount}
                      onChange={(e) =>
                        updateRule(rule.id, { amount: Math.max(1, Number(e.target.value)) })
                      }
                      className="w-20 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-extrabold text-slate-900"
                    />
                  )}

                  <button
                    type="button"
                    onClick={() => deleteRule(rule.id)}
                    className="ml-auto rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500"
                    title="규칙 삭제"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* 5. Victory Condition */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                <Trophy className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">5. 승리 조건 선택</h3>
                <p className="text-[11px] text-slate-500">누가 언제 게임에서 승리할지 클릭해 결정합니다.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {(
                [
                  { id: 'vp_target', title: '목표 승점(VP) 도달', icon: '⭐', desc: '지정 승점에 가장 먼저 도달' },
                  { id: 'resource_target', title: '목표 자원 모으기', icon: '🪙', desc: '골드 등 목표 자원량 달성' },
                  { id: 'reach_goal', title: '목표(👑) 칸 도착', icon: '👑', desc: '결승/보스 칸 최초 도달' },
                  { id: 'max_rounds', title: '지정 라운드 최고점', icon: '⏳', desc: 'N라운드 후 최고 승점 승리' },
                  { id: 'last_standing', title: '최후의 생존자', icon: '❤️', desc: '상대 체력을 모두 소진시킴' },
                ] as Array<{ id: WinConditionType; title: string; icon: string; desc: string }>
              ).map((wc) => {
                const active = system.winCondition.type === wc.id;
                return (
                  <button
                    key={wc.id}
                    type="button"
                    onClick={() =>
                      updateSystem({
                        winCondition: { ...system.winCondition, type: wc.id },
                      })
                    }
                    className={`rounded-xl border p-3 text-left transition ${
                      active
                        ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-lg">{wc.icon}</div>
                    <div className="mt-1 text-xs font-extrabold text-slate-900">{wc.title}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{wc.desc}</div>
                  </button>
                );
              })}
            </div>

            {/* Target Value Controls */}
            <div className="flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 p-3.5 border border-slate-100">
              {system.winCondition.type === 'vp_target' && (
                <>
                  <span className="text-xs font-bold text-slate-700">목표 승점(VP):</span>
                  <input
                    type="number"
                    min={1}
                    value={system.winCondition.targetValue}
                    onChange={(e) =>
                      updateSystem({
                        winCondition: {
                          ...system.winCondition,
                          targetValue: Math.max(1, Number(e.target.value)),
                        },
                      })
                    }
                    className="w-24 rounded-lg border border-slate-200 bg-white px-3 py-1 text-sm font-extrabold"
                  />
                  <span className="text-xs text-slate-500">점 도달 시 승리</span>
                </>
              )}
              {system.winCondition.type === 'resource_target' && (
                <>
                  <span className="text-xs font-bold text-slate-700">목표 자원:</span>
                  <select
                    value={system.winCondition.resourceId || system.resources[0]?.id}
                    onChange={(e) =>
                      updateSystem({
                        winCondition: { ...system.winCondition, resourceId: e.target.value },
                      })
                    }
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold"
                  >
                    {system.resources.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.icon} {r.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={1}
                    step={100}
                    value={system.winCondition.targetValue}
                    onChange={(e) =>
                      updateSystem({
                        winCondition: {
                          ...system.winCondition,
                          targetValue: Math.max(1, Number(e.target.value)),
                        },
                      })
                    }
                    className="w-28 rounded-lg border border-slate-200 bg-white px-3 py-1 text-sm font-extrabold"
                  />
                  <span className="text-xs text-slate-500">이상 달성 시 승리</span>
                </>
              )}
              {system.winCondition.type === 'max_rounds' && (
                <>
                  <span className="text-xs font-bold text-slate-700">총 라운드 수:</span>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={system.winCondition.maxRounds}
                    onChange={(e) =>
                      updateSystem({
                        winCondition: {
                          ...system.winCondition,
                          maxRounds: Math.max(1, Number(e.target.value)),
                        },
                      })
                    }
                    className="w-24 rounded-lg border border-slate-200 bg-white px-3 py-1 text-sm font-extrabold"
                  />
                  <span className="text-xs text-slate-500">라운드 종료 후 최고 VP 플레이어 승리</span>
                </>
              )}
              {(system.winCondition.type === 'reach_goal' ||
                system.winCondition.type === 'last_standing') && (
                <span className="text-xs font-semibold text-indigo-700">
                  ✓ {describeWinCondition(project)}
                </span>
              )}
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-500">추가 하우스 룰 / 세계관 메모 (규칙서에 자동 인쇄)</label>
              <textarea
                rows={2}
                value={system.customNotes}
                onChange={(e) => updateSystem({ customNotes: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </section>
        </div>
      </main>

      {/* Right Live Auto-Generated Rulebook */}
      <aside className="flex w-84 shrink-0 flex-col border-l border-slate-200 bg-white overflow-y-auto p-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-indigo-600" />
            <span className="text-xs font-extrabold text-slate-900">자동 생성 규칙서 미리보기</span>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('print')}
            className="flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-200"
          >
            <Printer className="h-3 w-3" />
            인쇄
          </button>
        </div>

        <div className="mt-4 space-y-4 text-xs text-slate-700">
          <div className="rounded-2xl bg-slate-50 p-3.5 border border-slate-100">
            <div className="text-sm font-extrabold text-slate-900">{project.name}</div>
            <p className="mt-1 text-[11px] text-slate-500">{project.tagline}</p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              <span className="rounded-md bg-white px-2 py-0.5 text-[10px] font-bold border border-slate-200">
                👥 {system.minPlayers}~{system.maxPlayers}인
              </span>
              <span className="rounded-md bg-white px-2 py-0.5 text-[10px] font-bold border border-slate-200">
                🎲 {system.diceCount}D{system.diceSides}
              </span>
              <span className="rounded-md bg-white px-2 py-0.5 text-[10px] font-bold border border-slate-200">
                🎴 카드 {project.cards.reduce((s, c) => s + c.quantity, 0)}장
              </span>
            </div>
          </div>

          <div>
            <h4 className="font-extrabold text-slate-900 mb-1.5">1. 초기 세팅</h4>
            <ul className="list-disc pl-4 space-y-1 text-[11px] text-slate-600">
              <li>각 플레이어는 말을 출발 칸에 놓습니다.</li>
              <li>시작 손패로 카드를 {system.startingHandSize}장씩 받습니다.</li>
              <li>
                시작 자원:{' '}
                {system.resources.map((r) => `${r.icon}${r.name} ${r.startAmount}`).join(', ')}
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-extrabold text-slate-900 mb-1.5">2. 턴 진행 순서</h4>
            <ol className="list-decimal pl-4 space-y-1 text-[11px] text-slate-600">
              {system.turnPhases
                .filter((p) => p.enabled)
                .map((p) => (
                  <li key={p.id}>
                    <strong className="text-slate-800">{p.label}</strong> — {p.description}
                  </li>
                ))}
            </ol>
          </div>

          <div>
            <h4 className="font-extrabold text-slate-900 mb-1.5">3. 보드 칸 효과</h4>
            <ul className="space-y-1.5 text-[11px]">
              {system.tileRules
                .filter((r) => r.enabled)
                .map((r) => (
                  <li
                    key={r.id}
                    className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5 border border-slate-100"
                  >
                    <span className="font-semibold text-slate-700">
                      {describeTriggerLabel(r.trigger)}
                    </span>
                    <span className="font-extrabold text-indigo-700">
                      {actionLabelText(r)}
                    </span>
                  </li>
                ))}
            </ul>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
            <h4 className="font-extrabold text-amber-900 mb-1">🏆 승리 조건</h4>
            <p className="text-[11px] text-amber-800 leading-relaxed">
              {describeWinCondition(project)}
            </p>
          </div>

          {system.customNotes && (
            <div className="text-[11px] text-slate-500 italic border-t border-slate-100 pt-3">
              “{system.customNotes}”
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
