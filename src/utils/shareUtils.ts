import { BoardGameProject, BoardTile, GameCard, GamePiece, GameResource, TileRule, TurnPhase } from '../types/game';

export type ShareMode = 'studio' | 'play';

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(b64: string): Uint8Array {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/** Compact tuple packing to dramatically shrink URL & fit inside QR codes */
function packProject(p: BoardGameProject): unknown {
  return [
    2, // schema version
    p.name,
    p.tagline,
    p.themeColor,
    p.boardType,
    p.boardBgColor,
    p.centerTitle,
    p.centerSubtitle,
    p.tiles.map((t) => [
      t.label,
      t.sublabel || '',
      t.type,
      t.color,
      t.icon,
      Math.round(t.x),
      Math.round(t.y),
      Math.round(t.width),
      Math.round(t.height),
    ]),
    p.decorations.map((d) => [d.label, d.icon, d.color, Math.round(d.x), Math.round(d.y), d.size]),
    p.cards.map((c) => [
      c.title,
      c.category,
      c.cost,
      c.power,
      c.icon,
      c.accentColor,
      c.description,
      c.quantity,
      c.effectType,
      c.effectAmount,
    ]),
    p.pieces.map((pc) => [pc.name, pc.shape, pc.color, pc.icon, pc.quantity, pc.role]),
    [
      p.system.minPlayers,
      p.system.maxPlayers,
      p.system.turnOrder,
      p.system.movementMode,
      p.system.diceCount,
      p.system.diceSides,
      p.system.startingHandSize,
      p.system.resources.map((r) => [r.id, r.name, r.icon, r.color, r.startAmount]),
      p.system.turnPhases.map((ph) => [ph.type, ph.label, ph.description, ph.enabled ? 1 : 0]),
      p.system.tileRules.map((tr) => [
        tr.trigger,
        tr.action,
        tr.resourceId || '',
        tr.amount,
        tr.enabled ? 1 : 0,
        tr.label,
      ]),
      [
        p.system.winCondition.type,
        p.system.winCondition.targetValue,
        p.system.winCondition.resourceId || '',
        p.system.winCondition.maxRounds,
      ],
      p.system.customNotes,
    ],
  ];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function unpackProject(packed: any): BoardGameProject {
  if (!Array.isArray(packed) || packed[0] !== 2) {
    return packed as BoardGameProject;
  }
  const [
    ,
    name,
    tagline,
    themeColor,
    boardType,
    boardBgColor,
    centerTitle,
    centerSubtitle,
    rawTiles,
    rawDecs,
    rawCards,
    rawPieces,
    rawSys,
  ] = packed;

  const tiles: BoardTile[] = rawTiles.map(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (t: any[], idx: number): BoardTile => ({
      id: `tile-${idx + 1}`,
      index: idx,
      label: t[0],
      sublabel: t[1] || undefined,
      type: t[2],
      color: t[3],
      icon: t[4],
      x: t[5],
      y: t[6],
      width: t[7],
      height: t[8],
    })
  );

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const decorations = (rawDecs || []).map((d: any[], idx: number) => ({
    id: `dec-${idx + 1}`,
    label: d[0],
    icon: d[1],
    color: d[2],
    x: d[3],
    y: d[4],
    size: d[5],
  }));

  const cards: GameCard[] = rawCards.map(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (c: any[], idx: number): GameCard => ({
      id: `card-${idx + 1}`,
      title: c[0],
      category: c[1],
      cost: c[2],
      power: c[3],
      icon: c[4],
      accentColor: c[5],
      description: c[6],
      quantity: c[7],
      effectType: c[8],
      effectAmount: c[9],
    })
  );

  const pieces: GamePiece[] = rawPieces.map(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (pc: any[], idx: number): GamePiece => ({
      id: `piece-${idx + 1}`,
      name: pc[0],
      shape: pc[1],
      color: pc[2],
      icon: pc[3],
      quantity: pc[4],
      role: pc[5],
    })
  );

  const resources: GameResource[] = rawSys[7].map(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (r: any[]): GameResource => ({
      id: r[0],
      name: r[1],
      icon: r[2],
      color: r[3],
      startAmount: r[4],
    })
  );

  const turnPhases: TurnPhase[] = rawSys[8].map(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (ph: any[], idx: number): TurnPhase => ({
      id: `p${idx + 1}`,
      type: ph[0],
      label: ph[1],
      description: ph[2],
      enabled: Boolean(ph[3]),
    })
  );

  const tileRules: TileRule[] = rawSys[9].map(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (tr: any[], idx: number): TileRule => ({
      id: `r${idx + 1}`,
      trigger: tr[0],
      action: tr[1],
      resourceId: tr[2] || undefined,
      amount: tr[3],
      enabled: Boolean(tr[4]),
      label: tr[5],
    })
  );

  return {
    id: `shared-${Date.now()}`,
    name,
    tagline,
    themeColor,
    boardType,
    boardBgColor,
    centerTitle,
    centerSubtitle,
    tiles,
    decorations,
    cards,
    pieces,
    system: {
      minPlayers: rawSys[0],
      maxPlayers: rawSys[1],
      turnOrder: rawSys[2],
      movementMode: rawSys[3],
      diceCount: rawSys[4],
      diceSides: rawSys[5],
      startingHandSize: rawSys[6],
      resources,
      turnPhases,
      tileRules,
      winCondition: {
        type: rawSys[10][0],
        targetValue: rawSys[10][1],
        resourceId: rawSys[10][2] || undefined,
        maxRounds: rawSys[10][3],
      },
      customNotes: rawSys[11] || '',
    },
    updatedAt: new Date().toISOString(),
  };
}

async function compressString(input: string): Promise<string> {
  const encoded = new TextEncoder().encode(input);
  if (typeof CompressionStream !== 'undefined') {
    const cs = new CompressionStream('deflate-raw');
    const writer = cs.writable.getWriter();
    writer.write(encoded);
    writer.close();
    const compressed = new Uint8Array(await new Response(cs.readable).arrayBuffer());
    return `z2.${bytesToBase64Url(compressed)}`;
  }
  return `u2.${bytesToBase64Url(encoded)}`;
}

async function decompressString(payload: string): Promise<string> {
  if (payload.startsWith('z1.') || payload.startsWith('z2.')) {
    const rawBytes = base64UrlToBytes(payload.slice(3));
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('이 브라우저는 압축 링크 해제를 지원하지 않습니다.');
    }
    const ds = new DecompressionStream('deflate-raw');
    const writer = ds.writable.getWriter();
    writer.write(rawBytes as unknown as BufferSource);
    writer.close();
    const decompressed = await new Response(ds.readable).arrayBuffer();
    return new TextDecoder().decode(decompressed);
  }
  if (payload.startsWith('u1.') || payload.startsWith('u2.')) {
    const rawBytes = base64UrlToBytes(payload.slice(3));
    return new TextDecoder().decode(rawBytes);
  }
  throw new Error('알 수 없는 공유 링크 형식입니다.');
}

export async function createShareUrl(
  project: BoardGameProject,
  mode: ShareMode = 'studio'
): Promise<{ url: string; payloadSizeBytes: number; originalSizeBytes: number }> {
  const originalJson = JSON.stringify(project);
  const originalSizeBytes = new TextEncoder().encode(originalJson).length;
  const compactJson = JSON.stringify(packProject(project));
  const token = await compressString(compactJson);
  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  const prefix = mode === 'play' ? '#play=' : '#share=';
  const url = `${baseUrl}${prefix}${token}`;
  return {
    url,
    payloadSizeBytes: token.length,
    originalSizeBytes,
  };
}

export async function parseShareHash(
  hash: string
): Promise<{ project: BoardGameProject; mode: ShareMode } | null> {
  if (!hash) return null;
  let mode: ShareMode | null = null;
  let token = '';

  if (hash.startsWith('#share=')) {
    mode = 'studio';
    token = hash.slice('#share='.length);
  } else if (hash.startsWith('#play=')) {
    mode = 'play';
    token = hash.slice('#play='.length);
  } else {
    return null;
  }

  if (!token) return null;
  const json = await decompressString(token);
  const raw = JSON.parse(json);
  const parsed = unpackProject(raw);
  if (!parsed || !Array.isArray(parsed.tiles) || !parsed.system) {
    throw new Error('유효한 보드게임 데이터가 아닙니다.');
  }
  return { project: parsed, mode };
}
