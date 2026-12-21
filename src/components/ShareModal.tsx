import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  X,
  Link2,
  Copy,
  Check,
  Play,
  LayoutGrid,
  ExternalLink,
  QrCode,
  Globe,
  Sparkles,
} from 'lucide-react';
import { BoardGameProject } from '../types/game';
import { createShareUrl, ShareMode } from '../utils/shareUtils';

interface ShareModalProps {
  project: BoardGameProject;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({ project, onClose }) => {
  const [mode, setMode] = useState<ShareMode>('studio');
  const [shareUrl, setShareUrl] = useState<string>('');
  const [stats, setStats] = useState<{ payload: number; original: number } | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [qrTooLarge, setQrTooLarge] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const isLocalhost =
    window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

  useEffect(() => {
    let cancelled = false;
    setCopied(false);
    createShareUrl(project, mode).then(async ({ url, payloadSizeBytes, originalSizeBytes }) => {
      if (cancelled) return;
      setShareUrl(url);
      setStats({ payload: payloadSizeBytes, original: originalSizeBytes });

      if (url.length <= 2900) {
        try {
          const dataUrl = await QRCode.toDataURL(url, {
            errorCorrectionLevel: 'L',
            margin: 1,
            width: 176,
            color: { dark: '#0F172A', light: '#FFFFFF' },
          });
          if (!cancelled) {
            setQrDataUrl(dataUrl);
            setQrTooLarge(false);
          }
        } catch {
          if (!cancelled) {
            setQrDataUrl(null);
            setQrTooLarge(true);
          }
        }
      } else {
        setQrDataUrl(null);
        setQrTooLarge(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [project, mode]);

  const handleCopy = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback select
      const input = document.getElementById('boardcraft-share-url-input') as HTMLInputElement | null;
      if (input) {
        input.select();
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
      }
    }
  };

  const compressionRatio =
    stats && stats.original > 0
      ? Math.max(0, Math.round((1 - stats.payload / stats.original) * 100))
      : 0;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-indigo-600">
              <Link2 className="h-4 w-4" />
              온라인 공유 링크 생성
            </div>
            <h2 className="mt-0.5 text-lg font-black text-slate-900">
              “{project.name}” 링크로 공유하기
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              보드판·카드·말·클릭 시스템 규칙 전체를 링크에 압축해 서버 없이 즉시 공유합니다.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Share Mode Selector */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setMode('studio')}
            className={`flex items-start gap-3 rounded-2xl border p-3.5 text-left transition cursor-pointer ${
              mode === 'studio'
                ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600'
                : 'border-slate-200 bg-white hover:bg-slate-50'
            }`}
          >
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                mode === 'studio' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs font-extrabold text-slate-900">스튜디오 전체 공유</div>
              <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                받는 사람이 보드·카드·규칙을 보고 복제하거나 인쇄할 수 있습니다.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setMode('play')}
            className={`flex items-start gap-3 rounded-2xl border p-3.5 text-left transition cursor-pointer ${
              mode === 'play'
                ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600'
                : 'border-slate-200 bg-white hover:bg-slate-50'
            }`}
          >
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                mode === 'play' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'
              }`}
            >
              <Play className="h-4 w-4 fill-current" />
            </div>
            <div>
              <div className="text-xs font-extrabold text-slate-900">바로 플레이 공유</div>
              <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                링크를 열자마자 테스트 플레이 화면으로 진입해 즉시 즐길 수 있습니다.
              </p>
            </div>
          </button>
        </div>

        {/* Link Input + Copy + Open in New Tab */}
        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500">생성된 공유 URL</span>
            {stats && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                <Sparkles className="h-3 w-3" />
                {compressionRatio}% 압축됨 ({(stats.payload / 1024).toFixed(1)} KB)
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <input
              id="boardcraft-share-url-input"
              type="text"
              readOnly
              value={shareUrl}
              onClick={(e) => (e.target as HTMLInputElement).select()}
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-mono text-slate-700 focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleCopy}
              className={`flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold text-white shadow-xs transition cursor-pointer ${
                copied ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-indigo-600 hover:bg-indigo-700'
              }`}
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? '복사 완료!' : '링크 복사'}
            </button>
          </div>
          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] text-slate-400">
              상대방이 열어도 상대방의 기존 프로젝트는 덮어쓰지 않고 안전하게 미리보기 됩니다.
            </span>
            {shareUrl && (
              <a
                href={shareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-700"
              >
                새 탭에서 테스트
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>

        {/* QR Code & Hosting Tip */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 items-center">
          <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-3">
            {qrDataUrl ? (
              <>
                <img src={qrDataUrl} alt="공유 QR 코드" className="h-36 w-36" />
                <span className="mt-1.5 text-[10px] font-bold text-slate-500">
                  스캔해서 바로 열기
                </span>
              </>
            ) : (
              <div className="flex h-36 w-36 flex-col items-center justify-center text-center text-slate-400 px-2">
                <QrCode className="h-8 w-8 mb-1.5 opacity-50" />
                <span className="text-[10px] font-semibold">
                  {qrTooLarge
                    ? '게임 데이터가 커서 QR 대신 위 링크 복사를 사용해 주세요.'
                    : 'QR 생성 중...'}
                </span>
              </div>
            )}
          </div>

          <div className="space-y-2.5 text-xs text-slate-600 leading-relaxed">
            <div className="flex items-center gap-1.5 font-extrabold text-slate-900">
              <Globe className="h-4 w-4 text-indigo-600" />
              공유 링크 작동 안내
            </div>
            <ul className="list-disc pl-4 space-y-1 text-[11px]">
              <li>
                별도 로그인이나 데이터베이스 없이 <strong>보드·카드·말·규칙 데이터 전체가 URL에 안전하게 압축</strong>되어 담깁니다.
              </li>
              <li>
                링크를 받은 친구는 클릭 즉시 보드게임을 열어 <strong>테스트 플레이</strong>하거나 <strong>A4 인쇄</strong>할 수 있습니다.
              </li>
              {isLocalhost && (
                <li className="text-amber-700 font-semibold">
                  현재 로컬 주소(<code className="rounded bg-amber-100 px-1">localhost</code>)에서 실행 중입니다. 외부 친구에게 보내려면 Vercel·Netlify·GitHub Pages 등에 배포한 뒤 링크를 복사해 주세요!
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
