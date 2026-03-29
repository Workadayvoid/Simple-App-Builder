import React, { useState } from 'react';
import { useAuth } from '@workspace/replit-auth-web';
import { useListProjects, useCreateProject, useDeleteProject } from '@workspace/api-client-react';
import { Link, useLocation } from 'wouter';
import { Plus, Trash2, Code2, Play, Blocks, Layers, FileJson } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';

export default function Dashboard() {
  const { user, isAuthenticated, isLoading: authLoading, login, logout } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: projectsData, isLoading: projectsLoading, refetch } = useListProjects({
    query: { enabled: isAuthenticated }
  });
  
  const createProject = useCreateProject();
  const deleteProject = useDeleteProject();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectType, setNewProjectType] = useState('blank');

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin text-primary"><Play className="w-8 h-8" /></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden">
        {/* Background Decorative */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/10 via-background to-background z-0" />
        
        <Card className="w-full max-w-md p-8 relative z-10 bg-card/80 backdrop-blur-xl border-border/50 shadow-2xl">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/25">
              <Blocks className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-center mb-2 font-mono tracking-tight">VisualAppForge</h1>
          <p className="text-muted-foreground text-center mb-8">
            Build React Native apps visually with blocks. No configuration required.
          </p>
          <Button onClick={login} className="w-full py-6 text-lg font-semibold rounded-xl bg-primary hover:bg-primary/90 hover:-translate-y-0.5 transition-all duration-200">
            Continue with Replit
          </Button>
        </Card>
      </div>
    );
  }

  const handleCreateProject = async () => {
    if (!newProjectName.trim()) return;
    try {
      const res = await createProject.mutateAsync({
        data: {
          name: newProjectName,
          templateType: newProjectType === 'blank' ? undefined : newProjectType
        }
      });
      setIsCreateOpen(false);
      setNewProjectName('');
      setLocation(`/editor/${res.id}`);
      toast({ title: "Project Created", description: "Loading workspace..." });
    } catch (err: any) {
      toast({ title: "Failed to create", description: err.message, variant: "destructive" });
    }
  };

  const handleDeleteProject = async (id: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this project?")) return;
    
    try {
      await deleteProject.mutateAsync({ id });
      refetch();
      toast({ title: "Project Deleted" });
    } catch (err: any) {
      toast({ title: "Failed to delete", description: err.message, variant: "destructive" });
    }
  };

  const projects = projectsData?.projects || [];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="h-16 border-b border-border/50 bg-card/50 backdrop-blur flex items-center justify-between px-6 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <Blocks className="w-4 h-4 text-white" />
          </div>
          <span className="font-mono font-bold text-lg tracking-tight">VisualAppForge</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 px-3 py-1.5 rounded-full bg-secondary/50 border border-border/50">
            {user?.profileImageUrl ? (
              <img src={user.profileImageUrl} alt="Avatar" className="w-6 h-6 rounded-full" />
            ) : (
              <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs text-primary">
                {user?.firstName?.[0] || 'U'}
              </div>
            )}
            <span className="text-sm font-medium text-muted-foreground">{user?.firstName || 'User'}</span>
          </div>
          <Button variant="ghost" size="sm" onClick={logout} className="text-muted-foreground hover:text-foreground">
            Sign out
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-4xl font-bold font-sans tracking-tight mb-2">My Projects</h1>
            <p className="text-muted-foreground">Manage and edit your block-based React Native apps</p>
          </div>
          <Button 
            onClick={() => setIsCreateOpen(true)}
            className="rounded-xl px-6 py-5 bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all font-semibold"
          >
            <Plus className="w-5 h-5 mr-2" />
            New Project
          </Button>
        </div>

        {projectsLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-48 rounded-2xl bg-card animate-pulse border border-border/50" />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <img 
              src={`${import.meta.env.BASE_URL}images/empty-projects.png`} 
              alt="No projects" 
              className="w-64 h-64 object-contain mb-8 opacity-80"
            />
            <h3 className="text-xl font-bold mb-2">No projects yet</h3>
            <p className="text-muted-foreground max-w-sm mb-6">Create your first block-based React Native app to get started.</p>
            <Button onClick={() => setIsCreateOpen(true)} variant="outline" className="rounded-xl border-border/50 bg-card hover:bg-secondary">
              Create your first project
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((p) => (
              <Link key={p.id} href={`/editor/${p.id}`} className="group block">
                <Card className="h-full p-6 bg-card border-border/50 hover:border-primary/50 hover:bg-secondary/20 transition-all duration-300 relative overflow-hidden group-hover:-translate-y-1 shadow-md hover:shadow-xl hover:shadow-primary/5">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-accent opacity-0 group-hover:opacity-100 transition-opacity" />
                  
                  <div className="flex justify-between items-start mb-6">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                      <Code2 className="w-6 h-6" />
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all -mr-2 -mt-2"
                      onClick={(e) => handleDeleteProject(p.id, e)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  <h3 className="text-xl font-bold mb-2 font-mono line-clamp-1">{p.name}</h3>
                  
                  <div className="flex items-center text-xs text-muted-foreground mt-auto absolute bottom-6">
                    <Layers className="w-3 h-3 mr-1.5" />
                    Updated {format(new Date(p.updatedAt), "MMM d, yyyy")}
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="bg-card border-border/50 rounded-2xl shadow-2xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold tracking-tight">Create new project</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="space-y-2">
              <Label className="text-muted-foreground">Project Name</Label>
              <Input 
                value={newProjectName} 
                onChange={e => setNewProjectName(e.target.value)} 
                placeholder="e.g. My Awesome App"
                className="bg-background border-border/50 rounded-xl px-4 py-6 text-lg focus-visible:ring-primary/20"
                autoFocus
                onKeyDown={e => e.key === 'Enter' && handleCreateProject()}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-muted-foreground">Template</Label>
              <Select value={newProjectType} onValueChange={setNewProjectType}>
                <SelectTrigger className="w-full bg-background border-border/50 rounded-xl py-6 px-4">
                  <SelectValue placeholder="Select template" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border/50 rounded-xl">
                  <SelectItem value="blank" className="py-3 cursor-pointer">
                    <div className="flex items-center gap-3">
                      <FileJson className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <p className="font-medium">Blank Canvas</p>
                        <p className="text-xs text-muted-foreground">Start from scratch</p>
                      </div>
                    </div>
                  </SelectItem>
                  <SelectItem value="todo" className="py-3 cursor-pointer">
                    <div className="flex items-center gap-3">
                      <Layers className="w-4 h-4 text-primary" />
                      <div>
                        <p className="font-medium text-primary">Todo App</p>
                        <p className="text-xs text-muted-foreground">Pre-configured list template</p>
                      </div>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsCreateOpen(false)} className="rounded-xl">Cancel</Button>
            <Button 
              onClick={handleCreateProject} 
              disabled={!newProjectName.trim() || createProject.isPending}
              className="rounded-xl bg-primary hover:bg-primary/90 px-6 shadow-md shadow-primary/20"
            >
              {createProject.isPending ? "Creating..." : "Create Project"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
