import React, { useState } from 'react';
import { Plus, Trash2, Copy, Layers, Shield } from 'lucide-react';
import {
  BoardGameProject,
  CARD_CATEGORY_META,
  CardCategory,
  CardEffectType,
  GameCard,
  GamePiece,
  PieceShape,
} from '../types/game';
import { CardVisual, PieceVisual } from './CardVisual';

interface CardsPiecesStudioProps {
  project: BoardGameProject;
  onChange: (updated: BoardGameProject) => void;
}

const ACCENT_COLORS = [
  '#4F46E5', '#0284C7', '#059669', '#D97706', '#DC2626',
  '#E11D48', '#7C3AED', '#0F172A', '#EC4899', '#14B8A6',
];

const CARD_ICONS = [
  '⛵', '🗺️', '👑', '🛠️', '🏴‍☠️', '🧭', '🔥', '🧪',
  '⚔️', '🛡️', '💎', '🪙', '⚡', '🐉', '🏰', '✨',
  '🎲', '🏹', '📜', '🗝️',
];

export const CardsPiecesStudio: React.FC<CardsPiecesStudioProps> = ({
  project,
  onChange,
}) => {
  const [subTab, setSubTab] = useState<'cards' | 'pieces'>('cards');
  const [selectedCardId, setSelectedCardId] = useState<string | null>(
    project.cards[0]?.id ?? null
  );
  const [selectedPieceId, setSelectedPieceId] = useState<string | null>(
    project.pieces[0]?.id ?? null
  );

  const selectedCard = project.cards.find((c) => c.id === selectedCardId) || project.cards[0] || null;
  const selectedPiece = project.pieces.find((p) => p.id === selectedPieceId) || project.pieces[0] || null;

  const totalDeckCount = project.cards.reduce((sum, c) => sum + c.quantity, 0);

  const updateCard = (id: string, patch: Partial<GameCard>) => {
    onChange({
      ...project,
      cards: project.cards.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    });
  };

  const addCard = () => {
    const newCard: GameCard = {
      id: `card-${Date.now()}`,
      title: '새 액션 카드',
      category: 'action',
      cost: 100,
      power: 3,
      icon: '✨',
      accentColor: '#4F46E5',
      description: '이 카드를 사용하면 즉시 승점(VP) +1을 획득합니다.',
      quantity: 2,
      effectType: 'vp',
      effectAmount: 1,
    };
    onChange({ ...project, cards: [...project.cards, newCard] });
    setSelectedCardId(newCard.id);
  };

  const duplicateCard = (card: GameCard) => {
    const copy: GameCard = {
      ...card,
      id: `card-${Date.now()}`,
      title: `${card.title} (복사)`,
    };
    onChange({ ...project, cards: [...project.cards, copy] });
    setSelectedCardId(copy.id);
  };

  const deleteCard = (id: string) => {
    const remaining = project.cards.filter((c) => c.id !== id);
    onChange({ ...project, cards: remaining });
    setSelectedCardId(remaining[0]?.id ?? null);
  };

  const updatePiece = (id: string, patch: Partial<GamePiece>) => {
    onChange({
      ...project,
      pieces: project.pieces.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    });
  };

  const addPiece = () => {
    const newPiece: GamePiece = {
      id: `piece-${Date.now()}`,
      name: `새 말 ${project.pieces.length + 1}`,
      shape: 'meeple',
      color: ACCENT_COLORS[project.pieces.length % ACCENT_COLORS.length],
      icon: '★',
      quantity: 1,
      role: 'player',
    };
    onChange({ ...project, pieces: [...project.pieces, newPiece] });
    setSelectedPieceId(newPiece.id);
  };

  const deletePiece = (id: string) => {
    const remaining = project.pieces.filter((p) => p.id !== id);
    onChange({ ...project, pieces: remaining });
    setSelectedPieceId(remaining[0]?.id ?? null);
  };

  return (
    <div className="flex h-full min-h-0 flex-1 overflow-hidden">
      {/* Left Sidebar: Deck / Pieces List */}
      <aside className="flex w-76 shrink-0 flex-col border-r border-slate-200 bg-white">
        <div className="border-b border-slate-100 p-3">
          <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setSubTab('cards')}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold transition ${
                subTab === 'cards'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              카드 덱 ({totalDeckCount})
            </button>
            <button
              type="button"
              onClick={() => setSubTab('pieces')}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold transition ${
                subTab === 'pieces'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Shield className="h-3.5 w-3.5" />
              말 & 토큰 ({project.pieces.length})
            </button>
          </div>
        </div>

        {subTab === 'cards' ? (
          <>
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-100">
              <span className="text-[11px] font-bold text-slate-400">
                카드 종류 {project.cards.length}종 • 총 {totalDeckCount}장
              </span>
              <button
                type="button"
                onClick={addCard}
                className="flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-indigo-700 transition"
              >
                <Plus className="h-3.5 w-3.5" />
                카드 추가
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {project.cards.map((card) => {
                const active = selectedCard?.id === card.id;
                const cat = CARD_CATEGORY_META[card.category];
                return (
                  <div
                    key={card.id}
                    onClick={() => setSelectedCardId(card.id)}
                    className={`flex items-center gap-3 rounded-xl border p-2.5 cursor-pointer transition ${
                      active
                        ? 'border-indigo-600 bg-indigo-50/60 shadow-xs'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xl"
                      style={{ backgroundColor: `${card.accentColor}1A` }}
                    >
                      {card.icon}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate text-xs font-extrabold text-slate-900">
                          {card.title}
                        </span>
                        <span className="text-[10px] font-bold text-slate-400">
                          ×{card.quantity}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-1.5">
                        <span
                          className="rounded-md px-1.5 py-0.5 text-[10px] font-bold"
                          style={{ backgroundColor: cat.bg, color: cat.color }}
                        >
                          {cat.label}
                        </span>
                        <span className="text-[10px] font-semibold text-slate-500">
                          비용 {card.cost} · ★{card.power}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-100">
              <span className="text-[11px] font-bold text-slate-400">
                컴포넌트 {project.pieces.length}종
              </span>
              <button
                type="button"
                onClick={addPiece}
                className="flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-indigo-700 transition"
              >
                <Plus className="h-3.5 w-3.5" />
                말/토큰 추가
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {project.pieces.map((piece) => {
                const active = selectedPiece?.id === piece.id;
                return (
                  <div
                    key={piece.id}
                    onClick={() => setSelectedPieceId(piece.id)}
                    className={`flex items-center gap-3 rounded-xl border p-2.5 cursor-pointer transition ${
                      active
                        ? 'border-indigo-600 bg-indigo-50/60'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <PieceVisual piece={piece} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-extrabold text-slate-900">
                        {piece.name}
                      </div>
                      <div className="text-[10px] font-semibold text-slate-500">
                        {piece.role === 'player' ? '플레이어 말' : piece.role === 'boss' ? '보스 말' : '토큰'} · ×{piece.quantity}개
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </aside>

      {/* Center Preview Stage */}
      <main className="flex flex-1 flex-col items-center justify-center overflow-auto canvas-dot-grid p-8">
        {subTab === 'cards' ? (
          selectedCard ? (
            <div className="flex flex-col items-center gap-6">
              <div className="scale-110">
                <CardVisual card={selectedCard} />
              </div>

              <div className="flex items-center gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => duplicateCard(selectedCard)}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50"
                >
                  <Copy className="h-3.5 w-3.5" />
                  카드 복제
                </button>
                <button
                  type="button"
                  onClick={() => deleteCard(selectedCard.id)}
                  className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-xs font-bold text-rose-600 shadow-xs hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  삭제
                </button>
              </div>

              {/* Mini Gallery Strip */}
              <div className="mt-2 max-w-2xl">
                <div className="mb-2 text-center text-[11px] font-bold text-slate-400">
                  전체 덱 미리보기 (인쇄 시 A4 3×3 포커 규격 자동 배치)
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  {project.cards.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedCardId(c.id)}
                      className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                        selectedCard.id === c.id
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span>{c.icon}</span>
                      <span>{c.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={addCard}
              className="rounded-2xl border-2 border-dashed border-slate-300 bg-white px-8 py-6 text-sm font-bold text-slate-500 hover:border-indigo-400 hover:text-indigo-600"
            >
              + 첫 번째 카드 만들기
            </button>
          )
        ) : selectedPiece ? (
          <div className="flex flex-col items-center gap-6">
            <div className="flex h-56 w-56 flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white shadow-lg">
              <div className="scale-150">
                <PieceVisual piece={selectedPiece} size="lg" />
              </div>
              <div className="mt-8 text-sm font-extrabold text-slate-900">
                {selectedPiece.name}
              </div>
              <div className="text-xs font-medium text-slate-400">
                수량 ×{selectedPiece.quantity}개
              </div>
            </div>
            <button
              type="button"
              onClick={() => deletePiece(selectedPiece.id)}
              className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              컴포넌트 삭제
            </button>
          </div>
        ) : null}
      </main>

      {/* Right Inspector */}
      <aside className="flex w-80 shrink-0 flex-col border-l border-slate-200 bg-white overflow-y-auto p-4">
        {subTab === 'cards' && selectedCard ? (
          <div className="space-y-4">
            <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              카드 속성 편집
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-500">카드 이름</label>
              <input
                type="text"
                value={selectedCard.title}
                onChange={(e) => updateCard(selectedCard.id, { title: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1.5">카테고리</label>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(CARD_CATEGORY_META) as CardCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() =>
                      updateCard(selectedCard.id, {
                        category: cat,
                        accentColor: CARD_CATEGORY_META[cat].color,
                      })
                    }
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                      selectedCard.category === cat
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {CARD_CATEGORY_META[cat].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[11px] font-bold text-slate-500">비용</label>
                <input
                  type="number"
                  min={0}
                  step={50}
                  value={selectedCard.cost}
                  onChange={(e) => updateCard(selectedCard.id, { cost: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-bold"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-500">파워(★)</label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={selectedCard.power}
                  onChange={(e) => updateCard(selectedCard.id, { power: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-bold"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-500">덱 장수</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={selectedCard.quantity}
                  onChange={(e) =>
                    updateCard(selectedCard.id, { quantity: Math.max(1, Number(e.target.value)) })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-bold"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-500">카드 설명 텍스트</label>
              <textarea
                rows={3}
                value={selectedCard.description}
                onChange={(e) => updateCard(selectedCard.id, { description: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            {/* Automatic Playtest Effect */}
            <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-3 space-y-2.5">
              <div className="text-[11px] font-extrabold text-indigo-900">
                ⚡ 테스트 플레이 자동 효과 (클릭 설정)
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'gold', label: '골드 +' },
                    { id: 'vp', label: '승점 +' },
                    { id: 'hp', label: '체력 +' },
                    { id: 'move', label: '이동 +' },
                    { id: 'draw', label: '드로우 +' },
                    { id: 'none', label: '자유효과' },
                  ] as Array<{ id: CardEffectType; label: string }>
                ).map((eff) => (
                  <button
                    key={eff.id}
                    type="button"
                    onClick={() => updateCard(selectedCard.id, { effectType: eff.id })}
                    className={`rounded-lg py-1.5 text-[11px] font-bold transition ${
                      selectedCard.effectType === eff.id
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {eff.label}
                  </button>
                ))}
              </div>
              {selectedCard.effectType !== 'none' && (
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-[11px] font-semibold text-indigo-900">효과 수치</span>
                  <input
                    type="number"
                    min={1}
                    value={selectedCard.effectAmount}
                    onChange={(e) =>
                      updateCard(selectedCard.id, { effectAmount: Number(e.target.value) })
                    }
                    className="w-24 rounded-lg border border-indigo-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-900"
                  />
                </div>
              )}
            </div>

            {/* Color & Icon */}
            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1.5">강조 색상</label>
              <div className="flex flex-wrap gap-1.5">
                {ACCENT_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => updateCard(selectedCard.id, { accentColor: hex })}
                    className={`h-6 w-6 rounded-full border-2 transition ${
                      selectedCard.accentColor === hex ? 'border-slate-900 scale-110' : 'border-white shadow-xs'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1.5">일러스트 아이콘</label>
              <div className="grid grid-cols-5 gap-1.5">
                {CARD_ICONS.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => updateCard(selectedCard.id, { icon })}
                    className={`flex h-9 items-center justify-center rounded-lg border text-lg ${
                      selectedCard.icon === icon
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-slate-100 bg-slate-50 hover:bg-slate-100'
                    }`}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : subTab === 'pieces' && selectedPiece ? (
          <div className="space-y-4">
            <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              말 & 토큰 편집
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-500">이름</label>
              <input
                type="text"
                value={selectedPiece.name}
                onChange={(e) => updatePiece(selectedPiece.id, { name: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1.5">역할</label>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'player', label: '플레이어 말' },
                    { id: 'token', label: '자원 토큰' },
                    { id: 'boss', label: '보스/NPC' },
                  ] as const
                ).map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => updatePiece(selectedPiece.id, { role: r.id })}
                    className={`rounded-lg py-1.5 text-[11px] font-bold ${
                      selectedPiece.role === r.id
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1.5">모양</label>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'meeple', label: '미플' },
                    { id: 'circle', label: '원형 토큰' },
                    { id: 'shield', label: '방패' },
                    { id: 'gem', label: '보석' },
                    { id: 'star', label: '스퀘어' },
                  ] as Array<{ id: PieceShape; label: string }>
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => updatePiece(selectedPiece.id, { shape: s.id })}
                    className={`rounded-lg py-1.5 text-[11px] font-bold ${
                      selectedPiece.shape === s.id
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-500">수량</label>
              <input
                type="number"
                min={1}
                max={30}
                value={selectedPiece.quantity}
                onChange={(e) =>
                  updatePiece(selectedPiece.id, { quantity: Math.max(1, Number(e.target.value)) })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-1.5 text-sm font-bold"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1.5">색상</label>
              <div className="flex flex-wrap gap-2">
                {ACCENT_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => updatePiece(selectedPiece.id, { color: hex })}
                    className={`h-7 w-7 rounded-full border-2 ${
                      selectedPiece.color === hex ? 'border-slate-900 scale-110' : 'border-white'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1.5">심볼</label>
              <div className="grid grid-cols-5 gap-1.5">
                {['⚓', '⛵', '🧭', '👑', '⚔️', '🛡️', '🔮', '🗡️', '🐉', '🪙', '💎', '★', '1', '2', '3'].map(
                  (ic) => (
                    <button
                      key={ic}
                      type="button"
                      onClick={() => updatePiece(selectedPiece.id, { icon: ic })}
                      className={`flex h-9 items-center justify-center rounded-lg border text-base font-bold ${
                        selectedPiece.icon === ic
                          ? 'border-indigo-600 bg-indigo-50'
                          : 'border-slate-100 bg-slate-50'
                      }`}
                    >
                      {ic}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        ) : null}
      </aside>
    </div>
  );
};
