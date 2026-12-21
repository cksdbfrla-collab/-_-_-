import React, { useMemo, useState } from 'react';
import {
  Dices,
  RotateCcw,
  SkipForward,
  Layers,
  Trophy,
  Sparkles,
  ScrollText,
  Hand,
} from 'lucide-react';
import { BoardGameProject, BoardTile, GameCard } from '../types/game';
import { BoardSvg, PlaytestToken } from './BoardSvg';
import { CardVisual } from './CardVisual';
import { describeWinCondition } from '../utils/exportUtils';

interface PlaytestSandboxProps {
  project: BoardGameProject;
}

interface PlayerState {
  id: string;
  name: string;
  color: string;
  icon: string;
  tileIndex: number;
  resources: Record<string, number>;
  vp: number;
  hand: GameCard[];
  eliminated: boolean;
}

function buildShuffledDeck(cards: GameCard[]): GameCard[] {
  const expanded: GameCard[] = [];
  cards.forEach((c) => {
    for (let i = 0; i < Math.max(1, c.quantity); i++) {
      expanded.push({ ...c, id: `${c.id}__copy_${i}_${Math.random().toString(36).slice(2, 6)}` });
    }
  });
  for (let i = expanded.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [expanded[i], expanded[j]] = [expanded[j], expanded[i]];
  }
  return expanded;
}

function createInitialState(project: BoardGameProject, playerCount: number) {
  const startIdx = Math.max(
    0,
    project.tiles.findIndex((t) => t.type === 'start')
  );
  const deck = buildShuffledDeck(project.cards);
  const playerPieces = project.pieces.filter((p) => p.role === 'player');
  const fallbackColors = ['#EF4444', '#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899'];

  const players: PlayerState[] = [];
  for (let i = 0; i < playerCount; i++) {
    const piece = playerPieces[i];
    const resMap: Record<string, number> = {};
    let initVp = 0;
    project.system.resources.forEach((r) => {
      resMap[r.id] = r.startAmount;
      if (r.id === 'vp') initVp = r.startAmount;
    });
    const hand = deck.splice(0, Math.min(project.system.startingHandSize, deck.length));
    players.push({
      id: `player-${i + 1}`,
      name: piece ? piece.name : `플레이어 ${i + 1}`,
      color: piece ? piece.color : fallbackColors[i % fallbackColors.length],
      icon: piece ? piece.icon : String(i + 1),
      tileIndex: startIdx,
      resources: resMap,
      vp: initVp,
      hand,
      eliminated: false,
    });
  }
  return { players, deck, startIdx };
}

