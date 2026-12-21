import { BoardGameProject, TILE_TYPE_META } from '../types/game';

export function downloadProjectJson(project: BoardGameProject) {
  const data = JSON.stringify(project, null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${project.name.replace(/\s+/g, '_')}_boardcraft.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportSvgElementToPng(svgEl: SVGSVGElement | null, filename: string, scale = 2) {
  if (!svgEl) return;
  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  const viewBox = svgEl.getAttribute('viewBox') || '0 0 800 600';
  const [, , vbW, vbH] = viewBox.split(' ').map(Number);
  const w = vbW || 800;
  const h = vbH || 600;
  clone.setAttribute('width', String(w));
  clone.setAttribute('height', String(h));
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

  const serialized = new XMLSerializer().serializeToString(clone);
  const svgBlob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = w * scale;
    canvas.height = h * scale;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0, w, h);
      const pngUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = pngUrl;
      a.download = filename;
      a.click();
    }
    URL.revokeObjectURL(url);
  };
  img.src = url;
}

export function exportSvgElementToSvg(svgEl: SVGSVGElement | null, filename: string) {
  if (!svgEl) return;
  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const serialized = new XMLSerializer().serializeToString(clone);
  const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function describeWinCondition(project: BoardGameProject): string {
  const { winCondition, resources } = project.system;
  switch (winCondition.type) {
    case 'vp_target':
      return `가장 먼저 승점(VP) ${winCondition.targetValue}점에 도달한 플레이어가 승리합니다.`;
    case 'resource_target': {
      const res = resources.find((r) => r.id === winCondition.resourceId) || resources[0];
      return `가장 먼저 ${res ? res.name : '자원'} ${winCondition.targetValue} 이상을 모은 플레이어가 승리합니다.`;
    }
    case 'reach_goal':
      return `보드 위의 '목표(👑)' 칸에 가장 먼저 도착한 플레이어가 즉시 승리합니다.`;
    case 'max_rounds':
      return `총 ${winCondition.maxRounds} 라운드 종료 후 승점(VP)이 가장 높은 플레이어가 승리합니다.`;
    case 'last_standing':
      return `다른 모든 플레이어의 체력이 0이 될 때까지 생존한 최후의 1인이 승리합니다.`;
    default:
      return '승리 조건을 달성한 플레이어가 승리합니다.';
  }
}

export function describeTriggerLabel(trigger: string): string {
  if (trigger === 'pass_start') return '출발 칸 통과';
  const meta = TILE_TYPE_META[trigger as keyof typeof TILE_TYPE_META];
  return meta ? `${meta.label} 칸 도착` : trigger;
}
