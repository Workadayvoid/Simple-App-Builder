import React, { useCallback, useState } from 'react';
import { WidgetNode, WidgetType, isContainer, findWidget } from '@/lib/widgetTree';

interface Props {
  root: WidgetNode;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onDrop: (parentId: string, widgetType: WidgetType) => void;
}

export function WidgetCanvas({ root, selectedId, onSelect, onDrop }: Props) {
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const handleCanvasDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const type = e.dataTransfer.getData('palette-type') as WidgetType;
    if (type) onDrop(root.id, type);
    setDragOverId(null);
  };

  return (
    <div
      className="flex-1 flex items-start justify-center overflow-auto bg-[#0a0d12] p-8"
      onClick={() => onSelect(null)}
      onDragOver={(e) => { e.preventDefault(); }}
      onDrop={handleCanvasDrop}
    >
      {/* Phone frame */}
      <div className="shrink-0 relative" style={{ width: 375 }}>
        {/* Device chrome */}
        <div className="absolute inset-0 rounded-[44px] border-[8px] border-[#1e293b] shadow-2xl shadow-black/60 pointer-events-none z-10" />
        {/* Notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-6 bg-[#1e293b] rounded-b-2xl z-20 pointer-events-none" />
        {/* Status bar */}
        <div className="absolute top-2 left-8 right-8 flex justify-between items-center z-20 pointer-events-none px-2">
          <span className="text-[10px] text-white/60 font-medium">9:41</span>
          <div className="flex gap-1 items-center">
            <div className="w-3 h-1.5 bg-white/60 rounded-sm" />
            <div className="w-1 h-1.5 bg-white/60 rounded-sm" />
            <div className="w-4 h-2 border border-white/60 rounded-sm flex items-center px-0.5">
              <div className="w-2 h-1 bg-white/60 rounded-[1px]" />
            </div>
          </div>
        </div>

        {/* Screen content */}
        <div
          className="rounded-[36px] overflow-hidden"
          style={{ height: 780, marginTop: 0 }}
        >
          <div className="w-full h-full overflow-y-auto">
            <RenderWidget
              node={root}
              selectedId={selectedId}
              dragOverId={dragOverId}
              onSelect={onSelect}
              onDrop={onDrop}
              onDragOverId={setDragOverId}
              isRoot
            />
          </div>
        </div>

        {/* Bottom bar */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-24 h-1 bg-white/30 rounded-full pointer-events-none z-20" />
      </div>
    </div>
  );
}

interface RenderProps {
  node: WidgetNode;
  selectedId: string | null;
  dragOverId: string | null;
  onSelect: (id: string | null) => void;
  onDrop: (parentId: string, type: WidgetType) => void;
  onDragOverId: (id: string | null) => void;
  isRoot?: boolean;
}

