import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useRoute } from 'wouter';
import * as Blockly from 'blockly/core';
import { TOOLBOX_XML, initBlocks, generateReactNativeCode } from '@/lib/blocks';
import { useGetProject, useUpdateProject, useAiRefineProject } from '@workspace/api-client-react';
import { CodePanel } from '@/components/CodePanel';
import { PhonePreview } from '@/components/PhonePreview';
import { PropertiesSidebar } from '@/components/PropertiesSidebar';
import { exportToExpo } from '@/lib/export';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  ChevronLeft, Save, Download, Sparkles, Smartphone, Code2,
  Loader2, Play, Undo2, Redo2, Upload, FileCode2, QrCode, X, Copy, Check
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const workspaceRef = { current: null as Blockly.WorkspaceSvg | null };

type RightTab = 'properties' | 'preview' | 'code';

export default function Editor() {
  const [, params] = useRoute('/editor/:id');
  const projectId = parseInt(params?.id || '0');
  const { toast } = useToast();

  const blocklyDiv = useRef<HTMLDivElement>(null);
  const xmlInputRef = useRef<HTMLInputElement>(null);

  const [code, setCode] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [rightTab, setRightTab] = useState<RightTab>('preview');
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiResult, setAiResult] = useState('');
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);
  const [selectedBlock, setSelectedBlock] = useState<Blockly.BlockSvg | null>(null);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const { data: project, isLoading } = useGetProject(projectId);
  const updateProject = useUpdateProject();
  const aiRefine = useAiRefineProject();

  const updateUndoRedo = useCallback(() => {
    if (!workspaceRef.current) return;
    setCanUndo(workspaceRef.current.undoStack_.length > 0);
    setCanRedo(workspaceRef.current.redoStack_.length > 0);
  }, []);

  useEffect(() => {
    if (!blocklyDiv.current || isLoading || !project) return;
    if (workspaceRef.current) return;

    initBlocks();

    workspaceRef.current = Blockly.inject(blocklyDiv.current, {
      toolbox: TOOLBOX_XML,
      theme: Blockly.Theme.defineTheme('dark', {
        base: Blockly.Themes.Classic,
        componentStyles: {
          workspaceBackgroundColour: '#0f1115',
          toolboxBackgroundColour: '#0f1115',
          toolboxForegroundColour: '#e2e8f0',
          flyoutBackgroundColour: '#1e293b',
          flyoutForegroundColour: '#e2e8f0',
          flyoutOpacity: 0.95,
          scrollbarColour: '#334155',
          insertionMarkerColour: '#fff',
          insertionMarkerOpacity: 0.3,
          markerColour: '#fff',
          cursorColour: '#fff'
        }
      }),
      grid: { spacing: 25, length: 3, colour: '#1e293b', snap: true },
      zoom: { controls: true, wheel: true, startScale: 0.9, maxScale: 3, minScale: 0.3, scaleSpeed: 1.2 },
      trashcan: true,
      move: { scrollbars: { horizontal: true, vertical: true }, drag: true, wheel: true }
    });

    setProjectName(project.name);

    if (project.blockXml) {
      try {
        const dom = Blockly.utils.xml.textToDom(project.blockXml);
        Blockly.Xml.domToWorkspace(dom, workspaceRef.current);
      } catch (e) {
        console.error("Failed to parse XML", e);
      }
    }

    const onChange = (event: Blockly.Events.Abstract) => {
      if (!workspaceRef.current) return;
      const newCode = generateReactNativeCode(workspaceRef.current);
      setCode(newCode);
      updateUndoRedo();

      // Track selected block
      if (event.type === Blockly.Events.SELECTED) {
        const selEvent = event as any;
        const blockId = selEvent.newElementId;
        if (blockId && workspaceRef.current) {
          const block = workspaceRef.current.getBlockById(blockId);
          setSelectedBlock(block as Blockly.BlockSvg | null);
          if (block) setRightTab('properties');
        } else {
          setSelectedBlock(null);
        }
      }
    };

    workspaceRef.current.addChangeListener(onChange);
    const newCode = generateReactNativeCode(workspaceRef.current);
    setCode(newCode);

    return () => {
      if (workspaceRef.current) {
        workspaceRef.current.dispose();
        workspaceRef.current = null;
      }
    };
  }, [isLoading, project, updateUndoRedo]);

  const handleFieldChange = useCallback((blockId: string, fieldName: string, value: string) => {
    if (!workspaceRef.current) return;
    const block = workspaceRef.current.getBlockById(blockId);
    if (!block) return;
    block.setFieldValue(value, fieldName);
    // Trigger re-render of properties to reflect new value
    setSelectedBlock(block as Blockly.BlockSvg);
  }, []);

  const handleUndo = () => {
    workspaceRef.current?.undo(false);
    updateUndoRedo();
  };

  const handleRedo = () => {
    workspaceRef.current?.undo(true);
    updateUndoRedo();
  };

  const handleSave = async () => {
    if (!workspaceRef.current || !project) return;
    setIsSaving(true);
    try {
      const xml = Blockly.Xml.workspaceToDom(workspaceRef.current);
      const xmlText = Blockly.Xml.domToText(xml);
      await updateProject.mutateAsync({
        id: project.id,
        data: { name: projectName, blockXml: xmlText }
      });
      toast({ title: "Saved successfully" });
    } catch (err: any) {
      toast({ title: "Failed to save", description: err.message, variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleExport = async () => {
    if (!project) return;
    try {
      await exportToExpo(projectName || project.name, code);
      toast({ title: "Exported successfully", description: "Your Expo ZIP is downloading" });
    } catch (err: any) {
      toast({ title: "Export failed", description: err.message, variant: "destructive" });
    }
  };

  const handleExportXml = () => {
    if (!workspaceRef.current) return;
    const xml = Blockly.Xml.workspaceToDom(workspaceRef.current);
    const xmlText = Blockly.Xml.domToText(xml);
    const blob = new Blob([xmlText], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projectName || 'project'}.xml`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "XML exported", description: "Share this file with others to remix your project" });
  };

  const handleImportXml = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !workspaceRef.current) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const xmlText = ev.target?.result as string;
        const dom = Blockly.utils.xml.textToDom(xmlText);
        workspaceRef.current!.clear();
        Blockly.Xml.domToWorkspace(dom, workspaceRef.current!);
        toast({ title: "XML imported successfully" });
      } catch (err: any) {
        toast({ title: "Import failed", description: "Invalid XML file", variant: "destructive" });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleAiRefine = async () => {
    if (!workspaceRef.current || !project) return;
    const xml = Blockly.Xml.workspaceToDom(workspaceRef.current);
    const xmlText = Blockly.Xml.domToText(xml);
    try {
      setAiModalOpen(true);
      setAiResult('');
      const res = await aiRefine.mutateAsync({ id: project.id, data: { blockJson: xmlText } });
      setAiResult(res.refinedCode);
    } catch (err: any) {
      toast({ title: "AI Error", description: err.message, variant: "destructive" });
      setAiModalOpen(false);
    }
  };

  const handleCopyCode = async () => {
    await navigator.clipboard.writeText(aiResult || code);
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 2000);
  };

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent('https://snack.expo.dev/')}`;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Play className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <TooltipProvider delayDuration={300}>
      <div className="h-screen w-full flex flex-col bg-background overflow-hidden text-foreground">
        {/* Hidden XML file input */}
        <input ref={xmlInputRef} type="file" accept=".xml" className="hidden" onChange={handleImportXml} />

        {/* Toolbar */}
        <header className="h-14 shrink-0 border-b border-border/50 bg-card/80 backdrop-blur px-3 flex items-center justify-between z-10 gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={() => window.location.href = import.meta.env.BASE_URL} className="text-muted-foreground hover:text-foreground shrink-0 h-8 w-8">
                  <ChevronLeft className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Back to Dashboard</TooltipContent>
            </Tooltip>
            <Input
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              className="w-40 h-8 bg-transparent border-transparent hover:border-border/50 focus-visible:ring-primary/20 font-mono font-bold text-base px-2 rounded-md"
            />
            {/* Undo / Redo */}
            <div className="flex items-center gap-0.5 ml-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" onClick={handleUndo} disabled={!canUndo} className="h-8 w-8 text-muted-foreground hover:text-foreground disabled:opacity-30">
                    <Undo2 className="w-3.5 h-3.5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Undo (Ctrl+Z)</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" onClick={handleRedo} disabled={!canRedo} className="h-8 w-8 text-muted-foreground hover:text-foreground disabled:opacity-30">
                    <Redo2 className="w-3.5 h-3.5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Redo (Ctrl+Y)</TooltipContent>
              </Tooltip>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Import / Export XML */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={() => xmlInputRef.current?.click()} className="h-8 w-8 text-muted-foreground hover:text-foreground">
                  <Upload className="w-3.5 h-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Import XML</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={handleExportXml} className="h-8 w-8 text-muted-foreground hover:text-foreground">
                  <FileCode2 className="w-3.5 h-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Export XML</TooltipContent>
            </Tooltip>

            <div className="w-px h-5 bg-border/50 mx-0.5" />

            {/* QR */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={() => setQrModalOpen(true)} className="h-8 w-8 text-muted-foreground hover:text-foreground">
                  <QrCode className="w-3.5 h-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Expo QR Preview</TooltipContent>
            </Tooltip>

            <div className="w-px h-5 bg-border/50 mx-0.5" />

            <Button variant="outline" size="sm" onClick={handleAiRefine} className="rounded-lg h-8 px-3 border-primary/30 text-primary hover:bg-primary/10 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 mr-1.5" />
              AI Refine
            </Button>
            <Button variant="outline" size="sm" onClick={handleExport} className="rounded-lg h-8 px-3 bg-secondary border-border/50 text-xs font-semibold">
              <Download className="w-3.5 h-3.5 mr-1.5" />
              Export ZIP
            </Button>
            <Button size="sm" onClick={handleSave} disabled={isSaving} className="rounded-lg h-8 px-3 bg-primary hover:bg-primary/90 shadow-md shadow-primary/20 font-semibold text-xs">
              {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : <Save className="w-3.5 h-3.5 mr-1.5" />}
              Save
            </Button>
          </div>
        </header>

        {/* Main Workspace */}
        <div className="flex-1 flex overflow-hidden">
          {/* Blockly Area */}
          <div className="flex-1 h-full relative" ref={blocklyDiv} />

          {/* Right Panel */}
          <div className="w-[380px] shrink-0 border-l border-border/50 bg-[#0f1115] flex flex-col z-10 shadow-2xl">
            {/* Tab bar */}
            <div className="h-10 shrink-0 border-b border-border/50 flex items-stretch bg-card/50">
              {(['properties', 'preview', 'code'] as RightTab[]).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setRightTab(tab)}
                  className={`flex-1 text-xs font-semibold tracking-wide uppercase transition-colors relative
                    ${rightTab === tab
                      ? 'text-primary bg-background/50'
                      : 'text-muted-foreground hover:text-foreground'}`}
                >
                  {tab === 'properties' && '⚙ Props'}
                  {tab === 'preview' && <span className="flex items-center justify-center gap-1"><Smartphone className="w-3 h-3" />Preview</span>}
                  {tab === 'code' && <span className="flex items-center justify-center gap-1"><Code2 className="w-3 h-3" />Code</span>}
                  {rightTab === tab && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-t" />
                  )}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div className="flex-1 overflow-hidden">
              {rightTab === 'properties' && (
                <PropertiesSidebar
                  selectedBlock={selectedBlock}
                  onFieldChange={handleFieldChange}
                />
              )}
              {rightTab === 'code' && (
                <div className="h-full p-4">
                  <CodePanel code={code} />
                </div>
              )}
              {rightTab === 'preview' && (
                <div className="h-full p-4">
                  <PhonePreview code={code} />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* AI Refine Modal */}
        <Dialog open={aiModalOpen} onOpenChange={setAiModalOpen}>
          <DialogContent className="max-w-3xl h-[80vh] bg-card border-border/50 flex flex-col p-0 overflow-hidden">
            <DialogHeader className="p-6 pb-2 shrink-0">
              <DialogTitle className="flex items-center text-xl font-bold font-mono text-primary">
                <Sparkles className="w-5 h-5 mr-2" />
                AI Refined Code
              </DialogTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Polished React Native code generated from your blocks.
              </p>
            </DialogHeader>
            <div className="flex-1 overflow-hidden p-6 pt-2 flex flex-col gap-3">
              {!aiResult ? (
                <div className="w-full flex-1 flex flex-col items-center justify-center border border-border/50 border-dashed rounded-xl bg-background/50">
                  <Loader2 className="w-8 h-8 text-primary animate-spin mb-4" />
                  <p className="text-muted-foreground font-mono text-sm animate-pulse">Analyzing blocks and writing code...</p>
                </div>
              ) : (
                <>
                  <div className="flex justify-end">
                    <Button variant="outline" size="sm" onClick={handleCopyCode} className="h-8 rounded-lg border-border/50 text-xs">
                      {codeCopied ? <Check className="w-3.5 h-3.5 mr-1.5 text-green-400" /> : <Copy className="w-3.5 h-3.5 mr-1.5" />}
                      {codeCopied ? 'Copied!' : 'Copy Code'}
                    </Button>
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <CodePanel code={aiResult} />
                  </div>
                </>
              )}
            </div>
          </DialogContent>
        </Dialog>

        {/* Expo QR Modal */}
        <Dialog open={qrModalOpen} onOpenChange={setQrModalOpen}>
          <DialogContent className="max-w-sm bg-card border-border/50">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 font-mono text-lg">
                <QrCode className="w-5 h-5 text-primary" />
                Test on Device
              </DialogTitle>
            </DialogHeader>
            <div className="flex flex-col items-center gap-4 py-2">
              <div className="p-3 bg-white rounded-xl shadow-lg">
                <img
                  src={qrUrl}
                  alt="Expo Snack QR Code"
                  width={220}
                  height={220}
                  className="rounded-md"
                />
              </div>
              <div className="text-center space-y-1">
                <p className="text-sm font-semibold">Scan with Expo Go</p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Opens Expo Snack. Paste your code there to run it on your physical device via the Expo Go app.
                </p>
              </div>
              <div className="w-full flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 h-9 border-border/50 text-xs"
                  onClick={async () => {
                    await navigator.clipboard.writeText(code);
                    toast({ title: "Code copied!", description: "Paste it into Expo Snack" });
                  }}
                >
                  <Copy className="w-3.5 h-3.5 mr-1.5" />
                  Copy RN Code
                </Button>
                <Button
                  size="sm"
                  className="flex-1 h-9 bg-primary hover:bg-primary/90 text-xs font-semibold"
                  onClick={() => window.open('https://snack.expo.dev/', '_blank')}
                >
                  <Smartphone className="w-3.5 h-3.5 mr-1.5" />
                  Open Snack
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}
