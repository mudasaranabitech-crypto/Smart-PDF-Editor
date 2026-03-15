# Prompt to Develop SmartPDF from Scratch

Copy and paste the following prompt into an AI coding assistant (like AI Studio Build) to recreate this application.

---

## System Prompt / Initial Instruction

Build a high-performance, mobile-first PDF Editor application called **SmartPDF** using React, TypeScript, and Tailwind CSS. The app should allow users to upload, view, edit (add text, whiteout, shapes), and export PDFs.

### Core Features & Functionality

#### 1. Home Screen
- **Quick Actions**: "Open PDF" (file upload), "Scan" (camera integration placeholder), "Recent Files" list.
- **Clean UI**: Modern, professional aesthetic using a slate/zinc color palette.

#### 2. PDF Viewer/Canvas
- **Rendering**: Use `react-pdf` to render PDF pages.
- **Zooming**: Implement zoom controls (50% to 300%) with a "Fit to Screen" option.
- **Panning**: Smooth panning/dragging to navigate the document when zoomed in.
- **Responsive Layout**: The PDF should be centered but scrollable in all directions if it exceeds the viewport.

#### 3. Editing Tools
- **Text Tool**: Add editable text boxes. Support custom font sizes, colors (black, white, red, blue, etc.), and font families (Sans, Serif, Mono).
- **Whiteout Tool**: A "correction" tool that places white rectangles over existing content to "erase" it.
- **Shapes**: Ability to add basic shapes (rectangles, circles) for highlighting or masking.
- **Pen/Draw**: Basic freehand drawing capability.
- **Selection & Transform**:
    - Click to select objects.
    - Drag to move.
    - Handle points for resizing and a rotation handle.
    - Objects must use **percentage-based positioning** relative to the PDF page to maintain alignment during zoom.

#### 4. Contextual UI
- **Floating Toolbar**: When a text object is selected, show a floating bar near the bottom with options for:
    - Font Family (Dropdown)
    - Font Size (Dropdown)
    - Color Picker
    - Text Alignment (Left, Center, Right)
    - Bold/Italic toggles
    - Delete button

#### 5. History & Export
- **Undo/Redo**: Track changes to objects for easy correction.
- **PDF Export**: Use `pdf-lib` to merge the added objects back into the original PDF.
    - Correctly map coordinates from the web view (top-left origin) to PDF coordinates (usually bottom-left origin).
    - Support embedding standard fonts (Helvetica, Times Roman, Courier).

### Technical Requirements
- **Styling**: Tailwind CSS with a focus on refined typography (Inter font) and subtle shadows.
- **Animations**: Use `motion/react` for smooth transitions between screens and tool selection.
- **Performance**: Optimize rendering for large PDFs; ensure the UI remains responsive during object manipulation.
- **Code Quality**: Modular component structure (`PDFCanvas`, `Toolbar`, `TransformBox`, etc.).

### Design Aesthetic
- **Background**: Dark slate (`bg-slate-900`) for the editor workspace to make the document pop.
- **Accents**: Indigo or Blue for primary actions.
- **Approach**: Professional, "Pro-App" feel similar to high-end design or productivity tools.
