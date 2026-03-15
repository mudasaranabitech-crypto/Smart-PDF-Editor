# Instructions for VS Code AI (Copilot / Cursor)

If you have downloaded this source code and are using an AI assistant in VS Code (like GitHub Copilot, Cursor, or Claude Dev), use the following instructions to start the mobile conversion process.

---

## How to use these instructions
1. Open this project folder in VS Code.
2. Open your AI Chat panel (e.g., `Ctrl+Shift+I` for Copilot or `Cmd+L` for Cursor).
3. Copy and paste the **"Master Prompt"** below into the chat.

---

## Master Prompt for Mobile Conversion

"I have a React web application for PDF editing (SmartPDF). I want to convert this project into a **React Native** mobile application. 

Please perform the following steps to help me with the transition:

1. **Analyze the Core Logic**: Read `@ARCHITECTURE.md` to understand how the PDF rendering, object manipulation (percentage-based coordinates), and export engine work.
2. **Review the Roadmap**: Read `@REACT_NATIVE_CONVERSION.md` for the specific technical plan and library recommendations.
3. **Component Mapping**:
    - Look at `@src/components/Editor/PDFCanvas.tsx`. This is the main logic hub. Help me rewrite the state management and coordinate mapping logic for a React Native environment.
    - Look at `@src/components/Editor/TransformBox.tsx`. Help me convert this web-based dragging/resizing logic into a React Native version using `react-native-gesture-handler` and `react-native-reanimated`.
4. **Library Integration**:
    - Help me set up the `pdf-lib` export logic in a React Native context using `expo-file-system` and `expo-sharing`.
    - Provide the code for a `NativePDFEditor` component that uses `react-native-pdf` as the base viewer.
5. **Styling**:
    - Convert the Tailwind CSS classes in the web components to `StyleSheet` objects or `nativewind` styles suitable for mobile.

Start by summarizing the key pieces of logic from `PDFCanvas.tsx` that must be preserved to ensure the PDF export remains accurate."

---

## Why this works
- **Contextual Awareness**: By referencing `@ARCHITECTURE.md`, you tell the AI exactly where the "brain" of the app is.
- **Specific Libraries**: It directs the AI to use the best-in-class mobile libraries (`react-native-pdf`, `pdf-lib`) instead of hallucinating web-only solutions.
- **Coordinate Integrity**: It emphasizes the **percentage-based system**, which is the most critical part of making the app work on different phone screen sizes.
