import React, { useRef, useState } from 'react';
import {
  Printer,
  Download,
  FileJson,
  Scissors,
  CheckSquare,
  Square,
  Image as ImageIcon,
  Share2,
} from 'lucide-react';
import { BoardGameProject, CARD_CATEGORY_META, GameCard } from '../types/game';
import { BoardSvg } from './BoardSvg';
import { PieceVisual } from './CardVisual';
import {
  describeTriggerLabel,
  describeWinCondition,
  downloadProjectJson,
  exportSvgElementToPng,
  exportSvgElementToSvg,
} from '../utils/exportUtils';

interface PrintStudioProps {
  project: BoardGameProject;
  onOpenShare?: () => void;
}

export const PrintStudio: React.FC<PrintStudioProps> = ({ project, onOpenShare }) => {
  const boardSvgRef = useRef<SVGSVGElement | null>(null);
  const [includeBoard, setIncludeBoard] = useState(true);
  const [includeCards, setIncludeCards] = useState(true);
  const [includePieces, setIncludePieces] = useState(true);
  const [includeRules, setIncludeRules] = useState(true);
  const [showCropMarks, setShowCropMarks] = useState(true);
  const [expandCardQuantities, setExpandCardQuantities] = useState(false);

  const printableCards: GameCard[] = expandCardQuantities
    ? project.cards.flatMap((c) =>
        Array.from({ length: Math.max(1, c.quantity) }, (_, idx) => ({
          ...c,
          id: `${c.id}-${idx}`,
        }))
      )
    : project.cards;

  // Chunk into 9 cards per A4 page (3x3 poker sheet)
  const cardPages: GameCard[][] = [];
  for (let i = 0; i < printableCards.length; i += 9) {
    cardPages.push(printableCards.slice(i, i + 9));
  }

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex h-full min-h-0 flex-1 overflow-hidden">
      {/* Left Print Configuration Sidebar (hidden when printing) */}
      <aside className="no-print flex w-80 shrink-0 flex-col border-r border-slate-200 bg-white overflow-y-auto p-5 space-y-5">
        <div>
          <h2 className="text-base font-extrabold text-slate-900">인쇄 & 내보내기 스튜디오</h2>
          <p className="mt-1 text-xs text-slate-500 leading-relaxed">
            A4 용지에 바로 출력해서 오려 쓸 수 있는 프린트 앤 플레이(Print & Play) 시트를 자동 생성합니다.
          </p>
        </div>

        {/* Main Print CTA */}
        <button
          type="button"
          onClick={handlePrint}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 py-3.5 text-sm font-extrabold text-white shadow-md hover:bg-indigo-700 transition cursor-pointer"
        >
          <Printer className="h-4 w-4" />
          A4 바로 인쇄 / PDF 저장
        </button>

        {/* Sheet Selection Checkboxes */}
        <div className="space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            인쇄할 시트 선택
          </div>
          {[
            {
              label: '1. 보드판 시트 (A4 맞춤)',
              checked: includeBoard,
              toggle: () => setIncludeBoard((v) => !v),
            },
            {
              label: `2. 카드 시트 (${cardPages.length}페이지 · 3×3 포커 규격)`,
              checked: includeCards,
              toggle: () => setIncludeCards((v) => !v),
            },
            {
              label: `3. 말(스탠디) & 토큰 시트`,
              checked: includePieces,
              toggle: () => setIncludePieces((v) => !v),
            },
            {
              label: '4. 자동 생성 공식 규칙서',
              checked: includeRules,
              toggle: () => setIncludeRules((v) => !v),
            },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.toggle}
              className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition ${
                item.checked
                  ? 'border-indigo-300 bg-indigo-50/60 text-indigo-900'
                  : 'border-slate-200 bg-white text-slate-500'
              }`}
            >
              {item.checked ? (
                <CheckSquare className="h-4 w-4 text-indigo-600 shrink-0" />
              ) : (
                <Square className="h-4 w-4 text-slate-300 shrink-0" />
              )}
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        {/* Print Options */}
        <div className="space-y-2.5 border-t border-slate-100 pt-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            출력 옵션
          </div>

          <label className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2.5 cursor-pointer">
            <span className="flex items-center gap-2 text-xs font-bold text-slate-700">
              <Scissors className="h-3.5 w-3.5 text-slate-500" />
              재단선(Crop Marks) 표시
            </span>
            <input
              type="checkbox"
              checked={showCropMarks}
              onChange={(e) => setShowCropMarks(e.target.checked)}
              className="h-4 w-4 accent-indigo-600"
            />
          </label>

          <label className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2.5 cursor-pointer">
            <span className="text-xs font-bold text-slate-700">
              카드 수량(×N)만큼 전체 펼치기
            </span>
            <input
              type="checkbox"
              checked={expandCardQuantities}
              onChange={(e) => setExpandCardQuantities(e.target.checked)}
              className="h-4 w-4 accent-indigo-600"
            />
          </label>
        </div>

        {/* Digital Export Actions */}
        <div className="space-y-2 border-t border-slate-100 pt-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            공유 & 파일 다운로드
          </div>
          {onOpenShare && (
            <button
              type="button"
              onClick={onOpenShare}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 py-2.5 text-xs font-extrabold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
            >
              <Share2 className="h-4 w-4 text-indigo-600" />
              온라인 공유 링크 & QR 만들기
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              exportSvgElementToPng(boardSvgRef.current, `${project.name}_board_print.png`, 3)
            }
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            <ImageIcon className="h-4 w-4 text-indigo-600" />
            고해상도 보드판 PNG (3x)
          </button>
          <button
            type="button"
            onClick={() =>
              exportSvgElementToSvg(boardSvgRef.current, `${project.name}_board_vector.svg`)
            }
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            <Download className="h-4 w-4 text-emerald-600" />
            벡터 보드판 SVG 다운로드
          </button>
          <button
            type="button"
            onClick={() => downloadProjectJson(project)}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            <FileJson className="h-4 w-4 text-amber-600" />
            프로젝트 백업 JSON 저장
          </button>
        </div>
      </aside>

      {/* Right A4 Print Preview Canvas */}
      <main className="print-only-container flex-1 overflow-y-auto canvas-dot-grid p-8 space-y-8">
        {/* Sheet 1: Board Sheet */}
        {includeBoard && (
          <section className="print-sheet mx-auto max-w-[820px] rounded-2xl border border-slate-200 bg-white p-6 shadow-md">
            <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  {project.name} — 메인 보드판 (Print & Play)
                </h3>
                <p className="text-[11px] text-slate-500">
                  A4 용지에 가로 또는 맞춤 인쇄 후 모서리 재단선에 맞춰 잘라 사용하세요.
                </p>
              </div>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">
                SHEET 01 · BOARD
              </span>
            </div>
            <BoardSvg
              project={project}
              svgRef={boardSvgRef}
              showCropMarks={showCropMarks}
              className="h-auto w-full rounded-lg border border-slate-100"
            />
          </section>
        )}

        {/* Sheet 2+: Cards Sheets (3x3 Poker Grid per A4) */}
        {includeCards &&
          cardPages.map((pageCards, pageIdx) => (
            <section
              key={pageIdx}
              className="print-sheet mx-auto max-w-[820px] rounded-2xl border border-slate-200 bg-white p-6 shadow-md"
            >
              <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-2">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    {project.name} — 카드 시트 ({pageIdx + 1}/{cardPages.length})
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    점선을 따라 오려서 슬리브에 끼워 사용하세요. (표준 3×3 배치)
                  </p>
                </div>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">
                  SHEET 02-{pageIdx + 1} · CARDS
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {pageCards.map((card) => {
                  const cat = CARD_CATEGORY_META[card.category];
                  return (
                    <div
                      key={card.id}
                      className={`relative flex h-[286px] flex-col justify-between overflow-hidden rounded-xl bg-white p-3 ${
                        showCropMarks
                          ? 'border-2 border-dashed border-slate-400'
                          : 'border border-slate-300'
                      }`}
                    >
                      <div
                        className="absolute inset-x-0 top-0 h-2"
                        style={{ backgroundColor: card.accentColor }}
                      />
                      <div className="mt-1 flex items-center justify-between">
                        <span
                          className="rounded px-1.5 py-0.5 text-[10px] font-bold"
                          style={{ backgroundColor: cat.bg, color: cat.color }}
                        >
                          {cat.label}
                        </span>
                        <span className="text-[10px] font-extrabold text-slate-800">
                          {card.cost > 0 ? `🪙${card.cost} · ` : ''}★{card.power}
                        </span>
                      </div>

                      <div
                        className="my-2 flex flex-1 items-center justify-center rounded-lg border border-slate-100"
                        style={{ backgroundColor: `${card.accentColor}12` }}
                      >
                        <span className="text-4xl">{card.icon}</span>
                      </div>

                      <div>
                        <div className="text-xs font-extrabold text-slate-900">{card.title}</div>
                        <p className="mt-1 text-[10px] leading-snug text-slate-600">
                          {card.description}
                        </p>
                      </div>

                      <div className="mt-1.5 flex items-center justify-between border-t border-slate-100 pt-1 text-[9px] font-bold text-slate-400">
                        <span>{project.name}</span>
                        <span>×{card.quantity}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}

        {/* Sheet 3: Standees & Tokens */}
        {includePieces && (
          <section className="print-sheet mx-auto max-w-[820px] rounded-2xl border border-slate-200 bg-white p-6 shadow-md">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-2">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  {project.name} — 접이식 스탠디 말 & 토큰 시트
                </h3>
                <p className="text-[11px] text-slate-500">
                  실선을 자르고 점선(FOLD)을 접어 세우면 입체 보드게임 말로 바로 사용할 수 있습니다.
                </p>
              </div>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">
                SHEET 03 · PIECES
              </span>
            </div>

            <div className="grid grid-cols-4 gap-4">
              {project.pieces.map((piece) => (
                <div
                  key={piece.id}
                  className={`flex flex-col items-center rounded-xl p-3 text-center ${
                    showCropMarks
                      ? 'border-2 border-dashed border-slate-400'
                      : 'border border-slate-300'
                  }`}
                >
                  <div className="mb-1 text-[9px] font-bold text-slate-400">
                    {piece.role === 'player' ? '스탠디 말' : '토큰'} (×{piece.quantity})
                  </div>
                  <PieceVisual piece={piece} size="lg" />
                  <div className="mt-2 text-xs font-extrabold text-slate-900">{piece.name}</div>
                  {piece.role !== 'token' && (
                    <div className="mt-2 w-full border-t border-dashed border-slate-300 pt-1.5 text-[9px] font-bold text-slate-400">
                      ▲ FOLD (접는 선) ▲
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Sheet 4: Printable Official Rulebook */}
        {includeRules && (
          <section className="print-sheet mx-auto max-w-[820px] rounded-2xl border border-slate-200 bg-white p-8 shadow-md">
            <div className="border-b-2 border-slate-900 pb-4 mb-5 flex items-end justify-between">
              <div>
                <div className="text-[11px] font-extrabold tracking-widest text-indigo-600 uppercase">
                  OFFICIAL RULEBOOK
                </div>
                <h2 className="text-2xl font-black text-slate-900 mt-0.5">{project.name}</h2>
                <p className="text-xs text-slate-600 mt-1">{project.tagline}</p>
              </div>
              <div className="text-right text-xs font-bold text-slate-700 space-y-0.5">
                <div>인원: {project.system.minPlayers}~{project.system.maxPlayers}인</div>
                <div>주사위: {project.system.diceCount}D{project.system.diceSides}</div>
                <div>
                  구성품: 보드 1매, 카드 {project.cards.reduce((s, c) => s + c.quantity, 0)}장, 말/토큰{' '}
                  {project.pieces.reduce((s, p) => s + p.quantity, 0)}개
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-700 leading-relaxed">
              <div className="space-y-4">
                <div>
                  <h4 className="font-extrabold text-slate-900 text-sm mb-1.5">1. 게임 준비</h4>
                  <ul className="list-disc pl-4 space-y-1">
                    <li>메인 보드판을 테이블 중앙에 펼치고 카드 덱을 잘 섞어 놓습니다.</li>
                    <li>각 플레이어는 자신의 말을 출발 칸에 배치합니다.</li>
                    <li>
                      초기 자원을 지급합니다:{' '}
                      {project.system.resources
                        .map((r) => `${r.icon}${r.name} ${r.startAmount}`)
                        .join(', ')}
                    </li>
                    <li>각 플레이어는 카드를 {project.system.startingHandSize}장씩 뽑아 손에 듭니다.</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-extrabold text-slate-900 text-sm mb-1.5">2. 턴 진행 순서</h4>
                  <ol className="list-decimal pl-4 space-y-1">
                    {project.system.turnPhases
                      .filter((p) => p.enabled)
                      .map((p) => (
                        <li key={p.id}>
                          <strong className="text-slate-900">{p.label}:</strong> {p.description}
                        </li>
                      ))}
                  </ol>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="font-extrabold text-slate-900 text-sm mb-1.5">3. 보드 칸 자동 규칙</h4>
                  <ul className="space-y-1.5">
                    {project.system.tileRules
                      .filter((r) => r.enabled)
                      .map((r) => (
                        <li
                          key={r.id}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5"
                        >
                          <strong className="text-slate-900">
                            {describeTriggerLabel(r.trigger)}:
                          </strong>{' '}
                          {r.action === 'gain_resource' &&
                            `${project.system.resources.find((x) => x.id === r.resourceId)?.name || '자원'} +${r.amount}`}
                          {r.action === 'lose_resource' &&
                            `${project.system.resources.find((x) => x.id === r.resourceId)?.name || '자원'} -${r.amount}`}
                          {r.action === 'gain_vp' && `승점(VP) +${r.amount}`}
                          {r.action === 'draw_card' && `카드 ${r.amount}장 뽑기`}
                          {r.action === 'extra_turn' && `추가 턴 1회 진행`}
                          {r.action === 'move_steps' && `${r.amount}칸 추가 이동`}
                        </li>
                      ))}
                  </ul>
                </div>

                <div className="rounded-xl border-2 border-slate-900 p-3.5 bg-slate-50">
                  <h4 className="font-black text-slate-900 text-sm mb-1">🏆 승리 조건</h4>
                  <p className="font-semibold text-slate-800">{describeWinCondition(project)}</p>
                </div>

                {project.system.customNotes && (
                  <div className="text-[11px] text-slate-500 border-t border-slate-200 pt-2">
                    <strong>디자이너 노트:</strong> {project.system.customNotes}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
