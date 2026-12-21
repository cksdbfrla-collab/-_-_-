import React, { useEffect, useRef, useState } from 'react';
import {
  LayoutGrid,
  Layers,
  Sliders,
  Play,
  Printer,
  Undo2,
  Redo2,
  FolderOpen,
  Upload,
  Check,
  X,
  Sparkles,
  FilePlus2,
  Share2,
  Link2,
  Save,
  RotateCcw,
} from 'lucide-react';
import { BoardGameProject, StudioTab } from './types/game';
import { createBlankProject, STARTER_TEMPLATES } from './data/templates';
import { BoardEditor } from './components/BoardEditor';
import { CardsPiecesStudio } from './components/CardsPiecesStudio';
import { SystemDesigner } from './components/SystemDesigner';
import { PlaytestSandbox } from './components/PlaytestSandbox';
import { PrintStudio } from './components/PrintStudio';
import { ShareModal } from './components/ShareModal';
import { parseShareHash } from './utils/shareUtils';

const STORAGE_KEY = 'boardcraft_studio_project_v1';

function loadSavedProject(): BoardGameProject {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as BoardGameProject;
      if (parsed && parsed.tiles && parsed.system) {
        return parsed;
      }
    }
  } catch {
    // Ignore corrupt localStorage
  }
  return STARTER_TEMPLATES[0];
}

