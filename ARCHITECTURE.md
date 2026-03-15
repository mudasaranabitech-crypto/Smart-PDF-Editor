# SmartPDF - Project Architecture & Logic

This document provides a detailed overview of the SmartPDF application structure, core logic, and feature implementation for developers and AI tools.

## 1. Project Overview
SmartPDF is a mobile-first, high-performance PDF editor built with React, TypeScript, and Tailwind CSS. It allows users to view, annotate, edit, and export PDF documents with a focus on ease of use and precision.

## 2. Core Technologies
- **React 18**: UI Framework.
- **TypeScript**: Type safety and better developer experience.
- **Tailwind CSS**: Utility-first styling.
- **react-pdf**: PDF rendering engine.
- **pdf-lib**: PDF manipulation and export.
- **motion/react**: Smooth animations and transitions.
- **lucide-react**: Consistent iconography.

## 3. Directory Structure
- `/src/components`: Reusable UI components.
  - `/Editor`: Components specific to the PDF editing experience.
    - `PDFCanvas.tsx`: The main editing stage. Handles rendering, panning, and object manipulation.
    - `Toolbar.tsx`: Bottom tool selection bar.
    - `FloatingToolbar.tsx`: Context-aware property editor for selected objects.
    - `TransformBox.tsx`: Handles resizing, rotation, and dragging of objects.
- `/src/services`: Logic for external integrations.
- `/src/lib`: Utility functions and shared configurations.
- `/src/types.ts`: Global type definitions.

## 4. Feature Implementation Details

### PDF Viewing & Navigation
- **Rendering**: Uses `react-pdf` to render pages as canvases.
- **Zooming**: Supports 50% to 300% zoom. The "Fit" button resets zoom to 100% (or fits to width).
- **Panning**: Custom implementation in `PDFCanvas` using `scrollLeft`/`scrollTop` manipulation during mouse/touch drag.
- **Page Navigation**: Vertical scroll through all pages of the document.

### Editing Capabilities
- **Text Tool**:
    - **Properties**: Font size (8pt to 72pt), Font Family (Sans, Serif, Mono, Inter, etc.), Color, Bold, Italic, Alignment.
    - **Interaction**: Click to place, drag to move, handles to resize/rotate.
- **Whiteout Tool**:
    - **Logic**: Places a solid white rectangle over content.
    - **Use Case**: Redacting sensitive information or "erasing" text.
- **Annotations**:
    - **Highlight**: Semi-transparent yellow rectangles.
    - **Shapes**: Rectangles and circles for visual emphasis.
- **Pen Tool**:
    - **Implementation**: Captures mouse paths and renders them as SVG paths or canvas strokes.

### Object Transformation (TransformBox)
- **Dragging**: Updates `x` and `y` percentages.
- **Resizing**: Updates `width` and `height` percentages.
- **Rotating**: Updates `rotation` in degrees.
- **Layering**: Objects are rendered in order of their `layerIndex`.

### Export Engine (pdf-lib)
- **Process**:
    1. Fetches original PDF bytes.
    2. Maps web coordinates (top-left) to PDF points (bottom-left).
    3. Embeds standard PDF fonts (Helvetica, Times, Courier) including Bold/Italic variants.
    4. Draws rectangles for whiteout/shapes and text for content.
    5. Generates a new Blob and triggers download.

### State & History
- **Undo/Redo**: Maintains a history stack of `objects` arrays.
- **Persistence**: Recent files and user preferences (like Dark Mode) are persisted in `localStorage`.
- **Autosave**: The editor automatically saves the current state of objects to `localStorage` every 30 seconds.

### Theme & Styling
- **Dark Mode**: Supports a global dark theme that can be toggled from the Profile screen.
- **Persistence**: Theme preference is saved in `localStorage` and applied on application load.
- **Responsive Design**: Uses Tailwind CSS with mobile-first breakpoints and fluid layouts.

## 5. UI/UX Patterns
- **Mobile-First**: Optimized for touch with large hit areas.
- **Contextual Toolbars**: The `FloatingToolbar` appears only when an object is selected to minimize clutter.
- **Visual Feedback**: Uses `motion/react` for smooth transitions and `lucide-react` for intuitive icons.
- **Center-Aligned Stage**: The PDF is always centered in the workspace, with scrollbars appearing only when needed.

## 6. AI Tool Integration
The project uses a clean, typed architecture (`types.ts`) and modular components, making it easy for AI agents to:
- Add new object types (e.g., images, signatures).
- Modify export logic.
- Enhance UI styling via Tailwind.
