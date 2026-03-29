import React from 'react';
import * as Blockly from 'blockly/core';
import { BLOCK_FIELD_DEFS, BLOCK_LABELS, type FieldDef } from '@/lib/blocks';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Layers, MousePointer2 } from 'lucide-react';

interface Props {
  selectedBlock: Blockly.BlockSvg | null;
  onFieldChange: (blockId: string, fieldName: string, value: string) => void;
}

export function PropertiesSidebar({ selectedBlock, onFieldChange }: Props) {
  if (!selectedBlock) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3 px-4 text-center">
        <div className="w-12 h-12 rounded-full bg-secondary/50 flex items-center justify-center">
          <MousePointer2 className="w-5 h-5 text-muted-foreground" />
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Click a block in the workspace to edit its properties here
        </p>
      </div>
    );
  }

  const blockType = selectedBlock.type;
  const fields = BLOCK_FIELD_DEFS[blockType];
  const label = BLOCK_LABELS[blockType] || blockType;

  if (!fields || fields.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-2 px-4 text-center">
        <Layers className="w-5 h-5 text-muted-foreground" />
        <p className="text-xs text-muted-foreground">No editable properties for <span className="font-mono font-medium text-foreground">{label}</span></p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Block type badge */}
      <div className="px-4 pt-3 pb-2 shrink-0">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-primary/10 border border-primary/20">
          <div className="w-2 h-2 rounded-full bg-primary" />
          <span className="text-xs font-mono font-semibold text-primary">{label}</span>
        </div>
      </div>

      <div className="px-4 pb-4 space-y-4 flex-1">
        {fields.map((field: FieldDef) => (
          <FieldEditor
            key={field.name}
            field={field}
            currentValue={selectedBlock.getFieldValue(field.name) ?? ''}
            onChange={(val) => onFieldChange(selectedBlock.id, field.name, val)}
          />
        ))}
      </div>
    </div>
  );
}

interface FieldEditorProps {
  field: FieldDef;
  currentValue: string;
  onChange: (value: string) => void;
}

function FieldEditor({ field, currentValue, onChange }: FieldEditorProps) {
  if (field.type === 'color') {
    return (
      <div className="space-y-1.5">
        <Label className="text-xs text-muted-foreground font-medium">{field.label}</Label>
        <div className="flex gap-2 items-center">
          <input
            type="color"
            value={currentValue.startsWith('#') ? currentValue : '#3B82F6'}
            onChange={(e) => onChange(e.target.value)}
            className="w-9 h-9 rounded-md border border-border/50 cursor-pointer bg-transparent p-0.5"
          />
          <Input
            value={currentValue}
            onChange={(e) => onChange(e.target.value)}
            className="flex-1 h-9 bg-secondary/30 border-border/40 font-mono text-xs"
            placeholder="#000000"
          />
        </div>
      </div>
    );
  }

  if (field.type === 'select' && field.options) {
    return (
      <div className="space-y-1.5">
        <Label className="text-xs text-muted-foreground font-medium">{field.label}</Label>
        <Select value={currentValue} onValueChange={onChange}>
          <SelectTrigger className="h-9 bg-secondary/30 border-border/40 text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-card border-border/50">
            {field.options.map(([label, value]) => (
              <SelectItem key={value} value={value} className="text-sm">
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  }

  if (field.type === 'number') {
    return (
      <div className="space-y-1.5">
        <Label className="text-xs text-muted-foreground font-medium">{field.label}</Label>
        <Input
          type="number"
          value={currentValue}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 bg-secondary/30 border-border/40 font-mono text-sm"
        />
      </div>
    );
  }

  // Default: text
  return (
    <div className="space-y-1.5">
      <Label className="text-xs text-muted-foreground font-medium">{field.label}</Label>
      <Input
        value={currentValue}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 bg-secondary/30 border-border/40 text-sm"
      />
    </div>
  );
}
