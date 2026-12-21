import React, { useRef, useState } from 'react';
import {
  MousePointer2,
  Paintbrush,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Download,
  Grid3X3,
  Hexagon,
  Square,
  Sparkles,
} from 'lucide-react';
import {
  BoardGameProject,
  BoardTile,
  BoardType,
  TILE_TYPE_META,
  TileType,
} from '../types/game';
import {
  generateGridTiles,
  generateHexTiles,
  generateTrackTiles,
} from '../data/templates';
import { BoardSvg } from './BoardSvg';
import { exportSvgElementToPng, exportSvgElementToSvg } from '../utils/exportUtils';

interface BoardEditorProps {
  project: BoardGameProject;
  onChange: (updated: BoardGameProject) => void;
}

const TILE_ICONS = [
  '🚩', '💰', '💎', '🎴', '⚡', '🏪', '👑', '⛰️',
  '🏰', '⛵', '⚓', '🗺️', '🔥', '🧪', '🐉', '🌲',
  '🌾', '⛏️', '🌋', '🌀', '🏴‍☠️', '🛡️', '⚔️', '⭐',
];

const TILE_COLORS = [
  '#FFFFFF', '#F8FAFC', '#D1FAE5', '#FEF3C7', '#EDE9FE',
  '#FEE2E2', '#E0F2FE', '#FFE4E6', '#ECFCCB', '#CBD5E1',
];

const BOARD_BG_COLORS = [
  { name: '스노우', hex: '#F8FAFC' },
  { name: '퓨어 화이트', hex: '#FFFFFF' },
  { name: '포레스트 민트', hex: '#F0FDF4' },
  { name: '로즈 페이퍼', hex: '#FFF1F2' },
  { name: '웜 샌드', hex: '#FFFBEB' },
  { name: '스카이 블루', hex: '#F0F9FF' },
];

