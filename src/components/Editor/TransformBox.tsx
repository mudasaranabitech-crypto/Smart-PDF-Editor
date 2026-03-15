import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';
import { RotateCw, Trash2 } from 'lucide-react';

interface TransformBoxProps {
  children: React.ReactNode;
  isSelected: boolean;
  onRotateStart: (e: React.MouseEvent) => void;
  onResizeStart: (e: React.MouseEvent) => void;
  onDelete: () => void;
  rotation: number;
  width: number;
  height: number;
}

export const TransformBox: React.FC<TransformBoxProps> = ({
  children,
  isSelected,
  onRotateStart,
  onResizeStart,
  onDelete,
  rotation,
  width,
  height,
}) => {
  return (
    <div 
      className={cn(
        "relative group",
        isSelected ? "z-50" : "z-10"
      )}
      style={{
        transform: `rotate(${rotation}deg)`,
        width: typeof width === 'number' ? `${width}%` : width,
        height: typeof height === 'number' ? `${height}%` : height,
      }}
    >
      {children}
      
      {isSelected && (
        <>
          {/* Bounding Box */}
          <div className="absolute inset-0 border-2 border-blue-500 pointer-events-none" />
          
          {/* Rotation Handle */}
          <div className="absolute -top-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1">
            <button 
              className="w-6 h-6 bg-white border border-blue-500 rounded-full flex items-center justify-center text-blue-500 shadow-sm active:scale-90 transition-transform cursor-grab active:cursor-grabbing"
              onMouseDown={onRotateStart}
            >
              <RotateCw size={14} />
            </button>
            <div className="w-0.5 h-4 bg-blue-500" />
          </div>

          {/* Corner Handles */}
          <div 
            className="absolute -top-1 -left-1 w-2 h-2 bg-white border border-blue-500 rounded-sm cursor-nw-resize"
            onMouseDown={onResizeStart}
          />
          <div 
            className="absolute -top-1 -right-1 w-2 h-2 bg-white border border-blue-500 rounded-sm cursor-ne-resize"
            onMouseDown={onResizeStart}
          />
          <div 
            className="absolute -bottom-1 -left-1 w-2 h-2 bg-white border border-blue-500 rounded-sm cursor-sw-resize"
            onMouseDown={onResizeStart}
          />
          <div 
            className="absolute -bottom-1 -right-1 w-2 h-2 bg-white border border-blue-500 rounded-sm cursor-se-resize"
            onMouseDown={onResizeStart}
          />

          {/* Side Handles */}
          <div 
            className="absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-2 bg-white border border-blue-500 rounded-sm cursor-w-resize"
            onMouseDown={onResizeStart}
          />
          <div 
            className="absolute top-1/2 -right-1 -translate-y-1/2 w-2 h-2 bg-white border border-blue-500 rounded-sm cursor-e-resize"
            onMouseDown={onResizeStart}
          />
          <div 
            className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-white border border-blue-500 rounded-sm cursor-n-resize"
            onMouseDown={onResizeStart}
          />
          <div 
            className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-white border border-blue-500 rounded-sm cursor-s-resize"
            onMouseDown={onResizeStart}
          />

          {/* Delete Button */}
          <button 
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center shadow-lg active:scale-90 transition-transform"
          >
            <Trash2 size={16} />
          </button>
        </>
      )}
    </div>
  );
};