export function App() {
  const [project, setProject] = useState<BoardGameProject>(() => loadSavedProject());
  const [history, setHistory] = useState<BoardGameProject[]>([]);
  const [future, setFuture] = useState<BoardGameProject[]>([]);
  const [activeTab, setActiveTab] = useState<StudioTab>(() =>
    window.location.hash.startsWith('#play=') ? 'playtest' : 'board'
  );
  const [showTemplates, setShowTemplates] = useState<boolean>(false);
  const [showShareModal, setShowShareModal] = useState<boolean>(false);
  const [isViewingShared, setIsViewingShared] = useState<boolean>(false);
  const [shareError, setShareError] = useState<string | null>(null);
  const [savedIndicator, setSavedIndicator] = useState<boolean>(true);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Load incoming shared project from URL hash (#share=... or #play=...)
  useEffect(() => {
    const loadFromHash = async () => {
      const hash = window.location.hash;
      if (!hash.startsWith('#share=') && !hash.startsWith('#play=')) return;
      try {
        const result = await parseShareHash(hash);
        if (result) {
          setProject(result.project);
          setIsViewingShared(true);
          setShareError(null);
          setShowShareModal(false);
          if (result.mode === 'play') {
            setActiveTab('playtest');
          }
        }
      } catch {
        setShareError('공유 링크가 손상되었거나 형식이 올바르지 않습니다.');
      }
    };

    loadFromHash();
    window.addEventListener('hashchange', loadFromHash);
    return () => window.removeEventListener('hashchange', loadFromHash);
  }, []);

  // Auto-save to localStorage (only when editing own workspace, not while previewing a friend's shared link)
  useEffect(() => {
    if (isViewingShared) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
      setSavedIndicator(true);
    } catch {
      // Storage quota fallback
    }
  }, [project, isViewingShared]);

  const handleSaveSharedToWorkspace = () => {
    setIsViewingShared(false);
    window.history.replaceState(null, '', window.location.pathname);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
      setSavedIndicator(true);
    } catch {
      // ignore
    }
  };

  const handleReturnToOwnProject = () => {
    setIsViewingShared(false);
    window.history.replaceState(null, '', window.location.pathname);
    setProject(loadSavedProject());
    setHistory([]);
    setFuture([]);
  };

  const commitProjectChange = (next: BoardGameProject) => {
    setHistory((prev) => [...prev.slice(-24), project]);
    setFuture([]);
    setSavedIndicator(false);
    setProject({ ...next, updatedAt: new Date().toISOString() });
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setFuture((prev) => [project, ...prev]);
    setProject(previous);
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((prev) => prev.slice(1));
    setHistory((prev) => [...prev, project]);
    setProject(next);
  };

  const handleLoadTemplate = (tpl: BoardGameProject) => {
    commitProjectChange(structuredClone(tpl));
    setShowTemplates(false);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as BoardGameProject;
        if (parsed && Array.isArray(parsed.tiles) && parsed.system) {
          commitProjectChange(parsed);
          alert(`"${parsed.name}" 프로젝트를 불러왔습니다!`);
        } else {
          alert('올바른 BoardCraft JSON 파일이 아닙니다.');
        }
      } catch {
        alert('JSON 파일을 읽는 중 오류가 발생했습니다.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const navItems: Array<{
    id: StudioTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }> = [
    { id: 'board', label: '보드판', icon: LayoutGrid },
    { id: 'cards', label: '카드 · 말', icon: Layers },
    { id: 'system', label: '시스템 설계', icon: Sliders, badge: '클릭 완성' },
    { id: 'playtest', label: '테스트 플레이', icon: Play },
    { id: 'print', label: '인쇄 · 출력', icon: Printer },
  ];

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#F4F5F8] text-slate-900">
      {/* Top Figma/Canva Studio Header */}
      <header className="no-print z-20 flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        {/* Left: Brand & Editable Project Name */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-2 shrink-0">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm font-black text-sm">
              B
            </div>
            <span className="hidden sm:inline text-sm font-black tracking-tight text-slate-900">
              BoardCraft
            </span>
          </div>

          <div className="h-5 w-px bg-slate-200" />

          <div className="flex items-center gap-1.5 min-w-0">
            <input
              type="text"
              value={project.name}
              onChange={(e) => commitProjectChange({ ...project, name: e.target.value })}
              aria-label="프로젝트 이름"
              className="w-28 lg:w-40 truncate rounded-lg border border-transparent px-2 py-1 text-xs font-extrabold text-slate-800 hover:border-slate-200 focus:border-indigo-500 focus:bg-slate-50 focus:outline-none"
            />
            <span
              className="hidden xl:inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700"
              title="브라우저에 자동 저장됩니다"
            >
              <Check className="h-3 w-3" />
              {savedIndicator ? '저장됨' : '저장 중'}
            </span>
          </div>
        </div>

        {/* Center: Primary Mode Switcher */}
        <nav className="flex shrink-0 items-center gap-1 rounded-2xl bg-slate-100 p-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 lg:px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  active
                    ? 'bg-white text-indigo-700 shadow-xs ring-1 ring-slate-200/80'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-indigo-600' : 'text-slate-400'}`} />
                <span>{item.label}</span>
                {item.badge && (
                  <span
                    className={`hidden xl:inline whitespace-nowrap rounded-full px-1.5 py-0.5 text-[9px] font-extrabold ${
                      active
                        ? 'bg-indigo-100 text-indigo-700'
                        : 'bg-slate-200/80 text-slate-600'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Undo/Redo, Templates, Import */}
        <div className="flex items-center gap-1.5">
          <div className="hidden md:flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length === 0}
              className="rounded-lg p-1.5 text-slate-600 hover:bg-white disabled:opacity-35"
              title="실행 취소"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={future.length === 0}
              className="rounded-lg p-1.5 text-slate-600 hover:bg-white disabled:opacity-35"
              title="다시 실행"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowTemplates(true)}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 lg:px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/60 hover:text-indigo-700 transition cursor-pointer"
          >
            <FolderOpen className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">템플릿</span>
          </button>

          <button
            type="button"
            onClick={() => setShowShareModal(true)}
            className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-extrabold text-white shadow-xs hover:bg-indigo-700 transition cursor-pointer"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>공유</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="hidden sm:flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
            title="JSON 프로젝트 불러오기"
          >
            <Upload className="h-3.5 w-3.5" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleImportJson}
            className="hidden"
          />
        </div>
      </header>

      {/* Incoming Shared Project Banner */}
      {isViewingShared && (
        <div className="no-print z-10 flex flex-wrap items-center justify-between gap-2 border-b border-indigo-200 bg-indigo-600 px-4 py-2 text-white">
          <div className="flex items-center gap-2 text-xs font-bold">
            <Link2 className="h-4 w-4 shrink-0 text-indigo-200" />
            <span>
              공유된 보드게임 <strong className="underline underline-offset-2">{project.name}</strong>을(를) 열었습니다. (내 기존 프로젝트는 안전하게 보관 중입니다)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSaveSharedToWorkspace}
              className="flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-extrabold text-indigo-700 hover:bg-indigo-50 cursor-pointer"
            >
              <Save className="h-3 w-3" />
              내 작업 공간에 저장
            </button>
            <button
              type="button"
              onClick={handleReturnToOwnProject}
              className="flex items-center gap-1 rounded-lg bg-indigo-500/80 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-indigo-500 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              내 프로젝트로 돌아가기
            </button>
          </div>
        </div>
      )}

      {shareError && (
        <div className="no-print flex items-center justify-between border-b border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700">
          <span>⚠️ {shareError}</span>
          <button
            type="button"
            onClick={() => setShareError(null)}
            className="rounded p-1 hover:bg-rose-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Main Studio Workspace */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {activeTab === 'board' && (
          <BoardEditor project={project} onChange={commitProjectChange} />
        )}
        {activeTab === 'cards' && (
          <CardsPiecesStudio project={project} onChange={commitProjectChange} />
        )}
        {activeTab === 'system' && (
          <SystemDesigner
            project={project}
            onChange={commitProjectChange}
            onNavigateTab={(tab) => setActiveTab(tab)}
          />
        )}
        {activeTab === 'playtest' && (
          <PlaytestSandbox
            key={`${project.id}-${isViewingShared ? 'shared' : 'own'}`}
            project={project}
          />
        )}
        {activeTab === 'print' && (
          <PrintStudio project={project} onOpenShare={() => setShowShareModal(true)} />
        )}
      </div>

      {/* Online Share Link Modal */}
      {showShareModal && (
        <ShareModal project={project} onClose={() => setShowShareModal(false)} />
      )}

      {/* Starter Templates Modal */}
      {showTemplates && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs"
          onClick={() => setShowTemplates(false)}
        >
          <div
            className="w-full max-w-3xl rounded-3xl bg-white p-6 shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-indigo-600">
                  <Sparkles className="h-4 w-4" />
                  스타터 템플릿 갤러리
                </div>
                <h2 className="text-lg font-black text-slate-900 mt-0.5">
                  원하는 보드게임 템플릿으로 바로 시작하세요
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowTemplates(false)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {STARTER_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => handleLoadTemplate(tpl)}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-left transition hover:border-indigo-500 hover:bg-indigo-50/40 hover:shadow-md cursor-pointer"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[10px] font-extrabold text-white"
                        style={{ backgroundColor: tpl.themeColor }}
                      >
                        {tpl.boardType === 'track'
                          ? '순환 트랙'
                          : tpl.boardType === 'hex'
                            ? '육각(Hex) 전략맵'
                            : '사각 그리드'}
                      </span>
                      <span className="text-[11px] font-bold text-slate-400">
                        {tpl.tiles.length}칸 · 카드 {tpl.cards.length}종
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-sm font-extrabold text-slate-900 group-hover:text-indigo-700">
                      {tpl.name}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500 leading-relaxed">{tpl.tagline}</p>
                  </div>
                  <div className="mt-3 text-[11px] font-extrabold text-indigo-600">
                    이 템플릿 불러오기 →
                  </div>
                </button>
              ))}

              {/* Blank Project Option */}
              <button
                type="button"
                onClick={() => handleLoadTemplate(createBlankProject())}
                className="group flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white p-6 text-center transition hover:border-indigo-500 hover:bg-indigo-50/30 cursor-pointer"
              >
                <FilePlus2 className="h-7 w-7 text-slate-400 group-hover:text-indigo-600 mb-2" />
                <div className="text-sm font-extrabold text-slate-800 group-hover:text-indigo-700">
                  빈 캔버스에서 새로 만들기
                </div>
                <div className="mt-1 text-xs text-slate-400">
                  기본 14칸 트랙과 2장의 카드로 가볍게 시작
                </div>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
