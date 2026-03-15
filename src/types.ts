export type Screen = 'home' | 'files' | 'tools' | 'profile' | 'editor';

export interface RecentFile {
  id: string;
  name: string;
  size: string;
  lastEdited: string;
  thumbnail?: string;
  data?: string;
  objects?: EditorObject[];
}

export interface PDFTool {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export type ObjectType = 'text' | 'image' | 'shape' | 'whiteout' | 'annotate' | 'sign' | 'form' | 'pen';

export interface EditorObject {
  id: string;
  type: ObjectType;
  pageIndex: number;
  x: number; // Percentage
  y: number; // Percentage
  width: number; // Percentage or px
  height: number; // Percentage or px
  rotation: number;
  scale: number;
  opacity: number;
  layerIndex: number;
  isSelected?: boolean;
  content?: string;
  color?: string;
  fontSize?: number;
  fontFamily?: string;
  fontWeight?: string;
  fontStyle?: string;
  textAlign?: 'left' | 'center' | 'right';
  strokeColor?: string;
  strokeWidth?: number;
  fillColor?: string;
  points?: { x: number, y: number }[]; // For pen tool
}

export interface EditorState {
  objects: EditorObject[];
  activeTool: string | null;
  selectedObjectId: string | null;
  zoom: number;
  currentPage: number;
  isExtractingText: boolean;
}
