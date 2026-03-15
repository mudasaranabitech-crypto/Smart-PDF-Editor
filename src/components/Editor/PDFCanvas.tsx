import React, { useState, useEffect, useRef, useImperativeHandle } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../lib/utils';
import { Document, Page, pdfjs } from 'react-pdf';
import { FileDown, RotateCw, Trash2, Type, PenTool, Eraser, Highlighter, Shapes, ImageIcon, CheckSquare, ZoomIn, ZoomOut, Sparkles } from 'lucide-react';
import { EditorObject, ObjectType } from '../../types';
import { TransformBox } from './TransformBox';
import { PDFDocument, rgb, StandardFonts, degrees } from 'pdf-lib';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import { FloatingToolbar } from './FloatingToolbar';

// Set up the worker for react-pdf
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PDFCanvasProps {
  activeTool: string | null;
  pdfData: string | null;
  zoom: number;
  fontSize: number;
  initialObjects?: EditorObject[];
}

export interface PDFCanvasHandle {
  undo: () => void;
  redo: () => void;
  exportPDF: () => Promise<string | null>;
  getObjects: () => EditorObject[];
}

export const PDFCanvas = React.forwardRef<PDFCanvasHandle, PDFCanvasProps>(({ activeTool, pdfData, zoom, fontSize, initialObjects = [] }, ref) => {
  const [objects, setObjects] = useState<EditorObject[]>(initialObjects);
  const [history, setHistory] = useState<EditorObject[][]>([initialObjects]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isEditingId, setIsEditingId] = useState<string | null>(null);
  const [numPages, setNumPages] = useState<number | null>(null);
  const [pageWidth, setPageWidth] = useState<number>(350);
  
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [isRotating, setIsRotating] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0, scrollLeft: 0, scrollTop: 0 });
  
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [initialMousePos, setInitialMousePos] = useState({ x: 0, y: 0 });
  const [initialObjState, setInitialObjState] = useState<Partial<EditorObject>>({});
  const [creationStart, setCreationStart] = useState({ x: 0, y: 0, pageIdx: 0 });

  const containerRef = useRef<HTMLDivElement>(null);

  // Expose methods via ref
  useImperativeHandle(ref, () => ({
    undo,
    redo,
    exportPDF,
    getObjects: () => objects,
  }));

  // Panning Logic
  const handlePanStart = (e: React.MouseEvent) => {
    if (activeTool && activeTool !== 'pan') return;
    setIsPanning(true);
    if (containerRef.current) {
      setPanStart({
        x: e.clientX,
        y: e.clientY,
        scrollLeft: containerRef.current.scrollLeft,
        scrollTop: containerRef.current.scrollTop
      });
    }
  };

  // Update selected object font size when prop changes
  useEffect(() => {
    if (selectedId && activeTool === 'text') {
      const obj = objects.find(o => o.id === selectedId);
      if (obj && obj.type === 'text' && obj.fontSize !== fontSize) {
        updateObject(selectedId, { fontSize });
      }
    }
  }, [fontSize, selectedId]);

  // Undo/Redo Logic
  const pushToHistory = (newObjects: EditorObject[]) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push([...newObjects]);
    if (newHistory.length > 100) newHistory.shift();
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const undo = () => {
    if (historyIndex > 0) {
      const prev = history[historyIndex - 1];
      setObjects(prev);
      setHistoryIndex(historyIndex - 1);
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      const next = history[historyIndex + 1];
      setObjects(next);
      setHistoryIndex(historyIndex + 1);
    }
  };

  // Real PDF Export using pdf-lib
  const exportPDF = async () => {
    if (!pdfData) return null;
    try {
      const existingPdfBytes = await fetch(pdfData).then(res => res.arrayBuffer());
      const pdfDoc = await PDFDocument.load(existingPdfBytes);
      const pages = pdfDoc.getPages();
      
      // Embed standard fonts
      const fonts = {
        sans: {
          normal: await pdfDoc.embedFont(StandardFonts.Helvetica),
          bold: await pdfDoc.embedFont(StandardFonts.HelveticaBold),
          italic: await pdfDoc.embedFont(StandardFonts.HelveticaOblique),
          boldItalic: await pdfDoc.embedFont(StandardFonts.HelveticaBoldOblique),
        },
        serif: {
          normal: await pdfDoc.embedFont(StandardFonts.TimesRoman),
          bold: await pdfDoc.embedFont(StandardFonts.TimesRomanBold),
          italic: await pdfDoc.embedFont(StandardFonts.TimesRomanItalic),
          boldItalic: await pdfDoc.embedFont(StandardFonts.TimesRomanBoldItalic),
        },
        mono: {
          normal: await pdfDoc.embedFont(StandardFonts.Courier),
          bold: await pdfDoc.embedFont(StandardFonts.CourierBold),
          italic: await pdfDoc.embedFont(StandardFonts.CourierOblique),
          boldItalic: await pdfDoc.embedFont(StandardFonts.CourierBoldOblique),
        }
      };

      for (const obj of objects) {
        const page = pages[obj.pageIndex];
        if (!page) continue;
        
        const { width, height } = page.getSize();
        const x = (obj.x / 100) * width;
        const y = height - ((obj.y / 100) * height) - ((obj.height / 100) * height);
        const w = (obj.width / 100) * width;
        const h = (obj.height / 100) * height;
        const rotationAngle = degrees(-obj.rotation);

        if (obj.type === 'whiteout') {
          page.drawRectangle({
            x, y, width: w, height: h,
            color: rgb(1, 1, 1),
            rotate: rotationAngle,
          });
        } else if (obj.type === 'text' && obj.content) {
          // Select font family
          let family = fonts.sans;
          if (obj.fontFamily?.toLowerCase().includes('serif')) family = fonts.serif;
          if (obj.fontFamily?.toLowerCase().includes('mono')) family = fonts.mono;
          
          // Select weight/style
          let font = family.normal;
          if (obj.fontWeight === 'bold' && obj.fontStyle === 'italic') font = family.boldItalic;
          else if (obj.fontWeight === 'bold') font = family.bold;
          else if (obj.fontStyle === 'italic') font = family.italic;

          // Draw background if specified (to hide original text)
          if (obj.fillColor) {
            page.drawRectangle({
              x, y, width: w, height: h,
              color: rgb(1, 1, 1),
              rotate: rotationAngle,
            });
          }

          // Parse color
          let textColor = rgb(0, 0, 0);
          if (obj.color && obj.color.startsWith('#')) {
            const hex = obj.color.replace('#', '');
            const r = parseInt(hex.substring(0, 2), 16) / 255;
            const g = parseInt(hex.substring(2, 4), 16) / 255;
            const b = parseInt(hex.substring(4, 6), 16) / 255;
            if (!isNaN(r) && !isNaN(g) && !isNaN(b)) {
              textColor = rgb(r, g, b);
            }
          }

          const fontSize = obj.fontSize || 12;
          // Adjust Y to be slightly lower to avoid clipping at the top
          // and use a slightly larger maxWidth to prevent premature wrapping/clipping
          page.drawText(obj.content, {
            x, 
            y: y + h - (fontSize * 0.85), // Adjusted baseline
            size: fontSize,
            font: font,
            color: textColor,
            maxWidth: w + 2, // Slight buffer
            lineHeight: fontSize * 1.2,
            rotate: rotationAngle,
          });
        } else if (obj.type === 'annotate') {
          page.drawRectangle({
            x, y, width: w, height: h,
            color: rgb(1, 1, 0),
            opacity: 0.4,
            rotate: rotationAngle,
          });
        }
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      return URL.createObjectURL(blob);
    } catch (err) {
      console.error('Export failed:', err);
      return null;
    }
  };

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
  };

  const handleCanvasMouseDown = async (e: React.MouseEvent<HTMLDivElement>, pageIdx: number) => {
    setSelectedId(null);
    setIsEditingId(null);

    if (!activeTool || activeTool === 'pan') {
      handlePanStart(e);
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    // If text tool is active, try to detect existing PDF text
    if (activeTool === 'text') {
      try {
        const loadingTask = pdfjs.getDocument(pdfData!);
        const pdf = await loadingTask.promise;
        const page = await pdf.getPage(pageIdx + 1);
        const textContent = await page.getTextContent();
        const viewport = page.getViewport({ scale: 1 });

        // Find text item at this position
        const clickedItem = textContent.items.find((item: any) => {
          const tx = pdfjs.Util.transform(viewport.transform, item.transform);
          const itemX = (tx[4] / viewport.width) * 100;
          const itemY = ((tx[5] - item.height) / viewport.height) * 100;
          const itemW = (item.width / viewport.width) * 100;
          const itemH = (item.height / viewport.height) * 100;

          // Add some padding for easier clicking
          const padding = 1;
          return x >= itemX - padding && x <= itemX + itemW + padding &&
                 y >= itemY - padding && y <= itemY + itemH + padding;
        });

        if (clickedItem) {
          const item = clickedItem as any;
          const tx = pdfjs.Util.transform(viewport.transform, item.transform);
          const itemX = (tx[4] / viewport.width) * 100;
          const itemY = ((tx[5] - item.height) / viewport.height) * 100;

          const newObject: EditorObject = {
            id: Math.random().toString(36).substr(2, 9),
            type: 'text',
            pageIndex: pageIdx,
            x: itemX,
            y: itemY,
            width: (item.width / viewport.width) * 100 || 20,
            height: (item.height / viewport.height) * 100 || 3,
            rotation: 0,
            scale: 1,
            opacity: 1,
            layerIndex: objects.length,
            content: item.str,
            fontSize: item.transform[0] || 12,
            fontFamily: 'Helvetica',
            fillColor: '#ffffff', // White background to hide original text
          };

          const updated = [...objects, newObject];
          setObjects(updated);
          setSelectedId(newObject.id);
          pushToHistory(updated);
          return;
        }
      } catch (err) {
        console.error('Text detection failed:', err);
      }
    }

    setIsCreating(true);
    setCreationStart({ x, y, pageIdx });

    const newObject: EditorObject = {
      id: Math.random().toString(36).substr(2, 9),
      type: activeTool as ObjectType,
      pageIndex: pageIdx,
      x,
      y,
      width: 0.1,
      height: 0.1,
      rotation: 0,
      scale: 1,
      opacity: 1,
      layerIndex: objects.length,
      content: activeTool === 'text' ? 'Type here...' : undefined,
      color: activeTool === 'annotate' ? 'rgba(255, 255, 0, 0.4)' : '#000000',
      fontSize: fontSize,
    };

    setObjects([...objects, newObject]);
    setSelectedId(newObject.id);
  };

  const handleObjectClick = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (selectedId === id && e.detail === 2) {
      setIsEditingId(id);
    } else {
      setSelectedId(id);
    }
  };

  const deleteObject = (id: string) => {
    const updated = objects.filter(o => o.id !== id);
    setObjects(updated);
    setSelectedId(null);
    pushToHistory(updated);
  };

  const updateObject = (id: string, updates: Partial<EditorObject>) => {
    const updated = objects.map(o => o.id === id ? { ...o, ...updates } : o);
    setObjects(updated);
    // Don't push to history here, push on MouseUp for drag/resize
  };

  const handleMouseDown = (e: React.MouseEvent, obj: EditorObject) => {
    e.stopPropagation();
    if (selectedId !== obj.id) {
      setSelectedId(obj.id);
      return;
    }
    setIsDragging(true);
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  const handleRotateStart = (e: React.MouseEvent, obj: EditorObject) => {
    e.stopPropagation();
    setIsRotating(true);
    setSelectedId(obj.id);
    setInitialMousePos({ x: e.clientX, y: e.clientY });
    setInitialObjState({ rotation: obj.rotation });
  };

  const handleResizeStart = (e: React.MouseEvent, obj: EditorObject) => {
    e.stopPropagation();
    setIsResizing(true);
    setSelectedId(obj.id);
    setInitialMousePos({ x: e.clientX, y: e.clientY });
    setInitialObjState({ 
      width: obj.width, 
      height: obj.height,
      fontSize: obj.fontSize 
    });
  };

  const handleMouseMove = (e: React.MouseEvent, pageIdx: number) => {
    if (isPanning && containerRef.current) {
      const dx = e.clientX - panStart.x;
      const dy = e.clientY - panStart.y;
      containerRef.current.scrollLeft = panStart.scrollLeft - dx;
      containerRef.current.scrollTop = panStart.scrollTop - dy;
      return;
    }

    if (isCreating) {
      const rect = e.currentTarget.getBoundingClientRect();
      const currentX = ((e.clientX - rect.left) / rect.width) * 100;
      const currentY = ((e.clientY - rect.top) / rect.height) * 100;

      const width = Math.abs(currentX - creationStart.x);
      const height = Math.abs(currentY - creationStart.y);
      const x = Math.min(currentX, creationStart.x);
      const y = Math.min(currentY, creationStart.y);

      setObjects(objects.map(o => o.id === selectedId ? { ...o, x, y, width, height } : o));
      return;
    }

    if (!selectedId) return;

    if (isDragging) {
      const pageRect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const x = ((e.clientX - pageRect.left - dragOffset.x) / pageRect.width) * 100;
      const y = ((e.clientY - pageRect.top - dragOffset.y) / pageRect.height) * 100;
      setObjects(objects.map(o => o.id === selectedId ? { ...o, x, y } : o));
    } else if (isRotating) {
      const deltaX = e.clientX - initialMousePos.x;
      const newRotation = (initialObjState.rotation || 0) + deltaX;
      setObjects(objects.map(o => o.id === selectedId ? { ...o, rotation: newRotation } : o));
    } else if (isResizing) {
      const deltaX = ((e.clientX - initialMousePos.x) / (pageWidth * zoom)) * 100;
      const deltaY = ((e.clientY - initialMousePos.y) / (pageWidth * zoom * 1.414)) * 100;
      
      setObjects(objects.map(o => {
        if (o.id === selectedId) {
          const newWidth = Math.max(1, (initialObjState.width || 0) + deltaX);
          const newHeight = Math.max(1, (initialObjState.height || 0) + deltaY);
          
          // Proportional font scaling for text objects
          let newFontSize = o.fontSize;
          if (o.type === 'text' && initialObjState.height) {
            const scaleFactor = newHeight / initialObjState.height;
            newFontSize = Math.round((initialObjState.fontSize || 12) * scaleFactor);
          }
          
          return { 
            ...o, 
            width: newWidth,
            height: newHeight,
            fontSize: newFontSize
          };
        }
        return o;
      }));
    }
  };

  const handleMouseUp = () => {
    if (isDragging || isRotating || isResizing || isCreating || isPanning) {
      setIsDragging(false);
      setIsRotating(false);
      setIsResizing(false);
      setIsCreating(false);
      setIsPanning(false);
      if (!isPanning) {
        pushToHistory(objects);
      }
    }
  };

  return (
    <div 
      ref={containerRef}
      className={cn(
        "flex-1 overflow-auto bg-slate-700/50 p-8 scroll-smooth scrollbar-thin scrollbar-thumb-slate-600 scrollbar-track-transparent",
        !activeTool && !selectedId && "cursor-grab active:cursor-grabbing"
      )}
      style={{ overscrollBehavior: 'none' }}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <div className="flex flex-col items-center gap-8 min-w-max min-h-full mx-auto">
        {pdfData ? (
          <>
            <Document
              file={pdfData}
              onLoadSuccess={onDocumentLoadSuccess}
              className="flex flex-col gap-8"
            >
            {Array.from(new Array(numPages), (el, index) => (
              <div 
                key={`page_${index + 1}`} 
                className="relative shadow-2xl rounded-sm overflow-hidden flex-shrink-0 bg-white"
                onMouseDown={(e) => handleCanvasMouseDown(e, index)}
                onMouseMove={(e) => handleMouseMove(e, index)}
              >
                <Page 
                  pageNumber={index + 1} 
                  width={pageWidth * zoom}
                  renderTextLayer={false}
                  renderAnnotationLayer={false}
                />
                
                {/* Objects Layer */}
                <div className="absolute inset-0 pointer-events-none">
                  {objects
                    .filter(obj => obj.pageIndex === index)
                    .map((obj) => (
                    <div 
                      key={obj.id}
                      style={{ 
                        left: `${obj.x}%`, 
                        top: `${obj.y}%`,
                        width: `${obj.width}%`,
                        height: `${obj.height}%`,
                      }}
                      className="absolute pointer-events-auto"
                      onMouseDown={(e) => handleMouseDown(e, obj)}
                      onClick={(e) => handleObjectClick(e, obj.id)}
                      onDoubleClick={(e) => e.stopPropagation()}
                    >
                      <TransformBox
                        isSelected={selectedId === obj.id}
                        rotation={obj.rotation}
                        width={100}
                        height={100}
                        onRotateStart={(e) => handleRotateStart(e, obj)}
                        onResizeStart={(e) => handleResizeStart(e, obj)}
                        onDelete={() => deleteObject(obj.id)}
                      >
                        <div className="w-full h-full flex items-center justify-center overflow-hidden">
                          {obj.type === 'text' && (
                            <div 
                              className={cn(
                                "w-full h-full p-0.5 outline-none text-slate-900 break-words",
                                obj.fillColor && "bg-white"
                              )}
                              style={{ 
                                fontSize: `${(obj.fontSize || 14) * zoom}px`,
                                color: obj.color || '#000000',
                                textAlign: obj.textAlign || 'left',
                                fontWeight: obj.fontWeight || 'bold',
                                fontStyle: obj.fontStyle || 'normal',
                                fontFamily: obj.fontFamily || 'Inter, sans-serif',
                              }}
                              contentEditable={isEditingId === obj.id}
                              onDoubleClick={(e) => {
                                e.stopPropagation();
                                setIsEditingId(obj.id);
                              }}
                              suppressContentEditableWarning
                              onBlur={(e) => {
                                updateObject(obj.id, { content: e.currentTarget.textContent || '' });
                                setIsEditingId(null);
                                pushToHistory(objects);
                              }}
                              autoFocus={isEditingId === obj.id}
                            >
                              {obj.content}
                            </div>
                          )}
                          {obj.type === 'whiteout' && (
                            <div className="w-full h-full bg-white border border-slate-200 shadow-sm" />
                          )}
                          {obj.type === 'sign' && (
                            <div 
                              className="text-blue-600 font-serif italic text-2xl border-b-2 border-blue-300 px-1 whitespace-nowrap outline-none min-w-[100px] text-center"
                              contentEditable={isEditingId === obj.id}
                              onDoubleClick={(e) => {
                                e.stopPropagation();
                                setIsEditingId(obj.id);
                              }}
                              suppressContentEditableWarning
                              onBlur={(e) => {
                                updateObject(obj.id, { content: e.currentTarget.textContent || '' });
                                setIsEditingId(null);
                                pushToHistory(objects);
                              }}
                              autoFocus={isEditingId === obj.id}
                            >
                              {obj.content || 'John Doe'}
                            </div>
                          )}
                          {obj.type === 'annotate' && (
                            <div className="w-full h-full bg-yellow-300/40" />
                          )}
                          {obj.type === 'shape' && (
                            <div className="w-full h-full border-2 border-blue-500 rounded-lg bg-blue-500/10" />
                          )}
                          {obj.type === 'image' && (
                            <img 
                              src="https://picsum.photos/seed/pdf/200/200" 
                              alt="PDF" 
                              className="w-full h-full object-cover opacity-80" 
                              referrerPolicy="no-referrer"
                            />
                          )}
                          {obj.type === 'form' && (
                            <div className="w-full h-full border border-slate-300 bg-slate-50 rounded px-2 flex items-center text-xs text-slate-400 italic">
                              Form Field
                            </div>
                          )}
                        </div>
                      </TransformBox>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </Document>

          {selectedId && objects.find(o => o.id === selectedId)?.type === 'text' && (
            <FloatingToolbar 
              selectedObject={objects.find(o => o.id === selectedId)!}
              onUpdate={(updates) => updateObject(selectedId, updates)}
              onDelete={() => deleteObject(selectedId)}
            />
          )}
        </>
      ) : (
        <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-4">
          <div className="w-16 h-16 bg-slate-600 rounded-full flex items-center justify-center animate-pulse">
            <FileDown size={32} />
          </div>
          <p className="text-sm font-medium">No PDF loaded</p>
        </div>
      )}
      </div>
    </div>
  );
});
