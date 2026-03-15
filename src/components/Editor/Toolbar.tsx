import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';

interface ToolbarProps {
  activeTool: string | null;
  onToolSelect: (id: string) => void;
  tools: { id: string; icon: React.ReactNode; label: string }[];
}

export const Toolbar: React.FC<ToolbarProps> = ({ activeTool, onToolSelect, tools }) => {
  return (
    <div className="bg-slate-900 border-t border-slate-700">
      <div className="flex overflow-x-auto py-3 px-3 gap-3 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
        {tools.map((tool) => (
          <button 
            key={tool.id}
            onClick={() => onToolSelect(tool.id)}
            className={cn(
              "flex flex-col items-center gap-1 min-w-[48px] flex-shrink-0 transition-all",
              activeTool === tool.id ? "text-blue-400 scale-105" : "text-slate-400"
            )}
          >
            <div className={cn(
              "p-2.5 rounded-xl transition-colors",
              activeTool === tool.id ? "bg-blue-500/20" : "bg-slate-800"
            )}>
              {tool.icon}
            </div>
            <span className="text-[10px] font-medium">{tool.label}</span>
          </button>
        ))}
        {/* Spacer for scroll end */}
        <div className="min-w-[40px] flex-shrink-0" />
      </div>
    </div>
  );
};