export const BoardEditor: React.FC<BoardEditorProps> = ({ project, onChange }) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [tool, setTool] = useState<'select' | 'paint'>('select');
  const [paintType, setPaintType] = useState<TileType>('reward');
  const [selectedTileId, setSelectedTileId] = useState<string | null>(
    project.tiles[0]?.id ?? null
  );
  const [zoom, setZoom] = useState<number>(1);

  const selectedTile = project.tiles.find((t) => t.id === selectedTileId) || null;

  const updateTile = (tileId: string, patch: Partial<BoardTile>) => {
    onChange({
      ...project,
      tiles: project.tiles.map((t) => (t.id === tileId ? { ...t, ...patch } : t)),
    });
  };

  const handleTileClick = (tile: BoardTile) => {
    if (tool === 'paint') {
      const meta = TILE_TYPE_META[paintType];
      updateTile(tile.id, {
        type: paintType,
        color: meta.bg,
        icon: meta.icon,
        label: paintType === 'start' ? '출발' : paintType === 'goal' ? '목표' : tile.label,
      });
      setSelectedTileId(tile.id);
    } else {
      setSelectedTileId(tile.id);
    }
  };

  const handleBoardTypeChange = (boardType: BoardType) => {
    let nextTiles: BoardTile[];
    if (boardType === 'track') nextTiles = generateTrackTiles(7, 5);
    else if (boardType === 'grid') nextTiles = generateGridTiles(6, 5);
    else nextTiles = generateHexTiles(2);

    onChange({
      ...project,
      boardType,
      tiles: nextTiles,
    });
    setSelectedTileId(nextTiles[0]?.id ?? null);
  };

  const applyBoardSizePreset = (preset: string) => {
    let nextTiles: BoardTile[] = project.tiles;
    if (project.boardType === 'track') {
      nextTiles = preset === 'compact' ? generateTrackTiles(5, 4) : generateTrackTiles(7, 5);
    } else if (project.boardType === 'grid') {
      nextTiles = preset === 'compact' ? generateGridTiles(5, 4) : generateGridTiles(6, 5);
    } else {
      nextTiles = preset === 'compact' ? generateHexTiles(1) : generateHexTiles(2);
    }
    onChange({ ...project, tiles: nextTiles });
    setSelectedTileId(nextTiles[0]?.id ?? null);
  };

  return (
    <div className="flex h-full min-h-0 flex-1 overflow-hidden">
      {/* Left Sidebar: Tools & Board Layout */}
      <aside className="flex w-72 shrink-0 flex-col border-r border-slate-200 bg-white overflow-y-auto">
        <div className="border-b border-slate-100 p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
            편집 도구
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setTool('select')}
              className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                tool === 'select'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <MousePointer2 className="h-3.5 w-3.5" />
              칸 선택
            </button>
            <button
              type="button"
              onClick={() => setTool('paint')}
              className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                tool === 'paint'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Paintbrush className="h-3.5 w-3.5" />
              타입 칠하기
            </button>
          </div>
        </div>

        {/* Paint Brush Tile Types */}
        <div className="border-b border-slate-100 p-4">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              칸 타입 브러시
            </span>
            {tool === 'paint' && (
              <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-600">
                클릭하여 칠하기
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {(Object.keys(TILE_TYPE_META) as TileType[]).map((typeKey) => {
              const meta = TILE_TYPE_META[typeKey];
              const active = tool === 'paint' && paintType === typeKey;
              return (
                <button
                  key={typeKey}
                  type="button"
                  onClick={() => {
                    setPaintType(typeKey);
                    setTool('paint');
                  }}
                  className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-xs font-semibold transition ${
                    active
                      ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 ring-1 ring-indigo-600'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-sm"
                    style={{ backgroundColor: meta.bg }}
                  >
                    {meta.icon}
                  </span>
                  <span className="truncate">{meta.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Board Layout Type */}
        <div className="border-b border-slate-100 p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
            보드판 구조
          </div>
          <div className="grid grid-cols-3 gap-1.5 mb-3">
            {[
              { id: 'track' as BoardType, label: '트랙형', icon: Square },
              { id: 'grid' as BoardType, label: '그리드', icon: Grid3X3 },
              { id: 'hex' as BoardType, label: '육각맵', icon: Hexagon },
            ].map((b) => {
              const Icon = b.icon;
              const active = project.boardType === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => handleBoardTypeChange(b.id)}
                  className={`flex flex-col items-center gap-1 rounded-xl border py-2.5 text-xs font-bold transition ${
                    active
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {b.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => applyBoardSizePreset('compact')}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
            >
              컴팩트 크기
            </button>
            <button
              type="button"
              onClick={() => applyBoardSizePreset('standard')}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
            >
              스탠다드 크기
            </button>
          </div>
        </div>

        {/* Board Background & Center Text */}
        <div className="p-4 space-y-3">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            보드 배경 & 중앙 타이틀
          </div>
          <div className="flex flex-wrap gap-2">
            {BOARD_BG_COLORS.map((bg) => (
              <button
                key={bg.hex}
                type="button"
                title={bg.name}
                onClick={() => onChange({ ...project, boardBgColor: bg.hex })}
                className={`h-7 w-7 rounded-full border-2 transition ${
                  project.boardBgColor === bg.hex
                    ? 'border-indigo-600 scale-110'
                    : 'border-slate-300'
                }`}
                style={{ backgroundColor: bg.hex }}
              />
            ))}
          </div>

          {project.boardType === 'track' && (
            <div className="space-y-2 pt-1">
              <div>
                <label className="text-[11px] font-semibold text-slate-500">중앙 타이틀</label>
                <input
                  type="text"
                  value={project.centerTitle}
                  onChange={(e) => onChange({ ...project, centerTitle: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-500">서브 타이틀</label>
                <input
                  type="text"
                  value={project.centerSubtitle}
                  onChange={(e) => onChange({ ...project, centerSubtitle: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Center Canvas Stage */}
      <main className="relative flex flex-1 flex-col items-center justify-center overflow-auto canvas-dot-grid p-6">
        {/* Floating Canvas Toolbar */}
        <div className="absolute top-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-2xl border border-slate-200/90 bg-white/95 px-3 py-1.5 shadow-sm backdrop-blur">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.1).toFixed(2))))}
            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
            title="축소"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="min-w-12 text-center text-xs font-bold text-slate-700">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.4, Number((z + 0.1).toFixed(2))))}
            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
            title="확대"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
            title="100% 맞춤"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <div className="mx-1 h-4 w-px bg-slate-200" />
          <button
            type="button"
            onClick={() =>
              exportSvgElementToPng(svgRef.current, `${project.name}_board.png`, 2)
            }
            className="flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-200 transition"
          >
            <Download className="h-3.5 w-3.5" />
            PNG
          </button>
          <button
            type="button"
            onClick={() =>
              exportSvgElementToSvg(svgRef.current, `${project.name}_board.svg`)
            }
            className="flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-200 transition"
          >
            SVG
          </button>
        </div>

        {/* SVG Board Sheet */}
        <div
          className="mt-8 rounded-2xl bg-white p-2 shadow-xl ring-1 ring-slate-900/5 transition-transform duration-150"
          style={{
            width: `${Math.round(800 * zoom)}px`,
            maxWidth: '100%',
          }}
        >
          <BoardSvg
            project={project}
            svgRef={svgRef}
            selectedTileId={selectedTileId}
            onTileClick={handleTileClick}
            className="h-auto w-full rounded-xl"
          />
        </div>

        <p className="mt-4 text-xs font-medium text-slate-500">
          💡 보드 위의 칸을 클릭해 속성을 편집하거나, 왼쪽 <strong className="text-slate-700">타입 칠하기</strong> 브러시로 빠르게 보드를 설계하세요. (총 {project.tiles.length}칸)
        </p>
      </main>

      {/* Right Inspector Panel */}
      <aside className="flex w-76 shrink-0 flex-col border-l border-slate-200 bg-white overflow-y-auto">
        {selectedTile ? (
          <div className="p-4 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-xl text-lg border border-slate-200"
                  style={{ backgroundColor: selectedTile.color }}
                >
                  {selectedTile.icon}
                </span>
                <div>
                  <div className="text-xs font-extrabold text-slate-900">
                    선택한 칸 #{selectedTile.index + 1}
                  </div>
                  <div className="text-[11px] font-medium text-slate-500">
                    {TILE_TYPE_META[selectedTile.type].label} 타일
                  </div>
                </div>
              </div>
              <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-500">
                {selectedTile.sublabel}
              </span>
            </div>

            {/* Label & Sublabel */}
            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-bold text-slate-500">칸 이름</label>
                <input
                  type="text"
                  value={selectedTile.label}
                  onChange={(e) => updateTile(selectedTile.id, { label: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-500">좌표 / 번호 표기</label>
                <input
                  type="text"
                  value={selectedTile.sublabel || ''}
                  onChange={(e) => updateTile(selectedTile.id, { sublabel: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Tile Type Selector */}
            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-2">
                칸 역할 (시스템 규칙과 연동)
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {(Object.keys(TILE_TYPE_META) as TileType[]).map((typeKey) => {
                  const meta = TILE_TYPE_META[typeKey];
                  const active = selectedTile.type === typeKey;
                  return (
                    <button
                      key={typeKey}
                      type="button"
                      onClick={() =>
                        updateTile(selectedTile.id, {
                          type: typeKey,
                          color: meta.bg,
                          icon: meta.icon,
                        })
                      }
                      className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                        active
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span>{meta.icon}</span>
                      <span>{meta.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tile Color */}
            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-2">
                타일 배경색
              </label>
              <div className="flex flex-wrap gap-2">
                {TILE_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => updateTile(selectedTile.id, { color: hex })}
                    className={`h-7 w-7 rounded-lg border-2 transition ${
                      selectedTile.color === hex
                        ? 'border-indigo-600 scale-110 shadow-sm'
                        : 'border-slate-200'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>

            {/* Icon Picker */}
            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-2">
                아이콘 선택
              </label>
              <div className="grid grid-cols-6 gap-1.5">
                {TILE_ICONS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => updateTile(selectedTile.id, { icon: emoji })}
                    className={`flex h-9 items-center justify-center rounded-lg border text-lg transition ${
                      selectedTile.icon === emoji
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-slate-100 bg-slate-50 hover:bg-slate-100'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-indigo-50/70 p-3 text-[11px] leading-relaxed text-indigo-900">
              <div className="flex items-center gap-1 font-bold mb-1">
                <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                자동 규칙 연동 안내
              </div>
              이 칸의 역할(<strong>{TILE_TYPE_META[selectedTile.type].label}</strong>)에 따른 실제 효과(보상·함정·카드 뽑기)는 상단 <strong>시스템 설계</strong> 탭에서 클릭으로 자유롭게 바꿀 수 있습니다.
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center p-6 text-center text-slate-400">
            <MousePointer2 className="h-8 w-8 mb-2 opacity-50" />
            <p className="text-xs font-semibold">보드판의 칸을 클릭하면<br />세부 속성을 편집할 수 있습니다.</p>
          </div>
        )}
      </aside>
    </div>
  );
};
