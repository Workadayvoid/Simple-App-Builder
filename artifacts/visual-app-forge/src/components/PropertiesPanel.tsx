import React from 'react';
import { WidgetNode, WidgetProps, WidgetType, WIDGET_DISPLAY_NAMES, WIDGET_ICONS, isContainer } from '@/lib/widgetTree';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { MousePointer2 } from 'lucide-react';

interface Props {
  widget: WidgetNode | null;
  onChange: (props: Partial<WidgetProps>) => void;
  onNameChange: (name: string) => void;
}

export function PropertiesPanel({ widget, onChange, onNameChange }: Props) {
  if (!widget) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3 p-4 text-center">
        <div className="w-12 h-12 rounded-full bg-secondary/50 flex items-center justify-center">
          <MousePointer2 className="w-5 h-5 text-muted-foreground" />
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Click any widget on the canvas or tree to edit its properties
        </p>
      </div>
    );
  }

  const p = widget.props;

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Widget type badge */}
      <div className="px-4 pt-3 pb-2 shrink-0 border-b border-border/30">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-7 h-7 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-sm">
            {WIDGET_ICONS[widget.type]}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[10px] text-muted-foreground uppercase tracking-wide">{WIDGET_DISPLAY_NAMES[widget.type]}</div>
          </div>
        </div>
        <Input
          value={widget.name}
          onChange={(e) => onNameChange(e.target.value)}
          className="h-7 text-sm bg-secondary/30 border-border/40 font-medium"
          placeholder="Widget name"
        />
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-5">
        {/* Content section — widget-specific */}
        <ContentSection widget={widget} onChange={onChange} />

        {/* Layout section */}
        <Section title="Layout">
          {isContainer(widget.type) && (
            <>
              <PropRow label="Direction">
                <SelectProp
                  value={p.flexDirection ?? 'column'}
                  options={[['Column ↓', 'column'], ['Row →', 'row']]}
                  onChange={(v) => onChange({ flexDirection: v as any })}
                />
              </PropRow>
              <PropRow label="Align Items">
                <SelectProp
                  value={p.alignItems ?? 'flex-start'}
                  options={[['Start', 'flex-start'], ['Center', 'center'], ['End', 'flex-end'], ['Stretch', 'stretch']]}
                  onChange={(v) => onChange({ alignItems: v as any })}
                />
              </PropRow>
              <PropRow label="Justify">
                <SelectProp
                  value={p.justifyContent ?? 'flex-start'}
                  options={[['Start', 'flex-start'], ['Center', 'center'], ['End', 'flex-end'], ['Between', 'space-between'], ['Around', 'space-around']]}
                  onChange={(v) => onChange({ justifyContent: v as any })}
                />
              </PropRow>
              <PropRow label="Gap">
                <NumInput value={p.gap ?? 0} onChange={(v) => onChange({ gap: v })} />
              </PropRow>
            </>
          )}
          <PropRow label="Padding">
            <NumInput value={p.padding ?? 0} onChange={(v) => onChange({ padding: v })} />
          </PropRow>
          <PropRow label="Margin ↓">
            <NumInput value={p.marginBottom ?? 0} onChange={(v) => onChange({ marginBottom: v })} />
          </PropRow>
          {isContainer(widget.type) && (
            <PropRow label="Flex">
              <NumInput value={p.flex ?? 0} onChange={(v) => onChange({ flex: v || undefined })} step={1} />
            </PropRow>
          )}
        </Section>

        {/* Appearance section */}
        <Section title="Appearance">
          <PropRow label="Background">
            <ColorProp value={p.backgroundColor ?? ''} onChange={(v) => onChange({ backgroundColor: v || undefined })} />
          </PropRow>
          <PropRow label="Radius">
            <NumInput value={p.borderRadius ?? 0} onChange={(v) => onChange({ borderRadius: v })} />
          </PropRow>
          <PropRow label="Border W">
            <NumInput value={p.borderWidth ?? 0} onChange={(v) => onChange({ borderWidth: v || undefined })} />
          </PropRow>
          {(p.borderWidth ?? 0) > 0 && (
            <PropRow label="Border Color">
              <ColorProp value={p.borderColor ?? '#e5e7eb'} onChange={(v) => onChange({ borderColor: v })} />
            </PropRow>
          )}
          <PropRow label="Opacity">
            <div className="flex items-center gap-2 flex-1">
              <Slider
                value={[Math.round((p.opacity ?? 1) * 100)]}
                min={0} max={100} step={5}
                onValueChange={([v]) => onChange({ opacity: v / 100 })}
                className="flex-1"
              />
              <span className="text-xs text-muted-foreground w-8 text-right">{Math.round((p.opacity ?? 1) * 100)}%</span>
            </div>
          </PropRow>
        </Section>
      </div>
    </div>
  );
}

