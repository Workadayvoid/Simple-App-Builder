import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useRoute } from 'wouter';
import { useGetProject, useUpdateProject, useAiRefineProject } from '@workspace/api-client-react';
import {
  AppDesign, Page, WidgetNode, WidgetType, WidgetProps,
  createWidget, createDefaultDesign, createTodoTemplate,
  addWidget, removeWidget, updateWidgetProps, updateWidgetName,
  moveWidgetUp, moveWidgetDown, findWidget, isContainer, genId,
} from '@/lib/widgetTree';
import { generateRNCode } from '@/lib/codeGen';
import { WidgetCanvas } from '@/components/WidgetCanvas';
import { WidgetPalette } from '@/components/WidgetPalette';
import { WidgetTreePanel } from '@/components/WidgetTreePanel';
import { PropertiesPanel } from '@/components/PropertiesPanel';
import { CodePanel } from '@/components/CodePanel';
import { exportToExpo } from '@/lib/export';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import {
  ChevronLeft, Save, Download, Sparkles, Code2, Smartphone,
  Loader2, Plus, X, Undo2, Redo2, QrCode, Copy, Check
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type ViewMode = 'design' | 'code';

export default function Editor() {
  const [, params] = useRoute('/editor/:id');
  const projectId = parseInt(params?.id || '0');
  const { toast } = useToast();

  const { data: project, isLoading } = useGetProject(projectId);
  const updateProject = useUpdateProject();
  const aiRefine = useAiRefineProject();

  const [projectName, setProjectName] = useState('');
  const [design, setDesign] = useState<AppDesign | null>(null);
  const [currentPageId, setCurrentPageId] = useState<string>('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('design');
  const [isSaving, setIsSaving] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiResult, setAiResult] = useState('');
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);

  // History for undo/redo
  const historyRef = useRef<AppDesign[]>([]);
  const futureRef = useRef<AppDesign[]>([]);

  // Load project
  useEffect(() => {
    if (!project) return;
    setProjectName(project.name);
    let loaded: AppDesign;
    try {
      const raw = (project as any).widgetJson || (project as any).blockXml;
      if (raw && raw.startsWith('{')) {
        loaded = JSON.parse(raw);
      } else {
        // If template or blank, use defaults
        loaded = (project as any).templateType === 'todo'
          ? createTodoTemplate()
          : createDefaultDesign();
      }
    } catch {
      loaded = createDefaultDesign();
    }
    setDesign(loaded);
    setCurrentPageId(loaded.pages[0]?.id ?? '');
  }, [project]);

  const currentPage = design?.pages.find(p => p.id === currentPageId) ?? design?.pages[0] ?? null;

  const pushHistory = useCallback((prev: AppDesign) => {
    historyRef.current = [...historyRef.current.slice(-49), prev];
    futureRef.current = [];
  }, []);

  const setDesignWithHistory = useCallback((newDesign: AppDesign) => {
    setDesign(prev => {
      if (prev) pushHistory(prev);
      return newDesign;
    });
  }, [pushHistory]);

  const undo = useCallback(() => {
    if (!historyRef.current.length) return;
    setDesign(prev => {
      if (prev) futureRef.current = [prev, ...futureRef.current.slice(0, 49)];
      return historyRef.current.pop()!;
    });
  }, []);

  const redo = useCallback(() => {
    if (!futureRef.current.length) return;
    setDesign(prev => {
      if (prev) historyRef.current = [...historyRef.current.slice(-49), prev];
      return futureRef.current.shift()!;
    });
  }, []);

  // ── Page operations ───────────────────────────────────────────────
  const addPage = () => {
    if (!design) return;
    const name = `Page ${design.pages.length + 1}`;
    const newPage: Page = {
      id: genId(),
      name,
      root: { ...createWidget('screen'), name },
    };
    const next = { ...design, pages: [...design.pages, newPage] };
    setDesignWithHistory(next);
    setCurrentPageId(newPage.id);
  };

  const deletePage = (pageId: string) => {
    if (!design || design.pages.length <= 1) return;
    const next = { ...design, pages: design.pages.filter(p => p.id !== pageId) };
    setDesignWithHistory(next);
    if (currentPageId === pageId) setCurrentPageId(next.pages[0].id);
  };

  const renamePage = (pageId: string, name: string) => {
    if (!design) return;
    const next = {
      ...design,
      pages: design.pages.map(p => p.id === pageId ? { ...p, name } : p),
    };
    setDesign(next);
  };

  // ── Widget operations ─────────────────────────────────────────────
  const updatePageRoot = useCallback((newRoot: WidgetNode) => {
    if (!design || !currentPage) return;
    const next = {
      ...design,
      pages: design.pages.map(p => p.id === currentPage.id ? { ...p, root: newRoot } : p),
    };
    setDesignWithHistory(next);
  }, [design, currentPage, setDesignWithHistory]);

  const handleDrop = useCallback((parentId: string, type: WidgetType) => {
    if (!currentPage) return;
    const newWidget = createWidget(type);
    updatePageRoot(addWidget(currentPage.root, parentId, newWidget));
    setSelectedId(newWidget.id);
  }, [currentPage, updatePageRoot]);

  const handleDelete = useCallback((id: string) => {
    if (!currentPage || id === currentPage.root.id) return;
    updatePageRoot(removeWidget(currentPage.root, id));
    setSelectedId(null);
  }, [currentPage, updatePageRoot]);

  const handlePropsChange = useCallback((props: Partial<WidgetProps>) => {
    if (!currentPage || !selectedId) return;
    const next = {
      ...design!,
      pages: design!.pages.map(p =>
        p.id === currentPage.id
          ? { ...p, root: updateWidgetProps(p.root, selectedId, props) }
          : p
      ),
    };
    setDesign(next); // no history push for continuous slider drag
  }, [design, currentPage, selectedId]);

  const handleNameChange = useCallback((name: string) => {
    if (!currentPage || !selectedId) return;
    const next = {
      ...design!,
      pages: design!.pages.map(p =>
        p.id === currentPage.id
          ? { ...p, root: updateWidgetName(p.root, selectedId, name) }
          : p
      ),
    };
    setDesign(next);
  }, [design, currentPage, selectedId]);

  const handleMoveUp = useCallback((id: string) => {
    if (!currentPage) return;
    updatePageRoot(moveWidgetUp(currentPage.root, id));
  }, [currentPage, updatePageRoot]);

  const handleMoveDown = useCallback((id: string) => {
    if (!currentPage) return;
    updatePageRoot(moveWidgetDown(currentPage.root, id));
  }, [currentPage, updatePageRoot]);

  // ── Keyboard shortcuts ────────────────────────────────────────────
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) { e.preventDefault(); redo(); }
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement)) {
        handleDelete(selectedId);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [undo, redo, selectedId, handleDelete]);

  // ── Save ──────────────────────────────────────────────────────────
  const handleSave = async () => {
    if (!design || !project) return;
    setIsSaving(true);
    try {
      const code = generateRNCode(design);
      await updateProject.mutateAsync({
        id: project.id,
        data: { name: projectName, blockXml: JSON.stringify(design) } as any,
      });
      toast({ title: 'Saved!' });
    } catch (err: any) {
      toast({ title: 'Save failed', description: err.message, variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  // ── Export ────────────────────────────────────────────────────────
  const handleExport = async () => {
    if (!design) return;
    try {
      await exportToExpo(projectName, generateRNCode(design));
      toast({ title: 'Exported!', description: 'Expo ZIP downloading' });
    } catch (err: any) {
      toast({ title: 'Export failed', description: err.message, variant: 'destructive' });
    }
  };

  // ── AI Refine ─────────────────────────────────────────────────────
  const handleAiRefine = async () => {
    if (!design || !project) return;
    const code = generateRNCode(design);
    try {
      setAiModalOpen(true);
      setAiResult('');
      const res = await aiRefine.mutateAsync({ id: project.id, data: { blockJson: code } });
      setAiResult(res.refinedCode);
    } catch (err: any) {
      toast({ title: 'AI Error', description: err.message, variant: 'destructive' });
      setAiModalOpen(false);
    }
  };

  const handleCopyCode = async () => {
    const text = aiResult || (design ? generateRNCode(design) : '');
    await navigator.clipboard.writeText(text);
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 2000);
  };

  const selectedWidget = design && selectedId && currentPage
    ? findWidget(currentPage.root, selectedId)
    : null;

  if (isLoading || !design || !currentPage) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  const generatedCode = generateRNCode(design);

  return (
    <TooltipProvider delayDuration={300}>
      <div className="h-screen w-full flex flex-col bg-[#080b10] overflow-hidden text-foreground">

        {/* ── Toolbar ─────────────────────────────────────────────── */}
        <header className="h-12 shrink-0 border-b border-border/40 bg-card/60 backdrop-blur px-3 flex items-center gap-2 z-20">
          {/* Left */}
          <div className="flex items-center gap-1 shrink-0">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={() => window.location.href = import.meta.env.BASE_URL} className="h-8 w-8 text-muted-foreground">
                  <ChevronLeft className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Dashboard</TooltipContent>
            </Tooltip>
            <Input
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              className="w-36 h-7 bg-transparent border-transparent hover:border-border/50 focus-visible:ring-0 font-semibold text-sm px-2"
            />
          </div>

          {/* Page tabs — center */}
          <div className="flex-1 flex items-center gap-1 overflow-x-auto scrollbar-none px-2">
            {design.pages.map(pg => (
              <div
                key={pg.id}
                className={`shrink-0 flex items-center gap-1 px-3 h-7 rounded-md text-xs font-medium cursor-pointer transition-colors border
                  ${pg.id === currentPageId
                    ? 'bg-primary/10 border-primary/30 text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-secondary/50'
                  }`}
                onClick={() => { setCurrentPageId(pg.id); setSelectedId(null); }}
              >
                <span>{pg.name}</span>
                {design.pages.length > 1 && (
                  <button
                    className="ml-1 opacity-50 hover:opacity-100 hover:text-red-400"
                    onClick={(e) => { e.stopPropagation(); deletePage(pg.id); }}
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
            <button
              className="shrink-0 flex items-center gap-1 px-2 h-7 rounded-md text-xs text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors"
              onClick={addPage}
            >
              <Plus className="w-3 h-3" /> Page
            </button>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-1 shrink-0">
            {/* View toggle */}
            <div className="flex items-center bg-secondary/40 rounded-lg p-0.5 border border-border/40 mr-2">
              <button
                onClick={() => setViewMode('design')}
                className={`flex items-center gap-1.5 px-3 h-6 rounded-md text-xs font-medium transition-colors
                  ${viewMode === 'design' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground'}`}
              >
                <Smartphone className="w-3 h-3" /> Design
              </button>
              <button
                onClick={() => setViewMode('code')}
                className={`flex items-center gap-1.5 px-3 h-6 rounded-md text-xs font-medium transition-colors
                  ${viewMode === 'code' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground'}`}
              >
                <Code2 className="w-3 h-3" /> Code
              </button>
            </div>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={undo} className="h-7 w-7 text-muted-foreground">
                  <Undo2 className="w-3.5 h-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Undo (Ctrl+Z)</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={redo} className="h-7 w-7 text-muted-foreground">
                  <Redo2 className="w-3.5 h-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Redo (Ctrl+Y)</TooltipContent>
            </Tooltip>

            <div className="w-px h-4 bg-border/40 mx-1" />

            <Button variant="ghost" size="sm" onClick={() => setQrModalOpen(true)} className="h-7 px-2 text-muted-foreground hover:text-foreground text-xs gap-1.5">
              <QrCode className="w-3.5 h-3.5" />
            </Button>
            <Button variant="outline" size="sm" onClick={handleAiRefine} className="h-7 px-2.5 border-primary/30 text-primary hover:bg-primary/10 text-xs gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> AI
            </Button>
            <Button variant="outline" size="sm" onClick={handleExport} className="h-7 px-2.5 text-xs gap-1.5">
              <Download className="w-3.5 h-3.5" /> Export
            </Button>
            <Button size="sm" onClick={handleSave} disabled={isSaving} className="h-7 px-3 bg-primary text-xs gap-1.5 font-semibold">
              {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              Save
            </Button>
          </div>
        </header>

        {/* ── Main 3-column layout ─────────────────────────────────── */}
        <div className="flex-1 flex overflow-hidden">

          {/* Left panel: Palette (top) + Tree (bottom) */}
          <div className="w-52 shrink-0 border-r border-border/40 bg-card/30 flex flex-col overflow-hidden">
            <div className="flex-1 min-h-0 overflow-hidden">
              <WidgetPalette onDragStart={() => {}} />
            </div>
            <div className="h-48 shrink-0 overflow-hidden border-t border-border/30">
              <WidgetTreePanel
                root={currentPage.root}
                selectedId={selectedId}
                onSelect={setSelectedId}
                onDelete={handleDelete}
                onMoveUp={handleMoveUp}
                onMoveDown={handleMoveDown}
                onDropWidget={handleDrop}
              />
            </div>
          </div>

          {/* Center: Canvas or Code */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {viewMode === 'design' ? (
              <WidgetCanvas
                root={currentPage.root}
                selectedId={selectedId}
                onSelect={setSelectedId}
                onDrop={handleDrop}
              />
            ) : (
              <div className="flex-1 p-6 overflow-hidden">
                <div className="h-full flex flex-col gap-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Generated React Native Code</span>
                    <Button variant="outline" size="sm" onClick={handleCopyCode} className="h-7 text-xs border-border/40 gap-1.5">
                      {codeCopied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                      {codeCopied ? 'Copied!' : 'Copy'}
                    </Button>
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <CodePanel code={generatedCode} />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right panel: Properties */}
          <div className="w-64 shrink-0 border-l border-border/40 bg-card/30 flex flex-col overflow-hidden">
            <div className="h-9 shrink-0 border-b border-border/30 flex items-center px-4">
              <span className="text-[10px] font-bold tracking-widest uppercase text-muted-foreground">Properties</span>
            </div>
            <div className="flex-1 overflow-hidden">
              <PropertiesPanel
                widget={selectedWidget ?? null}
                onChange={handlePropsChange}
                onNameChange={handleNameChange}
              />
            </div>
          </div>
        </div>

        {/* ── AI Refine Modal ──────────────────────────────────────── */}
        <Dialog open={aiModalOpen} onOpenChange={setAiModalOpen}>
          <DialogContent className="max-w-3xl h-[80vh] bg-card border-border/50 flex flex-col p-0 overflow-hidden">
            <DialogHeader className="p-5 pb-2 shrink-0">
              <DialogTitle className="flex items-center gap-2 text-lg font-bold font-mono text-primary">
                <Sparkles className="w-5 h-5" /> AI Refined Code
              </DialogTitle>
              <p className="text-xs text-muted-foreground mt-1">Polished React Native code from your widget design.</p>
            </DialogHeader>
            <div className="flex-1 overflow-hidden p-5 pt-2 flex flex-col gap-2">
              {!aiResult ? (
                <div className="flex-1 flex flex-col items-center justify-center border border-dashed border-border/50 rounded-xl bg-background/50">
                  <Loader2 className="w-8 h-8 text-primary animate-spin mb-3" />
                  <p className="text-xs text-muted-foreground animate-pulse font-mono">Analyzing your design...</p>
                </div>
              ) : (
                <>
                  <div className="flex justify-end">
                    <Button variant="outline" size="sm" onClick={handleCopyCode} className="h-7 text-xs border-border/40 gap-1.5">
                      {codeCopied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                      {codeCopied ? 'Copied!' : 'Copy Code'}
                    </Button>
                  </div>
                  <div className="flex-1 overflow-hidden"><CodePanel code={aiResult} /></div>
                </>
              )}
            </div>
          </DialogContent>
        </Dialog>

        {/* ── QR Modal ─────────────────────────────────────────────── */}
        <Dialog open={qrModalOpen} onOpenChange={setQrModalOpen}>
          <DialogContent className="max-w-sm bg-card border-border/50">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 font-mono text-base">
                <QrCode className="w-4 h-4 text-primary" /> Test on Device
              </DialogTitle>
            </DialogHeader>
            <div className="flex flex-col items-center gap-4 py-2">
              <div className="p-3 bg-white rounded-xl">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent('https://snack.expo.dev/')}`}
                  width={200} height={200} alt="QR"
                  className="rounded"
                />
              </div>
              <p className="text-xs text-muted-foreground text-center leading-relaxed">
                Scan with Expo Go app → opens Expo Snack → paste your generated code to run on device.
              </p>
              <div className="flex gap-2 w-full">
                <Button variant="outline" size="sm" className="flex-1 h-8 text-xs gap-1.5" onClick={async () => {
                  await navigator.clipboard.writeText(generatedCode);
                  toast({ title: 'Code copied for Expo Snack!' });
                }}>
                  <Copy className="w-3.5 h-3.5" /> Copy RN Code
                </Button>
                <Button size="sm" className="flex-1 h-8 text-xs bg-primary gap-1.5" onClick={() => window.open('https://snack.expo.dev/', '_blank')}>
                  Open Snack ↗
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}
