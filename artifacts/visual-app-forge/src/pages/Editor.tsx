import React, { useEffect, useRef, useState } from 'react';
import { useRoute } from 'wouter';
import * as Blockly from 'blockly/core';
import { TOOLBOX_XML, initBlocks, generateReactNativeCode } from '@/lib/blocks';
import { useGetProject, useUpdateProject, useAiRefineProject } from '@workspace/api-client-react';
import { CodePanel } from '@/components/CodePanel';
import { PhonePreview } from '@/components/PhonePreview';
import { exportToExpo } from '@/lib/export';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronLeft, Save, Download, Sparkles, Smartphone, Code2, Loader2, Play } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

// Use strict typing to avoid duplicate injection
const workspaceRef = { current: null as Blockly.WorkspaceSvg | null };

export default function Editor() {
  const [, params] = useRoute('/editor/:id');
  const projectId = parseInt(params?.id || '0');
  const { toast } = useToast();

  const blocklyDiv = useRef<HTMLDivElement>(null);
  
  const [code, setCode] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [viewMode, setViewMode] = useState<'preview' | 'code'>('preview');
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiResult, setAiResult] = useState('');

  const { data: project, isLoading } = useGetProject(projectId);
  const updateProject = useUpdateProject();
  const aiRefine = useAiRefineProject();

  // Initialize Blockly
  useEffect(() => {
    if (!blocklyDiv.current || isLoading || !project) return;
    if (workspaceRef.current) return; // Prevent duplicate injection in strict mode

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

    const onChange = () => {
      if (!workspaceRef.current) return;
      const newCode = generateReactNativeCode(workspaceRef.current);
      setCode(newCode);
    };

    workspaceRef.current.addChangeListener(onChange);
    onChange(); // Initial gen

    // Cleanup
    return () => {
      if (workspaceRef.current) {
        workspaceRef.current.dispose();
        workspaceRef.current = null;
      }
    };
  }, [isLoading, project]);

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

  const handleAiRefine = async () => {
    if (!workspaceRef.current || !project) return;
    
    // Create a simplified JSON representation for the AI
    const xml = Blockly.Xml.workspaceToDom(workspaceRef.current);
    const xmlText = Blockly.Xml.domToText(xml);
    
    try {
      setAiModalOpen(true);
      setAiResult('');
      const res = await aiRefine.mutateAsync({
        id: project.id,
        data: { blockJson: xmlText }
      });
      setAiResult(res.refinedCode);
    } catch (err: any) {
      toast({ title: "AI Error", description: err.message, variant: "destructive" });
      setAiModalOpen(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Play className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="h-screen w-full flex flex-col bg-background overflow-hidden text-foreground">
      {/* Toolbar */}
      <header className="h-14 shrink-0 border-b border-border/50 bg-card/80 backdrop-blur px-4 flex items-center justify-between z-10">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => window.location.href = import.meta.env.BASE_URL} className="text-muted-foreground hover:text-foreground">
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <Input 
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            className="w-48 h-8 bg-transparent border-transparent hover:border-border/50 focus-visible:ring-primary/20 font-mono font-bold text-lg px-2 rounded-md"
          />
        </div>
        
        <div className="flex items-center gap-3">
          <div className="bg-secondary/50 p-1 rounded-lg flex items-center mr-4 border border-border/50">
            <Button 
              variant={viewMode === 'preview' ? 'secondary' : 'ghost'} 
              size="sm" 
              className={`h-7 px-3 rounded-md text-xs font-semibold ${viewMode === 'preview' ? 'bg-background shadow-sm' : 'text-muted-foreground'}`}
              onClick={() => setViewMode('preview')}
            >
              <Smartphone className="w-3.5 h-3.5 mr-1.5" /> Preview
            </Button>
            <Button 
              variant={viewMode === 'code' ? 'secondary' : 'ghost'} 
              size="sm" 
              className={`h-7 px-3 rounded-md text-xs font-semibold ${viewMode === 'code' ? 'bg-background shadow-sm' : 'text-muted-foreground'}`}
              onClick={() => setViewMode('code')}
            >
              <Code2 className="w-3.5 h-3.5 mr-1.5" /> Code
            </Button>
          </div>

          <Button variant="outline" size="sm" onClick={handleAiRefine} className="rounded-lg h-9 border-primary/30 text-primary hover:bg-primary/10">
            <Sparkles className="w-4 h-4 mr-2" />
            AI Refine
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport} className="rounded-lg h-9 bg-secondary border-border/50">
            <Download className="w-4 h-4 mr-2" />
            Export Zip
          </Button>
          <Button size="sm" onClick={handleSave} disabled={isSaving} className="rounded-lg h-9 bg-primary hover:bg-primary/90 shadow-md shadow-primary/20 font-semibold">
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
            Save
          </Button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* Blockly Area */}
        <div className="flex-1 h-full relative" ref={blocklyDiv}>
          {/* Blockly injects here */}
        </div>

        {/* Right Panel (Code/Preview) */}
        <div className="w-[400px] shrink-0 border-l border-border/50 bg-[#0f1115] flex flex-col z-10 shadow-2xl">
          <div className="h-10 shrink-0 border-b border-border/50 flex items-center px-4 bg-card/50">
            <span className="text-xs font-bold tracking-wider uppercase text-muted-foreground font-mono">
              {viewMode === 'preview' ? 'Live Preview' : 'Generated Code'}
            </span>
          </div>
          
          <div className="flex-1 overflow-hidden p-4">
            {viewMode === 'code' ? (
              <CodePanel code={code} />
            ) : (
              <PhonePreview code={code} />
            )}
          </div>
        </div>
      </div>

      <Dialog open={aiModalOpen} onOpenChange={setAiModalOpen}>
        <DialogContent className="max-w-3xl h-[80vh] bg-card border-border/50 flex flex-col p-0 overflow-hidden">
          <DialogHeader className="p-6 pb-2 shrink-0">
            <DialogTitle className="flex items-center text-xl font-bold font-mono text-primary">
              <Sparkles className="w-5 h-5 mr-2" />
              AI Refined Code
            </DialogTitle>
            <p className="text-sm text-muted-foreground mt-2">
              The AI has analyzed your blocks and produced a polished React Native implementation.
            </p>
          </DialogHeader>
          <div className="flex-1 overflow-hidden p-6 pt-2">
            {!aiResult ? (
              <div className="w-full h-full flex flex-col items-center justify-center border border-border/50 border-dashed rounded-xl bg-background/50">
                <Loader2 className="w-8 h-8 text-primary animate-spin mb-4" />
                <p className="text-muted-foreground font-mono text-sm animate-pulse">Analyzing blocks and writing code...</p>
              </div>
            ) : (
              <CodePanel code={aiResult} />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
