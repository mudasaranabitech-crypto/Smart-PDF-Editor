/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home, 
  Files, 
  Wrench, 
  User, 
  Plus, 
  FileText, 
  Search, 
  Settings,
  ChevronRight,
  Scan,
  Upload,
  Clock
} from 'lucide-react';
import { cn } from './lib/utils';
import { Screen, RecentFile } from './types';

// Mock Data
const INITIAL_RECENT_FILES: RecentFile[] = [
  { id: '1', name: 'Resume_2024.pdf', size: '1.2 MB', lastEdited: '2 hours ago' },
  { id: '2', name: 'Lease_Agreement.pdf', size: '4.5 MB', lastEdited: 'Yesterday' },
  { id: '3', name: 'Project_Proposal.pdf', size: '890 KB', lastEdited: '3 days ago' },
];

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('home');
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [pdfData, setPdfData] = useState<string | null>(null);
  const [pdfName, setPdfName] = useState<string>('');
  const [currentFileId, setCurrentFileId] = useState<string | null>(null);
  const [initialObjects, setInitialObjects] = useState<any[]>([]);
  const [recentFiles, setRecentFiles] = useState<RecentFile[]>([]);
  const [darkMode, setDarkMode] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Load recent files and theme from localStorage
  useEffect(() => {
    const savedFiles = localStorage.getItem('smartpdf_recent_files');
    if (savedFiles) {
      setRecentFiles(JSON.parse(savedFiles));
    }
    const savedTheme = localStorage.getItem('smartpdf_dark_mode');
    if (savedTheme) {
      setDarkMode(JSON.parse(savedTheme));
    }
  }, []);

  // Sync dark mode with localStorage and document
  useEffect(() => {
    localStorage.setItem('smartpdf_dark_mode', JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setPdfData(result);
        setPdfName(file.name);
        setIsEditorOpen(true);

        // Add to recent files (metadata only for now to avoid localStorage limits)
        const fileId = Math.random().toString(36).substr(2, 9);
        const newFile: RecentFile = {
          id: fileId,
          name: file.name,
          size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
          lastEdited: new Date().toLocaleString(),
          data: result,
          objects: []
        };
        
        setCurrentFileId(fileId);
        setInitialObjects([]);
        
        // Try to save to localStorage, handle quota error
        try {
          const updated = [newFile, ...recentFiles.filter(f => f.name !== file.name)].slice(0, 5);
          setRecentFiles(updated);
          localStorage.setItem('smartpdf_recent_files', JSON.stringify(updated));
        } catch (err) {
          console.warn('LocalStorage quota exceeded, saving metadata only');
          const metaOnly = { ...newFile, data: undefined };
          const updated = [metaOnly, ...recentFiles.filter(f => f.name !== file.name)].slice(0, 10);
          setRecentFiles(updated);
          localStorage.setItem('smartpdf_recent_files', JSON.stringify(updated));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const openRecentFile = (file: RecentFile) => {
    if (file.data) {
      setPdfData(file.data);
      setPdfName(file.name);
      setCurrentFileId(file.id);
      setInitialObjects(file.objects || []);
      setIsEditorOpen(true);
    } else {
      alert('File data not found. Please re-upload the file.');
      triggerFileUpload();
    }
  };

  const handleSaveEdits = (objects: any[]) => {
    if (!currentFileId) return;

    const updated = recentFiles.map(f => {
      if (f.id === currentFileId) {
        return {
          ...f,
          objects,
          lastEdited: new Date().toLocaleString()
        };
      }
      return f;
    });

    setRecentFiles(updated);
    try {
      localStorage.setItem('smartpdf_recent_files', JSON.stringify(updated));
    } catch (err) {
      console.warn('Failed to save edits to localStorage');
    }
  };

  const triggerFileUpload = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = ''; // Reset to allow same file re-upload
      fileInputRef.current.click();
    }
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case 'home':
        return <HomeScreen onOpenFile={triggerFileUpload} onOpenRecent={openRecentFile} recentFiles={recentFiles} darkMode={darkMode} />;
      case 'files':
        return <FilesScreen onOpenFile={triggerFileUpload} onOpenRecent={openRecentFile} recentFiles={recentFiles} darkMode={darkMode} />;
      case 'tools':
        return <ToolsScreen darkMode={darkMode} />;
      case 'profile':
        return <ProfileScreen darkMode={darkMode} setDarkMode={setDarkMode} />;
      default:
        return <HomeScreen onOpenFile={triggerFileUpload} onOpenRecent={openRecentFile} recentFiles={recentFiles} darkMode={darkMode} />;
    }
  };

  if (isEditorOpen) {
    return (
      <EditorScreen 
        pdfData={pdfData} 
        pdfName={pdfName} 
        initialObjects={initialObjects}
        onSaveEdits={handleSaveEdits}
        onClose={() => {
          setIsEditorOpen(false);
          setPdfData(null);
          setCurrentFileId(null);
          setInitialObjects([]);
        }} 
      />
    );
  }

  return (
    <div className={cn(
      "flex flex-col h-screen font-sans max-w-md mx-auto shadow-2xl relative overflow-hidden border-x transition-colors duration-300",
      darkMode ? "bg-slate-950 text-slate-100 border-slate-800" : "bg-slate-50 text-slate-900 border-slate-200"
    )}>
      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-28">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentScreen}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            className="h-full"
          >
            {renderScreen()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className={cn(
        "fixed bottom-0 left-0 right-0 max-w-md mx-auto border-t px-6 py-3 flex justify-between items-center z-50 transition-colors duration-300",
        darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
      )}>
        <NavButton 
          active={currentScreen === 'home'} 
          onClick={() => setCurrentScreen('home')} 
          icon={<Home size={24} />} 
          label="Home" 
          darkMode={darkMode}
        />
        <NavButton 
          active={currentScreen === 'files'} 
          onClick={() => setCurrentScreen('files')} 
          icon={<Files size={24} />} 
          label="Files" 
          darkMode={darkMode}
        />
        
        {/* Floating Action Button Placeholder Space */}
        <div className="w-12" />

        <NavButton 
          active={currentScreen === 'tools'} 
          onClick={() => setCurrentScreen('tools')} 
          icon={<Wrench size={24} />} 
          label="Tools" 
          darkMode={darkMode}
        />
        <NavButton 
          active={currentScreen === 'profile'} 
          onClick={() => setCurrentScreen('profile')} 
          icon={<User size={24} />} 
          label="Profile" 
          darkMode={darkMode}
        />

        {/* Floating Action Button */}
        <button 
          onClick={triggerFileUpload}
          className="absolute -top-6 left-1/2 -translate-x-1/2 w-14 h-14 bg-blue-600 text-white rounded-full shadow-lg shadow-blue-200 flex items-center justify-center hover:bg-blue-700 transition-colors active:scale-95"
        >
          <Plus size={32} />
        </button>
      </nav>

      {/* Hidden File Input */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
        accept="application/pdf" 
        className="hidden" 
      />
    </div>
  );
}

function NavButton({ active, onClick, icon, label, darkMode }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string, darkMode?: boolean }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-1 transition-colors",
        active 
          ? "text-blue-600" 
          : (darkMode ? "text-slate-500 hover:text-slate-400" : "text-slate-400 hover:text-slate-600")
      )}
    >
      {icon}
      <span className="text-[10px] font-medium uppercase tracking-wider">{label}</span>
    </button>
  );
}

