"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Box, createTheme, Tab, Tabs, ThemeProvider, Typography } from "@mui/material";
import {
    LinkBubbleMenu,
    RichTextEditor,
    type RichTextEditorRef,
    TableBubbleMenu
} from "mui-tiptap";

// Custom extension setup for TipTap editor
import useExtensions from "./useExtensions";
import EditorMenuControls from "./EditorMenuControls";
import dynamic from "next/dynamic";
import { Loader } from "../../ui/Loader";
import { useTheme } from "@/app/context/ThemeContext";
const EditorTextReadOnly = dynamic(() => import("./EditorTextReadOnly"), { ssr: false, loading: () => <Loader loadingText="Loading..." /> })

//
// ---------- TabPanel Component ----------
// Displays tab content when the selected tab matches the index
// Memoized to avoid unnecessary re-renders.
//
interface TabPanelProps {
    children?: React.ReactNode;
    value: number;
    index: number;
}

const TabPanel = React.memo(({ children, value, index }: TabPanelProps) => {
    if (value !== index) return null; // Do not render if not active tab
    return (
        <Box role="tabpanel" id={`tab-panel-${index}`} aria-labelledby={`tab-${index}`} sx={{ p: 2 }}>
            <Typography component="div">{children}</Typography>
        </Box>
    );
});
TabPanel.displayName = "TabPanel";

//
// ---------- TextEditor Component ----------
// Main TipTap rich text editor with menus and toolbar
//
interface TextEditorProps {
    placeholder?: string;
    content: string;
    setContent: (text: string) => void;
}

const TextEditor = React.memo(({ placeholder, content, setContent }: TextEditorProps) => {
    const rteRef = useRef<RichTextEditorRef>(null); // Ref to access TipTap editor instance
    const extensions = useExtensions({ placeholder }); // Load extensions (bold, italic, links, etc.)

    // Memoized update handler to avoid creating new function on each render
    const handleUpdate = useCallback(() => {
        const html = rteRef.current?.editor?.getHTML();
        if (html !== undefined) {
            setContent(html); // Update external state with current editor content
        }
    }, [setContent]);

    // RichTextEditor only reads `content` on mount. When the value arrives later
    // (tale data loads after mount), put it into the editor instead of dropping it.
    // Skip while the user types so the cursor is never reset.
    useEffect(() => {
        const editor = rteRef.current?.editor;
        if (!editor || editor.isFocused) return;
        if (content === editor.getHTML()) return;
        editor.commands.setContent(content ?? "", { emitUpdate: false });
    }, [content]);

    return (
        <div className="editor-surface prose dark:prose-invert max-w-none">
            <RichTextEditor
                ref={rteRef}
                content={content}
                extensions={extensions}
                editorProps={{ attributes: { role: 'textbox', 'aria-label': 'Text', 'aria-multiline': 'true' } }}
                immediatelyRender={false} // Disable SSR rendering
                onUpdate={handleUpdate}
                renderControls={() => <EditorMenuControls />} // Editor toolbar

            >
                {() => (
                    <>
                        <LinkBubbleMenu />   {/* Floating menu for links */}
                        <TableBubbleMenu />  {/* Floating menu for tables */}
                    </>
                )}
            </RichTextEditor>
        </div>
    );
});
TextEditor.displayName = "TextEditor";

//
// ---------- CustomEditor Component ----------
// Wraps the rich text editor with optional preview tab
//
interface CustomEditorProps {
    placeholder?: string;
    showPreview?: boolean;      // If true, show tabbed view (Editor / Preview)
    content: string;
    setContent: (value: string) => void;
}

const CustomEditor = ({
    placeholder,
    showPreview = false,
    content,
    setContent
}: CustomEditorProps) => {
    const [tabIndex, setTabIndex] = useState(0); // Current active tab (0 = Editor, 1 = Preview)
    const { isDarkMode } = useTheme()
    const theme = useMemo(
        () =>
            createTheme({
                motion: { reducedMotion: "system" },
                palette: {
                    mode: isDarkMode ? "dark" : "light",
                    primary: {
                        main: isDarkMode ? "#d9a45f" : "#8a5c22",
                    },
                    secondary: {
                        main: isDarkMode ? "#d9a45f" : "#8a5c22",
                    },
                    background: {
                        default: isDarkMode ? "#0e0d0b" : "#f4f1e9",
                        paper: isDarkMode ? "#16140f" : "#fffdf8",
                    },
                    text: {
                        primary: isDarkMode ? "#f3eee3" : "#1b1813",
                        secondary: isDarkMode ? "#a49d8e" : "#696255",
                    },
                    divider: isDarkMode ? "#2c2820" : "#ded6c5",
                },
                typography: {
                    fontFamily: "var(--font-outfit), ui-sans-serif, system-ui, sans-serif",
                },
            }),
        [isDarkMode]
    );


    // Memoized tab change handler
    const handleTabChange = useCallback(
        (_: React.SyntheticEvent, newValue: number) => {
            setTabIndex(newValue);
        },
        []
    );

    // If preview is disabled, render only the editor
    if (!showPreview) {
        return (
            <div className="overflow-hidden rounded-xl border border-line bg-surface">
                <TextEditor placeholder={placeholder} content={content} setContent={setContent} />
            </div>
        );
    }

    // Tabbed view: Editor | Preview
    return (
        <ThemeProvider theme={theme}>
            <Box
                sx={{
                    width: "100%",
                    overflow: "hidden",
                    border: "1px solid var(--line)",
                    borderRadius: "12px",
                    backgroundColor: "var(--surface)",
                }}
            >
                <Tabs
                    value={tabIndex}
                    onChange={handleTabChange}
                    aria-label="Editor tabs"
                    sx={{
                        minHeight: 44,
                        borderBottom: "1px solid var(--line)",
                        "& .MuiTab-root": {
                            minHeight: 44,
                            fontSize: "0.75rem",
                            letterSpacing: "0.14em",
                            color: "var(--muted)",
                            textTransform: "uppercase",
                            fontWeight: 500,
                        },
                        "& .Mui-selected": {
                            color: "var(--brass) !important",
                        },
                        "& .MuiTabs-indicator": {
                            backgroundColor: "var(--brass)",
                        },
                    }}
                >
                    <Tab label="Editor" id="tab-0" aria-controls={tabIndex === 0 ? 'tab-panel-0' : undefined} />
                    <Tab label="Preview" id="tab-1" aria-controls={tabIndex === 1 ? 'tab-panel-1' : undefined} />
                </Tabs>

                <TabPanel value={tabIndex} index={0}>
                    <TextEditor placeholder={placeholder} content={content} setContent={setContent} />
                </TabPanel>

                <TabPanel value={tabIndex} index={1}>
                    <EditorTextReadOnly content={content} />
                    {/* <EditorTextReadOnly content={content} /> Read-only rendered HTML */}
                </TabPanel>
            </Box>
        </ThemeProvider>
    );
};

// Memoize the full CustomEditor to prevent re-renders unless props change
export default React.memo(CustomEditor);
