import React from 'react';
import { CARD_CATEGORY_META, GameCard, GamePiece } from '../types/game';

interface CardVisualProps {
  card: GameCard;
  compact?: boolean;
  selected?: boolean;
  onClick?: () => void;
  actionLabel?: string;
  onAction?: () => void;
}

export const CardVisual: React.FC<CardVisualProps> = ({
  card,
  compact = false,
  selected = false,
  onClick,
  actionLabel,
  onAction,
}) => {
  const catMeta = CARD_CATEGORY_META[card.category];

  return (
    <div
      onClick={onClick}
      className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl bg-white transition-all ${
        onClick ? 'cursor-pointer' : ''
      } ${
        selected
          ? 'ring-2 ring-indigo-600 shadow-lg scale-[1.01]'
          : 'border border-slate-200 shadow-sm hover:shadow-md'
      } ${compact ? 'w-[172px] h-[238px] p-2.5' : 'w-[228px] h-[316px] p-3.5'}`}
    >
      {/* Top Color Accent Ribbon */}
      <div
        className="absolute inset-x-0 top-0 h-2"
        style={{ backgroundColor: card.accentColor }}
      />

      {/* Header: Category + Cost */}
      <div className="mt-1 flex items-center justify-between gap-1">
        <span
          className="rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide"
          style={{ backgroundColor: catMeta.bg, color: catMeta.color }}
        >
          {catMeta.label}
        </span>
        <div className="flex items-center gap-1">
          {card.cost > 0 && (
            <span className="flex items-center gap-0.5 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 border border-amber-200">
              🪙 {card.cost}
            </span>
          )}
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-900 px-1.5 text-[10px] font-extrabold text-white">
            ★{card.power}
          </span>
        </div>
      </div>

      {/* Center Art Window */}
      <div
        className={`relative my-2 flex flex-1 flex-col items-center justify-center rounded-xl border border-slate-100 ${
          compact ? 'min-h-[76px]' : 'min-h-[115px]'
        }`}
        style={{
          background: `radial-gradient(circle at 50% 35%, ${card.accentColor}22, ${card.accentColor}08 70%)`,
        }}
      >
        <span className={compact ? 'text-4xl' : 'text-5xl'}>{card.icon}</span>
      </div>

      {/* Title & Description */}
      <div>
        <h4
          className={`font-extrabold text-slate-900 truncate ${
            compact ? 'text-xs' : 'text-sm'
          }`}
        >
          {card.title}
        </h4>
        <p
          className={`mt-1 text-slate-600 leading-snug ${
            compact ? 'text-[10px] line-clamp-3' : 'text-[11px] line-clamp-3'
          }`}
        >
          {card.description}
        </p>
      </div>

      {/* Footer / Effect Badge */}
      <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-1.5">
        <span className="text-[10px] font-semibold text-slate-400">
          ×{card.quantity}장
        </span>
        {actionLabel && onAction ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onAction();
            }}
            className="rounded-lg bg-indigo-600 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-indigo-700 transition"
          >
            {actionLabel}
          </button>
        ) : (
          <span
            className="rounded-md px-1.5 py-0.5 text-[10px] font-bold"
            style={{ backgroundColor: `${card.accentColor}15`, color: card.accentColor }}
          >
            {card.effectType === 'gold' && `골드 +${card.effectAmount}`}
            {card.effectType === 'vp' && `승점 +${card.effectAmount}`}
            {card.effectType === 'hp' && `체력 +${card.effectAmount}`}
            {card.effectType === 'move' && `이동 +${card.effectAmount}`}
            {card.effectType === 'draw' && `드로우 +${card.effectAmount}`}
            {card.effectType === 'none' && '자유 효과'}
          </span>
        )}
      </div>
    </div>
  );
};

export const PieceVisual: React.FC<{ piece: GamePiece; size?: 'sm' | 'md' | 'lg' }> = ({
  piece,
  size = 'md',
}) => {
  const dim = size === 'sm' ? 'h-9 w-9 text-base' : size === 'lg' ? 'h-16 w-16 text-2xl' : 'h-12 w-12 text-xl';
  const radiusClass =
    piece.shape === 'circle'
      ? 'rounded-full'
      : piece.shape === 'shield'
        ? 'rounded-t-xl rounded-b-[2rem]'
        : piece.shape === 'gem'
          ? 'rounded-xl rotate-45'
          : piece.shape === 'star'
            ? 'rounded-2xl'
            : 'rounded-t-full rounded-b-lg';

  return (
    <div
      className={`inline-flex items-center justify-center font-bold text-white shadow-md border-2 border-white ${dim} ${radiusClass}`}
      style={{ backgroundColor: piece.color }}
    >
      <span className={piece.shape === 'gem' ? '-rotate-45' : ''}>{piece.icon}</span>
    </div>
  );
};