// --- Screens ---

function HomeScreen({ onOpenFile, onOpenRecent, recentFiles, darkMode }: { onOpenFile: () => void, onOpenRecent: (file: RecentFile) => void, recentFiles: RecentFile[], darkMode: boolean }) {
  const [isScanning, setIsScanning] = useState(false);

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-xl">
            S
          </div>
          <h1 className={cn("text-xl font-bold tracking-tight", darkMode ? "text-white" : "text-slate-900")}>SmartPDF</h1>
        </div>
        <button className={cn("p-2 transition-colors", darkMode ? "text-slate-500 hover:text-slate-300" : "text-slate-400 hover:text-slate-600")}>
          <Search size={24} />
        </button>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-4">
        <QuickActionCard 
          onClick={onOpenFile}
          icon={<Upload className="text-blue-600" />} 
          title="Open PDF" 
          subtitle="From storage"
          darkMode={darkMode}
        />
        <QuickActionCard 
          onClick={() => setIsScanning(true)}
          icon={<Scan className="text-emerald-600" />} 
          title="Scan" 
          subtitle="Use camera"
          darkMode={darkMode}
        />
        <QuickActionCard 
          onClick={() => {
            if (recentFiles.length > 0) onOpenRecent(recentFiles[0]);
            else onOpenFile();
          }}
          icon={<Clock className="text-purple-600" />} 
          title="Recent" 
          subtitle={recentFiles.length > 0 ? `Resume ${recentFiles[0].name}` : "No recent files"}
          darkMode={darkMode}
        />
      </div>

      {/* Recent Files */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className={cn("text-lg font-semibold", darkMode ? "text-slate-200" : "text-slate-900")}>Recent Files</h2>
          <button className="text-blue-600 text-sm font-medium">View All</button>
        </div>
        <div className="space-y-3">
          {recentFiles.length > 0 ? (
            recentFiles.map(file => (
              <FileRow key={file.id} file={file} onClick={() => onOpenRecent(file)} darkMode={darkMode} />
            ))
          ) : (
            <div className={cn(
              "py-8 text-center rounded-2xl border border-dashed transition-colors",
              darkMode ? "bg-slate-900/50 border-slate-800" : "bg-slate-50 border-slate-200"
            )}>
              <FileText size={32} className="mx-auto text-slate-300 mb-2" />
              <p className="text-sm text-slate-400">No files yet. Open a PDF to start.</p>
            </div>
          )}
        </div>
      </div>

      {/* Scan Simulation Modal */}
      <AnimatePresence>
        {isScanning && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black z-[100] flex flex-col"
          >
            <div className="flex-1 relative overflow-hidden">
              {/* Simulated Camera View */}
              <div className="absolute inset-0 bg-slate-900 flex items-center justify-center">
                <div className="w-64 h-96 border-2 border-emerald-400 rounded-lg relative">
                  <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-emerald-400 rounded-tl-lg" />
                  <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-emerald-400 rounded-tr-lg" />
                  <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-emerald-400 rounded-bl-lg" />
                  <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-emerald-400 rounded-br-lg" />
                  <motion.div 
                    animate={{ top: ['10%', '90%', '10%'] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                    className="absolute left-0 right-0 h-0.5 bg-emerald-400/50 shadow-[0_0_15px_rgba(52,211,153,0.5)]"
                  />
                </div>
              </div>
              
              {/* Camera Controls */}
              <div className="absolute top-12 left-0 right-0 px-6 flex justify-between items-center">
                <button onClick={() => setIsScanning(false)} className="text-white p-2 bg-black/20 rounded-full backdrop-blur-md">
                  <ArrowLeft size={24} />
                </button>
                <div className="bg-black/20 px-4 py-1.5 rounded-full backdrop-blur-md text-white text-xs font-medium">
                  Document Mode
                </div>
                <div className="w-10" />
              </div>

              <div className="absolute bottom-12 left-0 right-0 px-6 flex flex-col items-center gap-8">
                <p className="text-white/80 text-sm font-medium">Align document within the frame</p>
                <div className="flex items-center gap-12">
                  <div className="w-12 h-12 rounded-lg border-2 border-white/30 overflow-hidden">
                    <img src="https://picsum.photos/seed/doc/100/100" alt="Gallery" className="w-full h-full object-cover" />
                  </div>
                  <button 
                    onClick={() => {
                      setIsScanning(false);
                      onOpenFile();
                    }}
                    className="w-20 h-20 rounded-full border-4 border-white flex items-center justify-center p-1"
                  >
                    <div className="w-full h-full bg-white rounded-full" />
                  </button>
                  <button className="text-white p-2">
                    <RotateCw size={28} />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function QuickActionCard({ icon, title, subtitle, onClick, darkMode }: { icon: React.ReactNode, title: string, subtitle: string, onClick?: () => void, key?: string, darkMode?: boolean }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "p-4 rounded-2xl border shadow-sm flex flex-col items-start gap-3 transition-all active:scale-[0.98]",
        darkMode 
          ? "bg-slate-900 border-slate-800 hover:border-blue-900" 
          : "bg-white border-slate-100 hover:border-blue-200"
      )}
    >
      <div className={cn("p-2 rounded-lg", darkMode ? "bg-slate-800" : "bg-slate-50")}>
        {icon}
      </div>
      <div className="text-left">
        <p className={cn("font-semibold text-sm", darkMode ? "text-slate-200" : "text-slate-900")}>{title}</p>
        <p className="text-xs text-slate-400">{subtitle}</p>
      </div>
    </button>
  );
}

function FileRow({ file, onClick, darkMode }: { file: RecentFile, onClick: () => void, key?: string, darkMode?: boolean }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full p-4 rounded-2xl border shadow-sm flex items-center gap-4 transition-all active:scale-[0.99]",
        darkMode
          ? "bg-slate-900 border-slate-800 hover:border-blue-900"
          : "bg-white border-slate-100 hover:border-blue-100"
      )}
    >
      <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", darkMode ? "bg-blue-900/30 text-blue-400" : "bg-blue-50 text-blue-600")}>
        <FileText size={24} />
      </div>
      <div className="flex-1 text-left">
        <p className={cn("font-semibold text-sm truncate", darkMode ? "text-slate-200" : "text-slate-900")}>{file.name}</p>
        <p className="text-xs text-slate-400">{file.size} • {file.lastEdited}</p>
      </div>
      <ChevronRight size={20} className="text-slate-300" />
    </button>
  );
}