export const PlaytestSandbox: React.FC<PlaytestSandboxProps> = ({ project }) => {
  const defaultPlayers = Math.min(Math.max(2, project.system.maxPlayers), 4);
  const [playerCount, setPlayerCount] = useState<number>(defaultPlayers);
  const initial = useMemo(() => createInitialState(project, playerCount), [project, playerCount]);

  const [players, setPlayers] = useState<PlayerState[]>(initial.players);
  const [deck, setDeck] = useState<GameCard[]>(initial.deck);
  const [discard, setDiscard] = useState<GameCard[]>([]);
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [round, setRound] = useState<number>(1);
  const [diceValues, setDiceValues] = useState<number[]>(
    Array(project.system.diceCount).fill(1)
  );
  const [rolling, setRolling] = useState<boolean>(false);
  const [hasRolledThisTurn, setHasRolledThisTurn] = useState<boolean>(false);
  const [extraTurnPending, setExtraTurnPending] = useState<boolean>(false);
  const [winner, setWinner] = useState<PlayerState | null>(null);
  const [toast, setToast] = useState<string>('게임을 시작합니다! 주사위를 굴리거나 보드 칸을 클릭해 이동하세요.');
  const [logs, setLogs] = useState<string[]>([
    `🎮 [${project.name}] 테스트 플레이 시작 (${playerCount}인, ${project.system.diceCount}D${project.system.diceSides})`,
  ]);

  // Reset when template/project changes or reset button clicked
  const resetGame = (newCount = playerCount) => {
    const fresh = createInitialState(project, newCount);
    setPlayerCount(newCount);
    setPlayers(fresh.players);
    setDeck(fresh.deck);
    setDiscard([]);
    setActiveIdx(0);
    setRound(1);
    setDiceValues(Array(project.system.diceCount).fill(1));
    setHasRolledThisTurn(false);
    setExtraTurnPending(false);
    setWinner(null);
    setToast('새 게임이 준비되었습니다! 주사위를 굴려 시작하세요.');
    setLogs([`🔄 게임 초기화 (${newCount}인 플레이)`]);
  };

  const pushLog = (msg: string) => {
    setLogs((prev) => [msg, ...prev].slice(0, 40));
    setToast(msg);
  };

  const checkWinner = (nextPlayers: PlayerState[], landedTile?: BoardTile, currentRound = round): PlayerState | null => {
    const wc = project.system.winCondition;
    const active = nextPlayers[activeIdx];
    if (wc.type === 'vp_target') {
      const found = nextPlayers.find((p) => p.vp >= wc.targetValue);
      if (found) return found;
    } else if (wc.type === 'resource_target') {
      const resId = wc.resourceId || project.system.resources[0]?.id;
      const found = nextPlayers.find((p) => (p.resources[resId] ?? 0) >= wc.targetValue);
      if (found) return found;
    } else if (wc.type === 'reach_goal' && landedTile?.type === 'goal') {
      return active;
    } else if (wc.type === 'last_standing') {
      const alive = nextPlayers.filter((p) => !p.eliminated);
      if (alive.length === 1) return alive[0];
    } else if (wc.type === 'max_rounds' && currentRound > wc.maxRounds) {
      return [...nextPlayers].sort((a, b) => b.vp - a.vp)[0] || null;
    }
    return null;
  };

  const drawCardsForPlayer = (
    pIdx: number,
    count: number,
    currPlayers: PlayerState[],
    currDeck: GameCard[],
    currDiscard: GameCard[]
  ) => {
    let workingDeck = [...currDeck];
    let workingDiscard = [...currDiscard];
    const drawn: GameCard[] = [];

    for (let i = 0; i < count; i++) {
      if (workingDeck.length === 0 && workingDiscard.length > 0) {
        workingDeck = buildShuffledDeck(workingDiscard);
        workingDiscard = [];
      }
      const next = workingDeck.shift();
      if (next) drawn.push(next);
    }

    const updatedPlayers = currPlayers.map((p, idx) =>
      idx === pIdx ? { ...p, hand: [...p.hand, ...drawn] } : p
    );

    return { updatedPlayers, workingDeck, workingDiscard, drawn };
  };

  const applyTileResolution = (
    pIdx: number,
    targetTileIdx: number,
    passedStart: boolean,
    currPlayers: PlayerState[],
    currDeck: GameCard[],
    currDiscard: GameCard[]
  ) => {
    const tile = project.tiles[targetTileIdx];
    if (!tile) return;

    let nextPlayers = currPlayers.map((p, idx) =>
      idx === pIdx ? { ...p, tileIndex: targetTileIdx } : p
    );
    let nextDeck = [...currDeck];
    let nextDiscard = [...currDiscard];
    const messages: string[] = [];

    const rulesToRun = project.system.tileRules.filter(
      (r) => r.enabled && (r.trigger === tile.type || (passedStart && r.trigger === 'pass_start'))
    );

    let grantExtraTurn = false;
    let extraMoveSteps = 0;

    rulesToRun.forEach((rule) => {
      const target = nextPlayers[pIdx];
      const resObj = project.system.resources.find((r) => r.id === rule.resourceId);
      const resId = rule.resourceId || project.system.resources[0]?.id || 'gold';
      const resName = resObj ? resObj.name : resId;

      if (rule.action === 'gain_resource') {
        nextPlayers = nextPlayers.map((p, i) =>
          i === pIdx
            ? {
                ...p,
                resources: { ...p.resources, [resId]: (p.resources[resId] ?? 0) + rule.amount },
                vp: resId === 'vp' ? p.vp + rule.amount : p.vp,
              }
            : p
        );
        messages.push(`${resName} +${rule.amount}`);
      } else if (rule.action === 'lose_resource') {
        nextPlayers = nextPlayers.map((p, i) => {
          if (i !== pIdx) return p;
          const nextVal = Math.max(0, (p.resources[resId] ?? 0) - rule.amount);
          return {
            ...p,
            resources: { ...p.resources, [resId]: nextVal },
            eliminated: resId === 'hp' && nextVal <= 0 ? true : p.eliminated,
          };
        });
        messages.push(`${resName} -${rule.amount}`);
      } else if (rule.action === 'gain_vp') {
        nextPlayers = nextPlayers.map((p, i) =>
          i === pIdx
            ? {
                ...p,
                vp: p.vp + rule.amount,
                resources:
                  p.resources.vp !== undefined
                    ? { ...p.resources, vp: p.vp + rule.amount }
                    : p.resources,
              }
            : p
        );
        messages.push(`승점(VP) +${rule.amount}`);
      } else if (rule.action === 'draw_card') {
        const res = drawCardsForPlayer(pIdx, rule.amount, nextPlayers, nextDeck, nextDiscard);
        nextPlayers = res.updatedPlayers;
        nextDeck = res.workingDeck;
        nextDiscard = res.workingDiscard;
        messages.push(`카드 ${res.drawn.length}장 뽑기`);
      } else if (rule.action === 'extra_turn') {
        grantExtraTurn = true;
        messages.push(`추가 턴 획득!`);
      } else if (rule.action === 'move_steps') {
        extraMoveSteps += rule.amount;
        messages.push(`추가 ${rule.amount}칸 전진!`);
      }
      void target;
    });

    if (extraMoveSteps > 0 && project.tiles.length > 0) {
      const bonusIdx = (targetTileIdx + extraMoveSteps) % project.tiles.length;
      nextPlayers = nextPlayers.map((p, idx) =>
        idx === pIdx ? { ...p, tileIndex: bonusIdx } : p
      );
    }

    if (grantExtraTurn) setExtraTurnPending(true);

    setPlayers(nextPlayers);
    setDeck(nextDeck);
    setDiscard(nextDiscard);

    const playerName = nextPlayers[pIdx].name;
    const summary =
      messages.length > 0
        ? `${playerName} → [${tile.icon} ${tile.label}] 도착! (${messages.join(', ')})`
        : `${playerName} → [${tile.icon} ${tile.label}] 이동 완료`;
    pushLog(summary);

    const foundWinner = checkWinner(nextPlayers, tile, round);
    if (foundWinner) {
      setWinner(foundWinner);
      pushLog(`🏆 ${foundWinner.name} 승리!`);
    }
  };

  const handleRollDice = () => {
    if (rolling || winner) return;
    setRolling(true);

    setTimeout(() => {
      const rolled = Array.from({ length: project.system.diceCount }, () =>
        Math.floor(Math.random() * project.system.diceSides) + 1
      );
      const total = rolled.reduce((a, b) => a + b, 0);
      setDiceValues(rolled);
      setRolling(false);
      setHasRolledThisTurn(true);

      const currPlayer = players[activeIdx];
      const totalTiles = project.tiles.length;
      if (totalTiles === 0) return;

      // Advance along tile index, skipping obstacle tiles
      let stepsLeft = total;
      let cursor = currPlayer.tileIndex;
      let passedStart = false;

      let safety = 0;
      while (stepsLeft > 0 && safety < totalTiles * 3) {
        cursor = (cursor + 1) % totalTiles;
        if (cursor === 0) passedStart = true;
        if (project.tiles[cursor]?.type !== 'obstacle') {
          stepsLeft--;
        }
        safety++;
      }

      pushLog(`🎲 ${currPlayer.name} 주사위 [${rolled.join(' + ')}] = ${total}`);
      applyTileResolution(activeIdx, cursor, passedStart, players, deck, discard);
    }, 420);
  };

  const handleManualTileClick = (tile: BoardTile) => {
    if (winner) return;
    if (tile.type === 'obstacle') {
      setToast('⛰️ 장애물 칸으로는 이동할 수 없습니다.');
      return;
    }
    const currPlayer = players[activeIdx];
    const passedStart = tile.index < currPlayer.tileIndex && project.boardType === 'track';
    applyTileResolution(activeIdx, tile.index, passedStart, players, deck, discard);
  };

  const handleManualDraw = () => {
    if (winner) return;
    const res = drawCardsForPlayer(activeIdx, 1, players, deck, discard);
    setPlayers(res.updatedPlayers);
    setDeck(res.workingDeck);
    setDiscard(res.workingDiscard);
    if (res.drawn.length > 0) {
      pushLog(`🎴 ${players[activeIdx].name}님이 [${res.drawn[0].title}] 카드를 뽑았습니다.`);
    } else {
      setToast('덱에 남은 카드가 없습니다.');
    }
  };

  const handlePlayCard = (card: GameCard) => {
    if (winner) return;
    const active = players[activeIdx];
    const goldKey = project.system.resources[0]?.id || 'gold';
    const currentGold = active.resources[goldKey] ?? 0;

    if (card.cost > 0 && currentGold < card.cost) {
      setToast(`🪙 자원이 부족합니다! (필요: ${card.cost}, 보유: ${currentGold})`);
      return;
    }

    let nextPlayers = players.map((p, idx) => {
      if (idx !== activeIdx) return p;
      const nextRes = { ...p.resources };
      if (card.cost > 0) {
        nextRes[goldKey] = Math.max(0, (nextRes[goldKey] ?? 0) - card.cost);
      }
      let nextVp = p.vp;
      if (card.effectType === 'gold') {
        nextRes[goldKey] = (nextRes[goldKey] ?? 0) + card.effectAmount;
      } else if (card.effectType === 'hp') {
        nextRes.hp = (nextRes.hp ?? 0) + card.effectAmount;
      } else if (card.effectType === 'vp') {
        nextVp += card.effectAmount;
        if (nextRes.vp !== undefined) nextRes.vp = nextVp;
      }

      return {
        ...p,
        resources: nextRes,
        vp: nextVp,
        hand: p.hand.filter((c) => c.id !== card.id),
      };
    });

    let nextDeck = [...deck];
    let nextDiscard = [...discard, card];

    if (card.effectType === 'draw') {
      const drawnRes = drawCardsForPlayer(
        activeIdx,
        card.effectAmount,
        nextPlayers,
        nextDeck,
        nextDiscard
      );
      nextPlayers = drawnRes.updatedPlayers;
      nextDeck = drawnRes.workingDeck;
      nextDiscard = drawnRes.workingDiscard;
    }

    if (card.effectType === 'move' && project.tiles.length > 0) {
      const targetIdx = (active.tileIndex + card.effectAmount) % project.tiles.length;
      const passedStart = active.tileIndex + card.effectAmount >= project.tiles.length;
      pushLog(`✨ ${active.name}님이 [${card.title}] 사용! (+${card.effectAmount}칸 이동)`);
      applyTileResolution(activeIdx, targetIdx, passedStart, nextPlayers, nextDeck, nextDiscard);
      return;
    }

    setPlayers(nextPlayers);
    setDeck(nextDeck);
    setDiscard(nextDiscard);
    pushLog(`✨ ${active.name}님이 [${card.title}] 카드를 사용했습니다!`);

    const foundWinner = checkWinner(nextPlayers, undefined, round);
    if (foundWinner) {
      setWinner(foundWinner);
      pushLog(`🏆 ${foundWinner.name} 승리!`);
    }
  };

  const handleEndTurn = () => {
    if (winner) return;
    if (extraTurnPending) {
      setExtraTurnPending(false);
      setHasRolledThisTurn(false);
      pushLog(`⚡ ${players[activeIdx].name}님 추가 턴 진행!`);
      return;
    }

    let nextIdx = (activeIdx + 1) % players.length;
    let wrapped = nextIdx === 0;
    let attempts = 0;
    while (players[nextIdx]?.eliminated && attempts < players.length) {
      nextIdx = (nextIdx + 1) % players.length;
      if (nextIdx === 0) wrapped = true;
      attempts++;
    }

    const nextRound = wrapped ? round + 1 : round;
    setActiveIdx(nextIdx);
    setRound(nextRound);
    setHasRolledThisTurn(false);

    const foundWinner = checkWinner(players, undefined, nextRound);
    if (foundWinner) {
      setWinner(foundWinner);
      pushLog(`🏆 최종 라운드 종료! ${foundWinner.name} 승리!`);
    } else {
      pushLog(`➡️ 라운드 ${nextRound} — ${players[nextIdx].name}님의 차례입니다.`);
    }
  };

  const activePlayer = players[activeIdx] || players[0];

  const tokens: PlaytestToken[] = players
    .filter((p) => !p.eliminated)
    .map((p, i) => ({
      id: p.id,
      name: p.name,
      color: p.color,
      icon: p.icon,
      tileIndex: p.tileIndex,
      isActive: i === activeIdx,
    }));

  return (
    <div className="flex h-full min-h-0 flex-1 overflow-hidden">
      {/* Left Sidebar: Players & Controls */}
      <aside className="flex w-80 shrink-0 flex-col border-r border-slate-200 bg-white overflow-y-auto p-4 space-y-4">
        {/* Game Status Header */}
        <div className="flex items-center justify-between">
          <div>
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-extrabold text-indigo-700">
              ROUND {round}
            </span>
            <h3 className="mt-1 text-sm font-extrabold text-slate-900">테스트 플레이</h3>
          </div>
          <div className="flex items-center gap-1.5">
            <select
              value={playerCount}
              onChange={(e) => resetGame(Number(e.target.value))}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-bold"
            >
              {[2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {n}인
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => resetGame(playerCount)}
              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
              title="게임 초기화"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Dice & Turn Action Card */}
        <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/90 to-white p-4 space-y-3 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white shadow-xs"
                style={{ backgroundColor: activePlayer?.color }}
              >
                {activePlayer?.icon}
              </span>
              <span className="text-xs font-extrabold text-slate-900">
                {activePlayer?.name}의 차례
              </span>
            </div>
            <span className="text-[11px] font-bold text-indigo-600">
              {project.system.diceCount}D{project.system.diceSides}
            </span>
          </div>

          {/* Dice Faces */}
          <div className="flex items-center justify-center gap-3 py-2">
            {diceValues.map((val, idx) => (
              <div
                key={idx}
                className={`flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-indigo-200 bg-white text-2xl font-black text-indigo-700 shadow-md ${
                  rolling ? 'animate-dice' : ''
                }`}
              >
                {val}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleRollDice}
              disabled={rolling || Boolean(winner)}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50 transition"
            >
              <Dices className="h-4 w-4" />
              {rolling ? '굴리는 중...' : '주사위 & 이동'}
            </button>
            <button
              type="button"
              onClick={handleEndTurn}
              disabled={Boolean(winner)}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold transition ${
                hasRolledThisTurn
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <SkipForward className="h-4 w-4" />
              턴 종료
            </button>
          </div>

          <button
            type="button"
            onClick={handleManualDraw}
            disabled={Boolean(winner)}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
          >
            <Layers className="h-3.5 w-3.5 text-indigo-600" />
            덱에서 카드 뽑기 (남은 카드 {deck.length}장)
          </button>
        </div>

        {/* Players Dashboard */}
        <div className="space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            플레이어 현황
          </div>
          {players.map((p, idx) => {
            const isCurrent = idx === activeIdx;
            const currTile = project.tiles[p.tileIndex];
            return (
              <div
                key={p.id}
                className={`rounded-xl border p-3 transition ${
                  isCurrent
                    ? 'border-indigo-500 bg-indigo-50/40 shadow-xs'
                    : 'border-slate-200 bg-white'
                } ${p.eliminated ? 'opacity-45 grayscale' : ''}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className="flex h-6 w-6 items-center justify-center rounded-full text-xs text-white font-bold"
                      style={{ backgroundColor: p.color }}
                    >
                      {p.icon}
                    </span>
                    <span className="text-xs font-extrabold text-slate-900">{p.name}</span>
                    {isCurrent && (
                      <span className="rounded-full bg-indigo-600 px-1.5 py-0.5 text-[9px] font-bold text-white">
                        TURN
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] font-bold text-slate-500">
                    {currTile ? `${currTile.icon} ${currTile.label}` : ''}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap gap-1.5">
                  {project.system.resources.map((res) => (
                    <span
                      key={res.id}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700"
                    >
                      {res.icon} {res.id === 'vp' ? p.vp : p.resources[res.id] ?? 0}
                    </span>
                  ))}
                  {!project.system.resources.some((r) => r.id === 'vp') && (
                    <span className="rounded-md bg-indigo-100 px-2 py-0.5 text-[11px] font-bold text-indigo-800">
                      ⭐ VP {p.vp}
                    </span>
                  )}
                  <span className="rounded-md bg-violet-50 px-2 py-0.5 text-[11px] font-bold text-violet-700">
                    🎴 {p.hand.length}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Win Condition Reminder */}
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-[11px] text-amber-900">
          <div className="flex items-center gap-1 font-extrabold mb-0.5">
            <Trophy className="h-3.5 w-3.5 text-amber-600" />
            승리 조건
          </div>
          {describeWinCondition(project)}
        </div>
      </aside>

      {/* Center Board & Active Player Hand */}
      <main className="flex flex-1 flex-col overflow-hidden canvas-dot-grid">
        {/* Live Notification Banner */}
        <div className="flex items-center justify-between border-b border-slate-200/80 bg-white/90 px-5 py-2.5 backdrop-blur">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
            <Sparkles className="h-4 w-4 text-indigo-600 shrink-0" />
            <span>{toast}</span>
          </div>
          <span className="text-[11px] font-medium text-slate-400">
            보드 칸을 직접 클릭해도 말을 이동할 수 있어요
          </span>
        </div>

        {/* Winner Banner */}
        {winner && (
          <div className="mx-6 mt-4 flex items-center justify-between rounded-2xl bg-gradient-to-r from-amber-500 to-rose-500 px-6 py-4 text-white shadow-lg">
            <div className="flex items-center gap-3">
              <span className="text-3xl">🏆</span>
              <div>
                <div className="text-base font-black">{winner.name} 최종 승리!</div>
                <div className="text-xs text-amber-50">
                  라운드 {round} · 승점 {winner.vp} VP — 시스템 규칙이 정상적으로 검증되었습니다!
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => resetGame(playerCount)}
              className="rounded-xl bg-white px-4 py-2 text-xs font-extrabold text-rose-600 hover:bg-amber-50"
            >
              다시 플레이
            </button>
          </div>
        )}

        {/* Board Viewport */}
        <div className="flex flex-1 items-center justify-center overflow-auto p-5">
          <div className="w-full max-w-[760px] rounded-2xl bg-white p-2 shadow-lg ring-1 ring-slate-900/5">
            <BoardSvg
              project={project}
              playtestTokens={tokens}
              onTileClick={handleManualTileClick}
              className="h-auto w-full rounded-xl"
            />
          </div>
        </div>

        {/* Bottom Hand Tray */}
        <div className="border-t border-slate-200 bg-white/95 px-5 py-3 backdrop-blur">
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
              <Hand className="h-4 w-4 text-indigo-600" />
              {activePlayer?.name}의 손패 ({activePlayer?.hand.length || 0}장)
            </div>
            <span className="text-[11px] text-slate-400">
              카드 하단의 ‘사용하기’를 클릭하면 자동 효과가 발동됩니다.
            </span>
          </div>
          {activePlayer && activePlayer.hand.length > 0 ? (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {activePlayer.hand.map((card) => (
                <div key={card.id} className="shrink-0">
                  <CardVisual
                    card={card}
                    compact
                    actionLabel="사용하기"
                    onAction={() => handlePlayCard(card)}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-200 py-5 text-center text-xs font-semibold text-slate-400">
              손패가 비어 있습니다. 왼쪽에서 ‘덱에서 카드 뽑기’를 클릭하거나 이벤트 칸에 도착해 카드를 얻으세요!
            </div>
          )}
        </div>
      </main>

      {/* Right Sidebar: Turn Phases & Action Log */}
      <aside className="hidden xl:flex w-72 shrink-0 flex-col border-l border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-100 p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            턴 진행 체크리스트
          </div>
          <ol className="space-y-1.5">
            {project.system.turnPhases
              .filter((p) => p.enabled)
              .map((phase, idx) => (
                <li
                  key={phase.id}
                  className="flex items-center gap-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] font-bold text-slate-700"
                >
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-indigo-100 text-[10px] text-indigo-700">
                    {idx + 1}
                  </span>
                  {phase.label}
                </li>
              ))}
          </ol>
        </div>

        <div className="flex flex-1 flex-col overflow-hidden p-4">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            <ScrollText className="h-3.5 w-3.5" />
            플레이 로그
          </div>
          <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
            {logs.map((entry, idx) => (
              <div
                key={idx}
                className={`rounded-lg px-2.5 py-2 text-[11px] leading-snug ${
                  idx === 0
                    ? 'bg-indigo-50 font-bold text-indigo-900 border border-indigo-100'
                    : 'bg-slate-50 text-slate-600'
                }`}
              >
                {entry}
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
};
