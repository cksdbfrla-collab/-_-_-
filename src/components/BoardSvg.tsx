import React from 'react';
import { BoardGameProject, BoardTile, TILE_TYPE_META } from '../types/game';

export interface PlaytestToken {
  id: string;
  name: string;
  color: string;
  icon: string;
  tileIndex: number;
  isActive?: boolean;
}

interface BoardSvgProps {
  project: BoardGameProject;
  svgRef?: React.RefObject<SVGSVGElement | null>;
  selectedTileId?: string | null;
  highlightedTileIndices?: number[];
  onTileClick?: (tile: BoardTile) => void;
  onTileHover?: (tile: BoardTile | null) => void;
  playtestTokens?: PlaytestToken[];
  showCropMarks?: boolean;
  className?: string;
}

function getHexPoints(cx: number, cy: number, radius: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 180) * (60 * i - 30);
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

export const BoardSvg: React.FC<BoardSvgProps> = ({
  project,
  svgRef,
  selectedTileId,
  highlightedTileIndices = [],
  onTileClick,
  onTileHover,
  playtestTokens = [],
  showCropMarks = false,
  className = '',
}) => {
  const { boardType, boardBgColor, tiles, decorations, centerTitle, centerSubtitle, themeColor } = project;

  // Group playtest tokens by tileIndex so multiple tokens on the same tile don't overlap
  const tokensByTile = new Map<number, PlaytestToken[]>();
  playtestTokens.forEach((tk) => {
    const list = tokensByTile.get(tk.tileIndex) || [];
    list.push(tk);
    tokensByTile.set(tk.tileIndex, list);
  });

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 800 600"
      className={`select-none ${className}`}
      style={{ fontFamily: "'Inter', 'Noto Sans KR', sans-serif" }}
    >
      <defs>
        <filter id="tileShadow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#0F172A" floodOpacity="0.08" />
        </filter>
        <filter id="tokenShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#0F172A" floodOpacity="0.28" />
        </filter>
        <pattern id="subtleGrid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#94A3B8" strokeOpacity="0.12" strokeWidth="1" />
        </pattern>
      </defs>

      {/* Outer Board Frame */}
      <rect x="0" y="0" width="800" height="600" rx="18" fill={boardBgColor} />
      <rect x="0" y="0" width="800" height="600" rx="18" fill="url(#subtleGrid)" />
      <rect
        x="10"
        y="10"
        width="780"
        height="580"
        rx="14"
        fill="none"
        stroke={themeColor}
        strokeOpacity="0.25"
        strokeWidth="2.5"
      />

      {/* Crop marks for Print-and-Play */}
      {showCropMarks && (
        <g stroke="#0F172A" strokeWidth="1.2">
          <line x1="0" y1="18" x2="14" y2="18" />
          <line x1="18" y1="0" x2="18" y2="14" />
          <line x1="786" y1="18" x2="800" y2="18" />
          <line x1="782" y1="0" x2="782" y2="14" />
          <line x1="0" y1="582" x2="14" y2="582" />
          <line x1="18" y1="586" x2="18" y2="600" />
          <line x1="786" y1="582" x2="800" y2="582" />
          <line x1="782" y1="586" x2="782" y2="600" />
        </g>
      )}

      {/* Track Board Center Art Box */}
      {boardType === 'track' && (
        <g>
          <rect
            x="175"
            y="165"
            width="450"
            height="270"
            rx="20"
            fill="#FFFFFF"
            fillOpacity="0.88"
            stroke={themeColor}
            strokeOpacity="0.2"
            strokeWidth="2"
            strokeDasharray="6 6"
          />
          <text
            x="400"
            y="242"
            textAnchor="middle"
            fontSize="26"
            fontWeight="800"
            fill="#0F172A"
            letterSpacing="-0.5"
          >
            {centerTitle || project.name}
          </text>
          <text
            x="400"
            y="270"
            textAnchor="middle"
            fontSize="12"
            fontWeight="600"
            fill={themeColor}
            letterSpacing="1.5"
          >
            {centerSubtitle || project.tagline.slice(0, 32)}
          </text>

          {/* Center Card Deck & Discard Zone Markers */}
          <rect
            x="245"
            y="314"
            width="130"
            height="86"
            rx="12"
            fill="#F8FAFC"
            stroke="#CBD5E1"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <text x="310" y="352" textAnchor="middle" fontSize="22">
            🎴
          </text>
          <text x="310" y="378" textAnchor="middle" fontSize="11" fontWeight="700" fill="#64748B">
            카드 덱 (DECK)
          </text>

          <rect
            x="425"
            y="314"
            width="130"
            height="86"
            rx="12"
            fill="#F8FAFC"
            stroke="#CBD5E1"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <text x="490" y="352" textAnchor="middle" fontSize="22">
            🎲
          </text>
          <text x="490" y="378" textAnchor="middle" fontSize="11" fontWeight="700" fill="#64748B">
            주사위 트레이
          </text>
        </g>
      )}

      {/* Track directional path connector */}
      {boardType === 'track' && tiles.length > 2 && (
        <polygon
          points={tiles.map((t) => `${t.x},${t.y}`).join(' ')}
          fill="none"
          stroke={themeColor}
          strokeOpacity="0.16"
          strokeWidth="6"
          strokeLinejoin="round"
        />
      )}

      {/* Tiles */}
      {tiles.map((tile) => {
        const isSelected = selectedTileId === tile.id;
        const isHighlighted = highlightedTileIndices.includes(tile.index);
        const typeMeta = TILE_TYPE_META[tile.type];
        const borderStroke = isSelected
          ? '#4F46E5'
          : isHighlighted
            ? '#10B981'
            : typeMeta.color;
        const borderWidth = isSelected ? 3.5 : isHighlighted ? 3 : 1.5;

        if (boardType === 'hex') {
          const radius = tile.width / 2 - 4;
          const pts = getHexPoints(tile.x, tile.y, radius);
          return (
            <g
              key={tile.id}
              onClick={() => onTileClick?.(tile)}
              onMouseEnter={() => onTileHover?.(tile)}
              onMouseLeave={() => onTileHover?.(null)}
              className="cursor-pointer transition-opacity"
              filter="url(#tileShadow)"
            >
              <polygon
                points={pts}
                fill={tile.color}
                stroke={borderStroke}
                strokeWidth={borderWidth}
                strokeOpacity={isSelected || isHighlighted ? 1 : 0.45}
              />
              {isSelected && (
                <polygon
                  points={getHexPoints(tile.x, tile.y, radius + 3.5)}
                  fill="none"
                  stroke="#4F46E5"
                  strokeWidth="1.8"
                  strokeDasharray="4 3"
                />
              )}
              <text x={tile.x} y={tile.y - 6} textAnchor="middle" fontSize="22">
                {tile.icon}
              </text>
              <text
                x={tile.x}
                y={tile.y + 16}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="700"
                fill="#1E293B"
              >
                {tile.label.length > 7 ? `${tile.label.slice(0, 7)}…` : tile.label}
              </text>
              <text
                x={tile.x}
                y={tile.y + 30}
                textAnchor="middle"
                fontSize="8.5"
                fontWeight="600"
                fill="#64748B"
              >
                {typeMeta.label}
              </text>
            </g>
          );
        }

        // Rectangular tile (track & grid)
        const left = tile.x - tile.width / 2;
        const top = tile.y - tile.height / 2;
        return (
          <g
            key={tile.id}
            onClick={() => onTileClick?.(tile)}
            onMouseEnter={() => onTileHover?.(tile)}
            onMouseLeave={() => onTileHover?.(null)}
            className="cursor-pointer"
            filter="url(#tileShadow)"
          >
            <rect
              x={left}
              y={top}
              width={tile.width}
              height={tile.height}
              rx="10"
              fill={tile.color}
              stroke={borderStroke}
              strokeWidth={borderWidth}
              strokeOpacity={isSelected || isHighlighted ? 1 : 0.45}
            />
            {/* Top color accent bar */}
            <rect
              x={left + 2}
              y={top + 2}
              width={tile.width - 4}
              height="6"
              rx="3"
              fill={typeMeta.color}
              fillOpacity="0.82"
            />
            {isSelected && (
              <rect
                x={left - 3}
                y={top - 3}
                width={tile.width + 6}
                height={tile.height + 6}
                rx="13"
                fill="none"
                stroke="#4F46E5"
                strokeWidth="1.8"
                strokeDasharray="5 3"
              />
            )}
            {/* Sublabel / index badge */}
            <text
              x={left + 7}
              y={top + 20}
              fontSize="9"
              fontWeight="700"
              fill="#64748B"
            >
              {tile.sublabel || `#${tile.index + 1}`}
            </text>
            {/* Icon */}
            <text
              x={tile.x}
              y={tile.y + 4}
              textAnchor="middle"
              fontSize={tile.height > 76 ? '22' : '18'}
            >
              {tile.icon}
            </text>
            {/* Tile Name */}
            <text
              x={tile.x}
              y={top + tile.height - 10}
              textAnchor="middle"
              fontSize="10.5"
              fontWeight="700"
              fill="#0F172A"
            >
              {tile.label.length > 7 ? `${tile.label.slice(0, 7)}…` : tile.label}
            </text>
          </g>
        );
      })}

      {/* Decorations */}
      {decorations.map((dec) => (
        <g key={dec.id} transform={`translate(${dec.x}, ${dec.y})`} pointerEvents="none">
          <circle r={dec.size / 2} fill={dec.color} fillOpacity="0.12" stroke={dec.color} strokeOpacity="0.3" />
          <text textAnchor="middle" dy="0.35em" fontSize={dec.size * 0.52}>
            {dec.icon}
          </text>
        </g>
      ))}

      {/* Playtest Player Tokens */}
      {Array.from(tokensByTile.entries()).map(([tileIndex, tokens]) => {
        const tile = tiles[tileIndex];
        if (!tile) return null;
        return tokens.map((tk, i) => {
          const offsetAngle = (i / Math.max(tokens.length, 1)) * Math.PI * 2;
          const spread = tokens.length > 1 ? 16 : 0;
          const tx = tile.x + Math.cos(offsetAngle) * spread;
          const ty = tile.y + Math.sin(offsetAngle) * spread - 6;

          return (
            <g
              key={tk.id}
              transform={`translate(${tx}, ${ty})`}
              filter="url(#tokenShadow)"
              style={{ transition: 'transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)' }}
            >
              {tk.isActive && (
                <circle r="20" fill="none" stroke={tk.color} strokeWidth="2.5" strokeDasharray="4 3" opacity="0.85" />
              )}
              <circle r="15" fill={tk.color} stroke="#FFFFFF" strokeWidth="2.5" />
              <text textAnchor="middle" dy="0.36em" fontSize="13" fill="#FFFFFF" fontWeight="700">
                {tk.icon}
              </text>
            </g>
          );
        });
      })}
    </svg>
  );
};