function RenderWidget({ node, selectedId, dragOverId, onSelect, onDrop, onDragOverId, isRoot }: RenderProps) {
  const isSelected = node.id === selectedId;
  const isDragOver = node.id === dragOverId && isContainer(node.type);
  const canDrop = isContainer(node.type);

  const childProps: RenderProps = { node, selectedId, dragOverId, onSelect, onDrop, onDragOverId };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect(node.id);
  };

  const handleDragOver = (e: React.DragEvent) => {
    if (!canDrop) return;
    e.preventDefault();
    e.stopPropagation();
    onDragOverId(node.id);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.stopPropagation();
    onDragOverId(null);
  };

  const handleDrop = (e: React.DragEvent) => {
    if (!canDrop) return;
    e.preventDefault();
    e.stopPropagation();
    const type = e.dataTransfer.getData('palette-type') as WidgetType;
    if (type) onDrop(node.id, type);
    onDragOverId(null);
  };

  const selectionStyle: React.CSSProperties = isSelected
    ? { outline: '2px solid #3B82F6', outlineOffset: '1px' }
    : isDragOver
    ? { outline: '2px dashed #60A5FA', outlineOffset: '2px', backgroundColor: 'rgba(59,130,246,0.08)' }
    : {};

  const baseHandlers = {
    onClick: handleClick,
    onDragOver: handleDragOver,
    onDragLeave: handleDragLeave,
    onDrop: handleDrop,
  };

  const p = node.props;

  switch (node.type) {
    case 'screen': {
      const style: React.CSSProperties = {
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        minHeight: '100%',
        backgroundColor: p.backgroundColor ?? '#f9fafb',
        padding: p.padding ?? 16,
        gap: p.gap ?? 8,
        ...selectionStyle,
      };
      return (
        <div style={style} {...baseHandlers}>
          {node.children.length === 0 && (
            <DropHint />
          )}
          {node.children.map(child => (
            <RenderWidget key={child.id} node={child} {...{ selectedId, dragOverId, onSelect, onDrop, onDragOverId }} />
          ))}
        </div>
      );
    }

    case 'column':
    case 'container': {
      const style: React.CSSProperties = {
        display: 'flex',
        flexDirection: 'column',
        flex: p.flex ?? undefined,
        gap: p.gap ?? 8,
        padding: p.padding ?? 8,
        margin: p.margin ?? undefined,
        marginBottom: p.marginBottom ?? undefined,
        backgroundColor: p.backgroundColor && p.backgroundColor !== 'transparent' ? p.backgroundColor : undefined,
        borderRadius: p.borderRadius ?? undefined,
        borderWidth: p.borderWidth ?? undefined,
        borderStyle: p.borderWidth ? 'solid' : undefined,
        borderColor: p.borderColor ?? undefined,
        opacity: p.opacity ?? undefined,
        ...selectionStyle,
      };
      return (
        <div style={style} {...baseHandlers}>
          {node.children.length === 0 && <DropHint />}
          {node.children.map(child => (
            <RenderWidget key={child.id} node={child} {...{ selectedId, dragOverId, onSelect, onDrop, onDragOverId }} />
          ))}
        </div>
      );
    }

    case 'row': {
      const style: React.CSSProperties = {
        display: 'flex',
        flexDirection: 'row',
        flex: p.flex ?? undefined,
        gap: p.gap ?? 8,
        padding: p.padding ?? 0,
        marginBottom: p.marginBottom ?? undefined,
        alignItems: p.alignItems ?? 'center',
        justifyContent: p.justifyContent ?? 'flex-start',
        backgroundColor: p.backgroundColor && p.backgroundColor !== 'transparent' ? p.backgroundColor : undefined,
        borderRadius: p.borderRadius ?? undefined,
        ...selectionStyle,
      };
      return (
        <div style={style} {...baseHandlers}>
          {node.children.length === 0 && <DropHint horizontal />}
          {node.children.map(child => (
            <RenderWidget key={child.id} node={child} {...{ selectedId, dragOverId, onSelect, onDrop, onDragOverId }} />
          ))}
        </div>
      );
    }

    case 'card': {
      const style: React.CSSProperties = {
        display: 'flex',
        flexDirection: (p.flexDirection as any) ?? 'column',
        gap: p.gap ?? 8,
        padding: p.padding ?? 16,
        marginBottom: p.marginBottom ?? 12,
        backgroundColor: p.backgroundColor ?? '#ffffff',
        borderRadius: p.borderRadius ?? 12,
        border: `${p.borderWidth ?? 1}px solid ${p.borderColor ?? '#e5e7eb'}`,
        boxShadow: p.elevation ? `0 ${p.elevation}px ${p.elevation * 2}px rgba(0,0,0,0.12)` : undefined,
        alignItems: p.alignItems ?? undefined,
        ...selectionStyle,
      };
      return (
        <div style={style} {...baseHandlers}>
          {node.children.length === 0 && <DropHint />}
          {node.children.map(child => (
            <RenderWidget key={child.id} node={child} {...{ selectedId, dragOverId, onSelect, onDrop, onDragOverId }} />
          ))}
        </div>
      );
    }

    case 'scrollview': {
      const style: React.CSSProperties = {
        flex: p.flex ?? 1,
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        padding: p.padding ?? 0,
        ...selectionStyle,
      };
      return (
        <div style={style} {...baseHandlers}>
          {node.children.length === 0 && <DropHint />}
          {node.children.map(child => (
            <RenderWidget key={child.id} node={child} {...{ selectedId, dragOverId, onSelect, onDrop, onDragOverId }} />
          ))}
        </div>
      );
    }

    case 'listview': {
      const style: React.CSSProperties = {
        flex: p.flex ?? 1,
        display: 'flex',
        flexDirection: 'column',
        gap: p.gap ?? 8,
        overflowY: 'auto',
        ...selectionStyle,
      };
      return (
        <div style={style} {...baseHandlers}>
          {node.children.length === 0 ? (
            <>
              <MockListItem index={0} />
              <MockListItem index={1} />
              <MockListItem index={2} />
            </>
          ) : (
            [0, 1, 2].map(i => (
              <div key={i} className="pointer-events-none opacity-70">
                {node.children.map(child => (
                  <RenderWidget key={child.id} node={{ ...child, id: `${child.id}-mock-${i}` }} {...{ selectedId: null, dragOverId: null, onSelect: () => {}, onDrop: () => {}, onDragOverId: () => {} }} />
                ))}
              </div>
            ))
          )}
        </div>
      );
    }

    case 'button': {
      const style: React.CSSProperties = {
        backgroundColor: p.buttonColor ?? '#3B82F6',
        color: p.textColor ?? '#ffffff',
        borderRadius: p.borderRadius ?? 8,
        padding: p.padding ?? 14,
        marginBottom: p.marginBottom ?? 8,
        textAlign: 'center',
        fontWeight: 'bold',
        fontSize: 16,
        cursor: 'pointer',
        userSelect: 'none',
        ...selectionStyle,
      };
      return <div style={style} {...baseHandlers}>{p.label ?? 'Button'}</div>;
    }

    case 'text': {
      const style: React.CSSProperties = {
        fontSize: p.fontSize ?? 16,
        color: p.color ?? '#1f2937',
        fontWeight: p.fontWeight === 'bold' ? 'bold' : p.fontWeight === '300' ? '300' : p.fontWeight === '500' ? '500' : p.fontWeight === '600' ? '600' : 'normal',
        textAlign: (p.textAlign as any) ?? 'left',
        marginBottom: p.marginBottom ?? 4,
        flex: p.flex ?? undefined,
        ...selectionStyle,
      };
      return <p style={style} {...baseHandlers}>{p.text ?? 'Text'}</p>;
    }

    case 'image': {
      const style: React.CSSProperties = {
        width: '100%',
        height: (p as any).height ?? 160,
        objectFit: (p.resizeMode === 'contain' ? 'contain' : p.resizeMode === 'stretch' ? 'fill' : 'cover') as any,
        borderRadius: p.borderRadius ?? 12,
        marginBottom: p.marginBottom ?? 12,
        display: 'block',
        backgroundColor: '#e5e7eb',
        ...selectionStyle,
      };
      return (
        <img
          src={p.source ?? 'https://picsum.photos/300/200'}
          style={style}
          alt="widget"
          draggable={false}
          {...baseHandlers}
        />
      );
    }

    case 'textinput': {
      const style: React.CSSProperties = {
        width: '100%',
        border: `${p.borderWidth ?? 1}px solid ${p.borderColor ?? '#d1d5db'}`,
        borderRadius: p.borderRadius ?? 8,
        padding: p.padding ?? 12,
        fontSize: 16,
        marginBottom: p.marginBottom ?? 12,
        backgroundColor: p.backgroundColor ?? '#ffffff',
        outline: isSelected ? '2px solid #3B82F6' : isDragOver ? '2px dashed #60A5FA' : 'none',
        outlineOffset: 1,
        color: '#9ca3af',
        boxSizing: 'border-box',
      };
      return (
        <div style={{ flex: p.flex ?? undefined }} onClick={handleClick}>
          <input
            readOnly
            placeholder={p.placeholder ?? 'Enter text...'}
            style={style}
          />
        </div>
      );
    }

    case 'spacer':
      return (
        <div
          style={{ flex: 1, minHeight: 8, ...selectionStyle }}
          {...baseHandlers}
          className="opacity-30 border-dashed border border-gray-400/50 rounded"
        >
          <div className="flex items-center justify-center h-full text-[10px] text-gray-400">spacer</div>
        </div>
      );

    case 'divider':
      return (
        <div
          style={{ height: 1, backgroundColor: p.backgroundColor ?? '#e5e7eb', margin: `${p.marginVertical ?? 8}px 0`, ...selectionStyle }}
          {...baseHandlers}
        />
      );

    default:
      return <div onClick={handleClick} style={{ padding: 8, backgroundColor: '#fef3c7', borderRadius: 4, fontSize: 12 }}>Unknown: {node.type}</div>;
  }
}

function DropHint({ horizontal = false }: { horizontal?: boolean }) {
  return (
    <div className={`flex items-center justify-center text-[11px] text-muted-foreground/50 border border-dashed border-border/40 rounded-lg ${horizontal ? 'h-10 w-24' : 'py-4'}`}>
      {horizontal ? '+ drop' : '+ Drop widgets here'}
    </div>
  );
}

function MockListItem({ index }: { index: number }) {
  return (
    <div style={{ padding: 12, backgroundColor: '#ffffff', borderRadius: 8, border: '1px solid #e5e7eb', display: 'flex', alignItems: 'center' }}>
      <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#3B82F6', marginRight: 10 }} />
      <span style={{ fontSize: 14, color: '#374151' }}>Item {index + 1}</span>
    </div>
  );
}
