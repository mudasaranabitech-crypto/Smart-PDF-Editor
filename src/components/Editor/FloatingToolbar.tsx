import React from 'react';
import { motion } from 'motion/react';
import { 
  Type, 
  Palette, 
  AlignCenter, 
  AlignLeft, 
  AlignRight, 
  Bold, 
  Italic, 
  Trash2,
  ChevronDown
} from 'lucide-react';
import { EditorObject } from '../../types';
import { cn } from '../../lib/utils';

interface FloatingToolbarProps {
  selectedObject: EditorObject;
  onUpdate: (updates: Partial<EditorObject>) => void;
  onDelete: () => void;
}

export const FloatingToolbar: React.FC<FloatingToolbarProps> = ({
  selectedObject,
  onUpdate,
  onDelete
}) => {
  if (selectedObject.type !== 'text') return null;

  const fontSizes = [8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 64, 72];
  const fontFamilies = [
    { name: 'Sans Serif', value: 'ui-sans-serif, system-ui, sans-serif' },
    { name: 'Serif', value: 'ui-serif, Georgia, Cambria, "Times New Roman", Times, serif' },
    { name: 'Monospace', value: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace' },
    { name: 'Inter', value: 'Inter, sans-serif' },
    { name: 'Roboto', value: 'Roboto, sans-serif' },
    { name: 'Playfair', value: '"Playfair Display", serif' },
  ];
  const colors = ['#000000', '#ffffff', '#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-white rounded-2xl shadow-2xl border border-slate-200 p-1.5 flex items-center gap-0.5 z-[100] max-w-[95vw] overflow-x-auto no-scrollbar flex-nowrap"
    >
      {/* Font Family */}
      <div className="flex items-center gap-0.5 px-1.5 border-r border-slate-100 min-w-fit flex-shrink-0">
        <select 
          value={selectedObject.fontFamily || 'Inter, sans-serif'}
          onChange={(e) => onUpdate({ fontFamily: e.target.value })}
          className="bg-transparent text-[10px] font-semibold outline-none cursor-pointer max-w-[60px] truncate"
        >
          {fontFamilies.map(font => (
            <option key={font.value} value={font.value}>{font.name}</option>
          ))}
        </select>
        <ChevronDown size={10} className="text-slate-400" />
      </div>

      {/* Font Size */}
      <div className="flex items-center gap-0.5 px-1.5 border-r border-slate-100 flex-shrink-0">
        <Type size={14} className="text-slate-400" />
        <select 
          value={selectedObject.fontSize || 12}
          onChange={(e) => onUpdate({ fontSize: parseInt(e.target.value) })}
          className="bg-transparent text-xs font-semibold outline-none cursor-pointer"
        >
          {fontSizes.map(size => (
            <option key={size} value={size}>{size}</option>
          ))}
        </select>
      </div>

      {/* Color Picker */}
      <div className="flex items-center gap-0.5 px-1.5 border-r border-slate-100 flex-shrink-0">
        {colors.map(color => (
          <button
            key={color}
            onClick={() => onUpdate({ color })}
            className={cn(
              "w-4 h-4 rounded-full border border-slate-200 transition-transform active:scale-90 flex-shrink-0",
              selectedObject.color === color && "ring-2 ring-blue-500 ring-offset-1"
            )}
            style={{ backgroundColor: color }}
          />
        ))}
      </div>

      {/* Alignment */}
      <div className="flex items-center gap-0 px-0.5 border-r border-slate-100 flex-shrink-0">
        <ToolbarButton 
          active={selectedObject.textAlign === 'left'} 
          onClick={() => onUpdate({ textAlign: 'left' })}
          icon={<AlignLeft size={16} />}
        />
        <ToolbarButton 
          active={selectedObject.textAlign === 'center'} 
          onClick={() => onUpdate({ textAlign: 'center' })}
          icon={<AlignCenter size={16} />}
        />
        <ToolbarButton 
          active={selectedObject.textAlign === 'right'} 
          onClick={() => onUpdate({ textAlign: 'right' })}
          icon={<AlignRight size={16} />}
        />
      </div>

      {/* Style */}
      <div className="flex items-center gap-0 px-0.5 border-r border-slate-100 flex-shrink-0">
        <ToolbarButton 
          active={selectedObject.fontWeight === 'bold'} 
          onClick={() => onUpdate({ fontWeight: selectedObject.fontWeight === 'bold' ? 'normal' : 'bold' })}
          icon={<Bold size={16} />}
        />
        <ToolbarButton 
          active={selectedObject.fontStyle === 'italic'} 
          onClick={() => onUpdate({ fontStyle: selectedObject.fontStyle === 'italic' ? 'normal' : 'italic' })}
          icon={<Italic size={16} />}
        />
      </div>

      {/* Delete */}
      <button 
        onClick={onDelete}
        className="p-1.5 text-red-500 hover:bg-red-50 rounded-xl transition-colors active:scale-90 flex-shrink-0"
      >
        <Trash2 size={16} />
      </button>
    </motion.div>
  );
};

function ToolbarButton({ active, onClick, icon }: { active: boolean, onClick: () => void, icon: React.ReactNode }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "p-2 rounded-xl transition-all active:scale-90",
        active ? "bg-blue-50 text-blue-600" : "text-slate-500 hover:bg-slate-50"
      )}
    >
      {icon}
    </button>
  );
}
