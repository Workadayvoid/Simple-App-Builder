import React from 'react';
import { WidgetType, WIDGET_DISPLAY_NAMES, WIDGET_ICONS } from '@/lib/widgetTree';

const PALETTE_SECTIONS: Array<{ label: string; items: WidgetType[] }> = [
  {
    label: 'Layout',
    items: ['column', 'row', 'container', 'card', 'scrollview'],
  },
  {
    label: 'Widgets',
    items: ['button', 'text', 'image', 'textinput', 'listview'],
  },
  {
    label: 'Utilities',
    items: ['spacer', 'divider'],
  },
];

const PALETTE_COLORS: Record<WidgetType, string> = {
  screen: 'bg-purple-500/20 border-purple-500/40 text-purple-300',
  column: 'bg-blue-500/20 border-blue-500/40 text-blue-300',
  row: 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300',
  container: 'bg-slate-500/20 border-slate-500/40 text-slate-300',
  card: 'bg-indigo-500/20 border-indigo-500/40 text-indigo-300',
  scrollview: 'bg-violet-500/20 border-violet-500/40 text-violet-300',
  button: 'bg-blue-600/20 border-blue-600/40 text-blue-200',
  text: 'bg-gray-500/20 border-gray-500/40 text-gray-300',
  image: 'bg-green-500/20 border-green-500/40 text-green-300',
  textinput: 'bg-yellow-500/20 border-yellow-500/40 text-yellow-300',
  listview: 'bg-orange-500/20 border-orange-500/40 text-orange-300',
  spacer: 'bg-gray-700/30 border-gray-600/40 text-gray-400',
  divider: 'bg-gray-700/30 border-gray-600/40 text-gray-400',
};

interface Props {
  onDragStart: (type: WidgetType) => void;
}

export function WidgetPalette({ onDragStart }: Props) {
  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <div className="px-3 py-2 shrink-0">
        <span className="text-[10px] font-bold tracking-widest uppercase text-muted-foreground">Widgets</span>
      </div>
      <div className="flex-1 px-2 pb-2 space-y-3 overflow-y-auto">
        {PALETTE_SECTIONS.map(section => (
          <div key={section.label}>
            <p className="text-[10px] font-semibold text-muted-foreground/70 uppercase tracking-wider px-1 mb-1.5">{section.label}</p>
            <div className="space-y-1">
              {section.items.map(type => (
                <PaletteItem
                  key={type}
                  type={type}
                  colorClass={PALETTE_COLORS[type]}
                  onDragStart={onDragStart}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PaletteItem({
  type,
  colorClass,
  onDragStart,
}: {
  type: WidgetType;
  colorClass: string;
  onDragStart: (type: WidgetType) => void;
}) {
  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('palette-type', type);
        e.dataTransfer.effectAllowed = 'copy';
        onDragStart(type);
      }}
      className={`
        flex items-center gap-2 px-2.5 py-2 rounded-lg border cursor-grab active:cursor-grabbing
        select-none transition-all hover:scale-[1.02] hover:brightness-110
        ${colorClass}
      `}
    >
      <span className="text-sm w-4 text-center shrink-0">{WIDGET_ICONS[type]}</span>
      <span className="text-xs font-medium">{WIDGET_DISPLAY_NAMES[type]}</span>
      <span className="ml-auto text-[10px] opacity-50">drag</span>
    </div>
  );
}
