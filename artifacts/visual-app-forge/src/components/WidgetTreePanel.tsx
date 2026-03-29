import React, { useState } from 'react';
import { WidgetNode, WidgetType, WIDGET_ICONS, WIDGET_DISPLAY_NAMES, isContainer, flattenTree } from '@/lib/widgetTree';
import { ChevronRight, ChevronDown, Trash2, ArrowUp, ArrowDown } from 'lucide-react';

interface Props {
  root: WidgetNode;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onMoveUp: (id: string) => void;
  onMoveDown: (id: string) => void;
  onDropWidget: (parentId: string, widgetType: WidgetType) => void;
}

export function WidgetTreePanel({ root, selectedId, onSelect, onDelete, onMoveUp, onMoveDown, onDropWidget }: Props) {
  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="px-3 py-2 shrink-0 border-t border-border/50">
        <span className="text-[10px] font-bold tracking-widest uppercase text-muted-foreground">Widget Tree</span>
      </div>
      <div className="flex-1 overflow-y-auto px-2 pb-2">
        <TreeNode
          node={root}
          depth={0}
          selectedId={selectedId}
          onSelect={onSelect}
          onDelete={onDelete}
          onMoveUp={onMoveUp}
          onMoveDown={onMoveDown}
          onDropWidget={onDropWidget}
          isRoot
        />
      </div>
    </div>
  );
}

function TreeNode({
  node,
  depth,
  selectedId,
  onSelect,
  onDelete,
  onMoveUp,
  onMoveDown,
  onDropWidget,
  isRoot = false,
}: {
  node: WidgetNode;
  depth: number;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onMoveUp: (id: string) => void;
  onMoveDown: (id: string) => void;
  onDropWidget: (parentId: string, widgetType: WidgetType) => void;
  isRoot?: boolean;
}) {
  const [expanded, setExpanded] = useState(true);
  const [dragOver, setDragOver] = useState(false);
  const isSelected = node.id === selectedId;
  const hasChildren = node.children.length > 0;
  const canHaveChildren = isContainer(node.type);

  const handleDragOver = (e: React.DragEvent) => {
    if (!canHaveChildren) return;
    e.preventDefault();
    e.stopPropagation();
    setDragOver(true);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
    const type = e.dataTransfer.getData('palette-type') as WidgetType;
    if (type && canHaveChildren) {
      onDropWidget(node.id, type);
      setExpanded(true);
    }
  };

  return (
    <div>
      <div
        className={`
          group flex items-center gap-1 rounded-md px-1 py-1 cursor-pointer select-none
          transition-colors relative
          ${isSelected ? 'bg-primary/20 text-primary' : 'hover:bg-secondary/50 text-foreground/80'}
          ${dragOver ? 'bg-blue-500/20 outline outline-2 outline-blue-400' : ''}
        `}
        style={{ paddingLeft: `${depth * 14 + 4}px` }}
        onClick={(e) => { e.stopPropagation(); onSelect(node.id); }}
        onDragOver={handleDragOver}
        onDragLeave={(e) => { e.stopPropagation(); setDragOver(false); }}
        onDrop={handleDrop}
      >
        {/* Expand toggle */}
        <span
          className="w-3 h-3 shrink-0 flex items-center justify-center text-muted-foreground"
          onClick={(e) => { e.stopPropagation(); if (hasChildren) setExpanded(!expanded); }}
        >
          {hasChildren ? (
            expanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />
          ) : <span className="w-3" />}
        </span>

        {/* Icon + Name */}
        <span className="text-xs shrink-0">{WIDGET_ICONS[node.type]}</span>
        <span className="text-xs font-medium truncate flex-1">{node.name}</span>

        {/* Actions (show on hover or selected) */}
        {!isRoot && (
          <div className={`flex items-center gap-0.5 shrink-0 ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
            <button
              className="p-0.5 rounded hover:bg-secondary text-muted-foreground hover:text-foreground"
              onClick={(e) => { e.stopPropagation(); onMoveUp(node.id); }}
              title="Move up"
            >
              <ArrowUp className="w-2.5 h-2.5" />
            </button>
            <button
              className="p-0.5 rounded hover:bg-secondary text-muted-foreground hover:text-foreground"
              onClick={(e) => { e.stopPropagation(); onMoveDown(node.id); }}
              title="Move down"
            >
              <ArrowDown className="w-2.5 h-2.5" />
            </button>
            <button
              className="p-0.5 rounded hover:bg-red-500/20 text-muted-foreground hover:text-red-400"
              onClick={(e) => { e.stopPropagation(); onDelete(node.id); }}
              title="Delete"
            >
              <Trash2 className="w-2.5 h-2.5" />
            </button>
          </div>
        )}
      </div>

      {/* Children */}
      {expanded && hasChildren && (
        <div>
          {node.children.map(child => (
            <TreeNode
              key={child.id}
              node={child}
              depth={depth + 1}
              selectedId={selectedId}
              onSelect={onSelect}
              onDelete={onDelete}
              onMoveUp={onMoveUp}
              onMoveDown={onMoveDown}
              onDropWidget={onDropWidget}
            />
          ))}
        </div>
      )}
    </div>
  );
}