function FilesScreen({ onOpenFile, onOpenRecent, recentFiles, darkMode }: { onOpenFile: () => void, onOpenRecent: (file: RecentFile) => void, recentFiles: RecentFile[], darkMode: boolean }) {
  return (
    <div className="p-6 space-y-6">
      <h1 className={cn("text-2xl font-bold", darkMode ? "text-white" : "text-slate-900")}>My Files</h1>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        <input 
          type="text" 
          placeholder="Search PDFs..." 
          className={cn(
            "w-full border rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors",
            darkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-900"
          )}
        />
      </div>
      <div className="space-y-3">
        {recentFiles.length > 0 ? (
          recentFiles.map(file => (
            <FileRow key={file.id} file={file} onClick={() => onOpenRecent(file)} darkMode={darkMode} />
          ))
        ) : (
          <div className="py-20 text-center">
            <FileText size={48} className="mx-auto text-slate-200 mb-4" />
            <p className="text-slate-400">No files found</p>
            <button onClick={onOpenFile} className="mt-4 text-blue-600 font-medium">Open a PDF</button>
          </div>
        )}
      </div>
    </div>
  );
}

function ToolsScreen({ darkMode }: { darkMode: boolean }) {
  const tools = [
    { name: 'Merge PDF', icon: <Plus className="text-blue-600" />, desc: 'Combine multiple PDFs' },
    { name: 'Compress', icon: <FileText className="text-emerald-600" />, desc: 'Reduce file size' },
    { name: 'PDF to Word', icon: <FileText className="text-orange-600" />, desc: 'Convert to editable doc' },
    { name: 'Protect', icon: <Settings className="text-purple-600" />, desc: 'Add password' },
  ];

  return (
    <div className="p-6 space-y-6">
      <h1 className={cn("text-2xl font-bold", darkMode ? "text-white" : "text-slate-900")}>All Tools</h1>
      <div className="grid grid-cols-1 gap-4">
        {tools.map((tool, i) => (
          <button 
            key={i} 
            className={cn(
              "p-4 rounded-2xl border shadow-sm flex items-center gap-4 text-left transition-all",
              darkMode ? "bg-slate-900 border-slate-800 hover:border-blue-900" : "bg-white border-slate-100 hover:border-blue-100"
            )}
          >
            <div className={cn("p-3 rounded-xl", darkMode ? "bg-slate-800" : "bg-slate-50")}>{tool.icon}</div>
            <div>
              <p className={cn("font-semibold", darkMode ? "text-slate-200" : "text-slate-900")}>{tool.name}</p>
              <p className="text-xs text-slate-400">{tool.desc}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function ProfileScreen({ darkMode, setDarkMode }: { darkMode: boolean, setDarkMode: (val: boolean) => void }) {
  const [name, setName] = useState('Mudasar Anabi');
  const [email, setEmail] = useState('mudasar.anabitech@gmail.com');
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className="p-6 space-y-8">
      <div className="flex flex-col items-center gap-4">
        <div className={cn("w-24 h-24 rounded-full flex items-center justify-center relative", darkMode ? "bg-blue-900/30 text-blue-400" : "bg-blue-100 text-blue-600")}>
          <User size={48} />
          <button className="absolute bottom-0 right-0 p-1.5 bg-blue-600 text-white rounded-full border-2 border-white">
            <Plus size={12} />
          </button>
        </div>
        <div className="text-center w-full">
          {isEditing ? (
            <div className="space-y-2">
              <input 
                value={name} 
                onChange={(e) => setName(e.target.value)}
                className={cn("text-center font-bold text-xl rounded px-2 py-1 w-full", darkMode ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-900")}
              />
              <input 
                value={email} 
                onChange={(e) => setEmail(e.target.value)}
                className={cn("text-center text-sm rounded px-2 py-1 w-full", darkMode ? "bg-slate-900 text-slate-400" : "bg-slate-100 text-slate-400")}
              />
              <button 
                onClick={() => setIsEditing(false)}
                className="text-blue-600 text-xs font-bold uppercase mt-2"
              >
                Save Changes
              </button>
            </div>
          ) : (
            <>
              <h2 className={cn("text-xl font-bold", darkMode ? "text-white" : "text-slate-900")}>{name}</h2>
              <p className="text-sm text-slate-400">{email}</p>
              <button 
                onClick={() => setIsEditing(true)}
                className="text-blue-600 text-xs font-bold uppercase mt-2"
              >
                Edit Profile
              </button>
            </>
          )}
        </div>
        <button className="bg-blue-600 text-white px-6 py-2 rounded-full font-medium text-sm shadow-lg shadow-blue-200">
          Upgrade to Pro
        </button>
      </div>

      <div className="space-y-2">
        <ProfileItem icon={<Settings size={20} />} label="Account Settings" darkMode={darkMode} />
        <ProfileItem icon={<Clock size={20} />} label="Cloud Sync" darkMode={darkMode} />
        <ProfileItem 
          icon={<Settings size={20} />} 
          label="Dark Mode" 
          toggle 
          active={darkMode}
          onToggle={() => setDarkMode(!darkMode)}
          darkMode={darkMode}
        />
        <ProfileItem icon={<Settings size={20} />} label="App Preferences" darkMode={darkMode} />
      </div>
    </div>
  );
}

function ProfileItem({ icon, label, toggle, active, onToggle, darkMode }: { icon: React.ReactNode, label: string, toggle?: boolean, active?: boolean, onToggle?: () => void, darkMode?: boolean }) {
  return (
    <button 
      onClick={onToggle}
      className={cn(
        "w-full flex items-center justify-between p-4 rounded-xl transition-colors",
        darkMode ? "hover:bg-slate-900" : "hover:bg-slate-100"
      )}
    >
      <div className={cn("flex items-center gap-3", darkMode ? "text-slate-300" : "text-slate-600")}>
        {icon}
        <span className="font-medium">{label}</span>
      </div>
      {toggle ? (
        <div className={cn(
          "w-10 h-5 rounded-full relative transition-colors",
          active ? "bg-blue-600" : "bg-slate-200"
        )}>
          <motion.div 
            animate={{ x: active ? 20 : 0 }}
            className="absolute left-1 top-1 w-3 h-3 bg-white rounded-full shadow-sm" 
          />
        </div>
      ) : (
        <ChevronRight size={20} className="text-slate-300" />
      )}
    </button>
  );
}

// --- Editor Screen ---
import { 
  ArrowLeft, 
  Share2, 
  Save, 
  Type, 
  Link as LinkIcon, 
  CheckSquare, 
  Image as ImageIcon, 
  PenTool, 
  Eraser, 
  Highlighter, 
  Shapes, 
  Undo2, 
  Redo2,
  MoreVertical,
  Download,
  Copy,
  Trash2,
  RotateCw,
  FileDown,
  ZoomIn,
  ZoomOut,
  Sparkles,
  Hand
} from 'lucide-react';
import { PDFCanvas, PDFCanvasHandle } from './components/Editor/PDFCanvas';
import { Toolbar } from './components/Editor/Toolbar';

function EditorScreen({ pdfData, pdfName, initialObjects, onSaveEdits, onClose }: { 
  pdfData: string | null, 
  pdfName: string, 
  initialObjects: any[],
  onSaveEdits: (objects: any[]) => void,
  onClose: () => void 
}) {
  const [activeTool, setActiveTool] = useState<string | null>(null);
  const [showPageMenu, setShowPageMenu] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date>(new Date());
  const [zoom, setZoom] = useState(1);
  const [selectedFontSize, setSelectedFontSize] = useState(14);
  const canvasRef = useRef<PDFCanvasHandle>(null);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Save edits to local storage first
      const currentObjects = canvasRef.current?.getObjects() || [];
      onSaveEdits(currentObjects);

      const exportedUrl = await canvasRef.current?.exportPDF();
      if (exportedUrl) {
        const link = document.createElement('a');
        link.href = exportedUrl;
        link.download = `edited_${pdfName || 'document.pdf'}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setLastSaved(new Date());
      } else {
        alert('Failed to export PDF');
      }
    } catch (err) {
      console.error(err);
      alert('Error saving PDF');
    } finally {
      setIsSaving(false);
    }
  };

  // Autosave simulation
  useEffect(() => {
    const interval = setInterval(() => {
      if (canvasRef.current) {
        const currentObjects = canvasRef.current.getObjects();
        onSaveEdits(currentObjects);
        setLastSaved(new Date());
      }
    }, 30000); // Autosave every 30 seconds
    return () => clearInterval(interval);
  }, [onSaveEdits]);

  const tools = [
    { id: 'pan', icon: <Hand size={20} />, label: 'Pan' },
    { id: 'text', icon: <Type size={20} />, label: 'Text' },
    { id: 'image', icon: <ImageIcon size={20} />, label: 'Image' },
    { id: 'form', icon: <CheckSquare size={20} />, label: 'Form' },
    { id: 'sign', icon: <PenTool size={20} />, label: 'Sign' },
    { id: 'whiteout', icon: <Eraser size={20} />, label: 'Whiteout' },
    { id: 'annotate', icon: <Highlighter size={20} />, label: 'Annotate' },
    { id: 'shape', icon: <Shapes size={20} />, label: 'Shapes' },
  ];

  return (
    <div className="flex flex-col h-screen bg-slate-800 font-sans text-white max-w-md mx-auto relative overflow-hidden">
      {/* Top Bar */}
      <header className="bg-slate-900 px-4 py-3 flex items-center justify-between border-b border-slate-700 z-30">
        <div className="flex items-center gap-3">
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-lg transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h2 className="text-sm font-semibold truncate max-w-[120px]">{pdfName || 'Untitled.pdf'}</h2>
            <p className="text-[10px] text-slate-400">Saved {lastSaved.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button 
            onClick={() => canvasRef.current?.undo()}
            className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-white"
          >
            <Undo2 size={20} />
          </button>
          <button 
            onClick={() => canvasRef.current?.redo()}
            className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-white"
          >
            <Redo2 size={20} />
          </button>
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="bg-blue-600 text-white px-4 py-1.5 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors ml-2 disabled:opacity-50"
          >
            {isSaving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </header>

      {/* Property Bar / Zoom Controls */}
      <div className="bg-slate-800/90 backdrop-blur-md px-4 py-2 flex items-center justify-between border-b border-slate-700/50 z-20">
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setZoom(prev => Math.max(0.5, prev - 0.25))}
            className="p-1.5 bg-slate-700 rounded-md hover:bg-slate-600 transition-colors"
          >
            <ZoomOut size={16} />
          </button>
          <span className="text-xs font-mono w-12 text-center">{Math.round(zoom * 100)}%</span>
          <button 
            onClick={() => setZoom(1)}
            className="p-1.5 bg-slate-700 rounded-md hover:bg-slate-600 transition-colors text-[10px] font-bold px-2"
          >
            FIT
          </button>
          <button 
            onClick={() => setZoom(prev => Math.min(3, prev + 0.25))}
            className="p-1.5 bg-slate-700 rounded-md hover:bg-slate-600 transition-colors"
          >
            <ZoomIn size={16} />
          </button>
        </div>

        <div className="flex items-center gap-3">
        </div>
      </div>

      {/* Font Size Slider (Conditional) */}
      {activeTool === 'text' && (
        <div className="bg-slate-900/80 px-4 py-2 flex items-center gap-4 border-b border-slate-700 z-20">
          <span className="text-[10px] font-bold uppercase text-slate-400">Font Size</span>
          <input 
            type="range" 
            min="8" 
            max="72" 
            value={selectedFontSize} 
            onChange={(e) => setSelectedFontSize(parseInt(e.target.value))}
            className="flex-1 h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
          <span className="text-xs font-mono w-6">{selectedFontSize}</span>
        </div>
      )}

      {/* PDF View Area */}
      <PDFCanvas 
        ref={canvasRef} 
        activeTool={activeTool} 
        pdfData={pdfData} 
        zoom={zoom} 
        fontSize={selectedFontSize} 
        initialObjects={initialObjects}
      />

      {/* Bottom Toolbar */}
      <div className="z-30">
        <Toolbar 
          activeTool={activeTool} 
          onToolSelect={(id) => setActiveTool(activeTool === id ? null : id)} 
          tools={tools} 
        />
        
        {/* Tool Options (Conditional) */}
        <AnimatePresence>
          {activeTool && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-slate-800 px-4 py-3 flex items-center justify-between border-t border-slate-700"
            >
              <div className="flex gap-4">
                <button className="w-6 h-6 rounded-full bg-black border border-white/20" />
                <button className="w-6 h-6 rounded-full bg-blue-500" />
                <button className="w-6 h-6 rounded-full bg-red-500" />
              </div>
              <div className="flex items-center gap-4">
                <span className="text-xs font-medium text-slate-400">Size: 14px</span>
                <div className="w-24 h-1 bg-slate-700 rounded-full relative">
                  <div className="absolute left-0 top-0 h-full w-1/2 bg-blue-500 rounded-full" />
                  <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow" />
                </div>
              </div>
              <button onClick={() => setActiveTool(null)} className="text-blue-400 text-xs font-bold uppercase tracking-wider">
                Done
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Safe Area Padding for Mobile */}
        <div className="h-6 bg-slate-900" />
      </div>

      {/* Page Controls FAB */}
      <button 
        onClick={() => setShowPageMenu(true)}
        className="absolute bottom-32 right-6 w-12 h-12 bg-slate-800 text-white rounded-full shadow-xl border border-slate-700 flex items-center justify-center active:scale-90 transition-transform z-20"
      >
        <MoreVertical size={24} />
      </button>

      {/* Page Management Modal */}
      <AnimatePresence>
        {showPageMenu && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPageMenu(false)}
              className="absolute inset-0 bg-black/60 z-40"
            />
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="absolute bottom-0 left-0 right-0 bg-slate-900 rounded-t-3xl p-6 z-50 space-y-6"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold">Page Controls</h3>
                <button onClick={() => setShowPageMenu(false)} className="text-slate-400">Close</button>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <MenuButton icon={<Plus size={20} />} label="Insert Page" />
                <MenuButton icon={<Trash2 size={20} className="text-red-400" />} label="Delete Page" />
                <MenuButton icon={<Copy size={20} />} label="Duplicate" />
                <MenuButton icon={<RotateCw size={20} />} label="Rotate" />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Export Modal */}
      <AnimatePresence>
        {showExportMenu && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowExportMenu(false)}
              className="absolute inset-0 bg-black/60 z-40"
            />
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="absolute bottom-0 left-0 right-0 bg-slate-900 rounded-t-3xl p-6 z-50 space-y-6"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold">Export Options</h3>
                <button onClick={() => setShowExportMenu(false)} className="text-slate-400">Close</button>
              </div>
              <div className="space-y-3">
                <ExportItem icon={<FileDown size={20} />} label="Export as PDF" subtitle="Standard document format" />
                <ExportItem icon={<FileDown size={20} />} label="Flattened PDF" subtitle="Merge all edits into background" />
                <ExportItem icon={<ImageIcon size={20} />} label="Export as Image" subtitle="PNG or JPG format" />
                <ExportItem icon={<Share2 size={20} />} label="Share Link" subtitle="Generate a public link" />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function MenuButton({ icon, label }: { icon: React.ReactNode, label: string }) {
  return (
    <button className="flex flex-col items-center justify-center gap-2 p-4 bg-slate-800 rounded-2xl border border-slate-700 active:bg-slate-700 transition-colors">
      {icon}
      <span className="text-xs font-medium">{label}</span>
    </button>
  );
}

function ExportItem({ icon, label, subtitle }: { icon: React.ReactNode, label: string, subtitle: string }) {
  return (
    <button className="w-full flex items-center gap-4 p-4 bg-slate-800 rounded-2xl border border-slate-700 active:bg-slate-700 transition-colors text-left">
      <div className="p-2 bg-slate-700 rounded-lg text-blue-400">
        {icon}
      </div>
      <div>
        <p className="font-semibold text-sm">{label}</p>
        <p className="text-xs text-slate-400">{subtitle}</p>
      </div>
    </button>
  );
}