function ContentSection({ widget, onChange }: { widget: WidgetNode; onChange: (p: Partial<WidgetProps>) => void }) {
  const p = widget.props;

  switch (widget.type) {
    case 'text':
      return (
        <Section title="Content">
          <PropRow label="Text">
            <Input
              value={p.text ?? ''}
              onChange={(e) => onChange({ text: e.target.value })}
              className="h-7 text-xs bg-secondary/30 border-border/40"
            />
          </PropRow>
          <PropRow label="Font Size">
            <NumInput value={p.fontSize ?? 16} onChange={(v) => onChange({ fontSize: v })} />
          </PropRow>
          <PropRow label="Weight">
            <SelectProp
              value={p.fontWeight ?? 'normal'}
              options={[['Normal', 'normal'], ['Bold', 'bold'], ['Light', '300'], ['Medium', '500'], ['Semibold', '600']]}
              onChange={(v) => onChange({ fontWeight: v as any })}
            />
          </PropRow>
          <PropRow label="Color">
            <ColorProp value={p.color ?? '#1f2937'} onChange={(v) => onChange({ color: v })} />
          </PropRow>
          <PropRow label="Align">
            <SelectProp
              value={p.textAlign ?? 'left'}
              options={[['Left', 'left'], ['Center', 'center'], ['Right', 'right']]}
              onChange={(v) => onChange({ textAlign: v as any })}
            />
          </PropRow>
        </Section>
      );

    case 'button':
      return (
        <Section title="Content">
          <PropRow label="Label">
            <Input
              value={p.label ?? ''}
              onChange={(e) => onChange({ label: e.target.value })}
              className="h-7 text-xs bg-secondary/30 border-border/40"
            />
          </PropRow>
          <PropRow label="BG Color">
            <ColorProp value={p.buttonColor ?? '#3B82F6'} onChange={(v) => onChange({ buttonColor: v })} />
          </PropRow>
          <PropRow label="Text Color">
            <ColorProp value={p.textColor ?? '#ffffff'} onChange={(v) => onChange({ textColor: v })} />
          </PropRow>
        </Section>
      );

    case 'image':
      return (
        <Section title="Content">
          <PropRow label="URL">
            <Input
              value={p.source ?? ''}
              onChange={(e) => onChange({ source: e.target.value })}
              className="h-7 text-xs bg-secondary/30 border-border/40"
              placeholder="https://..."
            />
          </PropRow>
          <PropRow label="Height">
            <NumInput value={(p as any).height ?? 160} onChange={(v) => onChange({ height: v } as any)} />
          </PropRow>
          <PropRow label="Fit">
            <SelectProp
              value={p.resizeMode ?? 'cover'}
              options={[['Cover', 'cover'], ['Contain', 'contain'], ['Stretch', 'stretch']]}
              onChange={(v) => onChange({ resizeMode: v as any })}
            />
          </PropRow>
        </Section>
      );

    case 'textinput':
      return (
        <Section title="Content">
          <PropRow label="Placeholder">
            <Input
              value={p.placeholder ?? ''}
              onChange={(e) => onChange({ placeholder: e.target.value })}
              className="h-7 text-xs bg-secondary/30 border-border/40"
            />
          </PropRow>
          <PropRow label="State Var">
            <Input
              value={p.stateVar ?? ''}
              onChange={(e) => onChange({ stateVar: e.target.value })}
              className="h-7 text-xs bg-secondary/30 border-border/40 font-mono"
              placeholder="inputValue"
            />
          </PropRow>
        </Section>
      );

    case 'listview':
      return (
        <Section title="Content">
          <PropRow label="Data Var">
            <Input
              value={p.dataVar ?? ''}
              onChange={(e) => onChange({ dataVar: e.target.value })}
              className="h-7 text-xs bg-secondary/30 border-border/40 font-mono"
              placeholder="items"
            />
          </PropRow>
        </Section>
      );

    case 'screen':
      return (
        <Section title="Content">
          <PropRow label="BG Color">
            <ColorProp value={p.backgroundColor ?? '#f9fafb'} onChange={(v) => onChange({ backgroundColor: v })} />
          </PropRow>
        </Section>
      );

    default:
      return null;
  }
}

// ── Sub-components ────────────────────────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">{title}</p>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function PropRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <Label className="text-[11px] text-muted-foreground w-20 shrink-0">{label}</Label>
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}

function NumInput({ value, onChange, step = 1 }: { value: number; onChange: (v: number) => void; step?: number }) {
  return (
    <Input
      type="number"
      value={value}
      step={step}
      onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
      className="h-7 text-xs bg-secondary/30 border-border/40 font-mono"
    />
  );
}

function ColorProp({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex gap-1.5 items-center">
      <input
        type="color"
        value={value.startsWith('#') ? value : '#ffffff'}
        onChange={(e) => onChange(e.target.value)}
        className="w-7 h-7 rounded border border-border/40 cursor-pointer bg-transparent p-0.5 shrink-0"
      />
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-7 text-xs bg-secondary/30 border-border/40 font-mono flex-1"
        placeholder="transparent"
      />
    </div>
  );
}

function SelectProp({ value, options, onChange }: { value: string; options: string[][]; onChange: (v: string) => void }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="h-7 text-xs bg-secondary/30 border-border/40">
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="bg-card border-border/50">
        {options.map(([label, val]) => (
          <SelectItem key={val} value={val} className="text-xs">{label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
