# Converting SmartPDF to React Native

This guide outlines the steps and considerations for porting the SmartPDF web application to a native mobile experience using React Native.

## 1. Core Architecture Changes
While the business logic (PDF manipulation, state management) can be shared, the UI layer and PDF rendering engine must change.

### From Web to Native
- **Styling**: Replace Tailwind CSS classes with `StyleSheet` or `nativewind`.
- **Layout**: Replace `div`, `span`, `button` with `View`, `Text`, `TouchableOpacity`.
- **Icons**: Use `react-native-vector-icons` or `lucide-react-native`.
- **Animations**: Replace `motion/react` with `react-native-reanimated`.

## 2. PDF Rendering (The Biggest Change)
`react-pdf` is a web-only library. For React Native, you have two primary options:

### Option A: react-native-pdf
- **Pros**: High performance, supports zooming and scrolling natively.
- **Cons**: Requires native linking (though Expo makes this easier).
- **Implementation**: Use this for the main viewing experience.

### Option B: react-native-view-shot + Canvas
- If you need custom overlay editing, you might render the PDF page as an image and use a `Canvas` (via `react-native-skia`) for the editing layer.

## 3. PDF Manipulation (pdf-lib)
`pdf-lib` works in React Native! You can keep the same export logic.
- **File System**: Use `expo-file-system` or `react-native-fs` to read/write PDF bytes.
- **Sharing**: Use `expo-sharing` to allow users to save or send the exported PDF.

## 4. Component Mapping
| Web Component | React Native Equivalent |
|---------------|-------------------------|
| `PDFCanvas`   | `View` + `react-native-pdf` |
| `TransformBox`| `PanGestureHandler` (Reanimated) |
| `Toolbar`     | `View` (fixed bottom) |
| `FloatingToolbar` | `Animated.View` (absolute) |

## 5. Key Implementation Steps
1. **Setup Project**: Initialize with Expo (`npx create-expo-app`).
2. **Install Dependencies**:
   ```bash
   npm install react-native-pdf pdf-lib expo-file-system expo-sharing react-native-reanimated
   ```
3. **Port Logic**: Move `EditorObject` types and `exportPDF` logic to a shared hooks/utils folder.
4. **Build Editing Layer**: Use `react-native-gesture-handler` to implement the dragging, resizing, and rotating logic for objects.
5. **Handle Zoom**: Sync the zoom level of the native PDF viewer with your editing layer's coordinate system.

## 6. Challenges to Watch For
- **Coordinate Systems**: React Native uses density-independent pixels (dp). Ensure your percentage-to-point mapping in `pdf-lib` accounts for the PDF's actual point size vs the screen's dp.
- **Memory**: Large PDFs can consume significant memory. Use the native viewer's lazy loading features.
