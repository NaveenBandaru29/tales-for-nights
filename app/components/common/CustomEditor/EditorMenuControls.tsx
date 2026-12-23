"use client";

import { useMediaQuery, useTheme } from "@mui/material";
import {
    MenuButtonAddTable,
    MenuButtonBlockquote,
    MenuButtonBold,
    MenuButtonBulletedList,
    MenuButtonCode,
    MenuButtonCodeBlock,
    MenuButtonEditLink,
    MenuButtonHighlightColor,
    MenuButtonHorizontalRule,
    MenuButtonIndent,
    MenuButtonItalic,
    MenuButtonOrderedList,
    MenuButtonRedo,
    // MenuButtonRemoveFormatting,
    MenuButtonStrikethrough,
    MenuButtonSubscript,
    MenuButtonSuperscript,
    MenuButtonTaskList,
    MenuButtonTextColor,
    MenuButtonUnderline,
    MenuButtonUndo,
    MenuButtonUnindent,
    MenuControlsContainer,
    MenuDivider,
    MenuSelectFontFamily,
    MenuSelectFontSize,
    MenuSelectHeading,
    MenuSelectTextAlign,
    isTouchDevice,
} from "mui-tiptap";
import PhoneMenuControls from "./PhoneMenuControls";
import { selectName } from "./selectName";

export default function EditorMenuControls() {
    const theme = useTheme();
    const isPhone = useMediaQuery(theme.breakpoints.down("sm"), { noSsr: true });

    const fontFamily = (
        <MenuSelectFontFamily
            {...selectName("Font")}
            options={[
                { label: "Comic Sans", value: "Comic Sans MS, Comic Sans" },
                { label: "Cursive", value: "cursive" },
                { label: "Monospace", value: "monospace" },
                { label: "Serif", value: "serif" },
            ]}
        />
    );

    const colors = (
        <>
            <MenuButtonTextColor
                aria-label="Text color"
                defaultTextColor={theme.palette.text.primary}
                swatchColors={[
                    { value: "#000000", label: "Black" },
                    { value: "#ffffff", label: "White" },
                    { value: "#888888", label: "Grey" },
                    { value: "#ff0000", label: "Red" },
                    { value: "#ff9900", label: "Orange" },
                    { value: "#ffff00", label: "Yellow" },
                    { value: "#00d000", label: "Green" },
                    { value: "#0000ff", label: "Blue" },
                ]}
            />

            <MenuButtonHighlightColor
                aria-label="Highlight color"
                swatchColors={[
                    { value: "#595959", label: "Dark grey" },
                    { value: "#dddddd", label: "Light grey" },
                    { value: "#ffa6a6", label: "Light red" },
                    { value: "#ffd699", label: "Light orange" },
                    { value: "#ffff00", label: "Yellow" },
                    { value: "#99cc99", label: "Light green" },
                    { value: "#90c6ff", label: "Light blue" },
                    { value: "#8085e9", label: "Light purple" },
                ]}
            />
        </>
    );

    if (isPhone) return <PhoneMenuControls fontFamily={fontFamily} colors={colors} />;

    return (
        <MenuControlsContainer>
            {fontFamily}

            <MenuDivider />

            <MenuSelectHeading {...selectName("Text style")} />

            <MenuDivider />

            <MenuSelectFontSize {...selectName("Font size")} />

            <MenuDivider />

            <MenuButtonBold aria-label="Bold" />

            <MenuButtonItalic aria-label="Italic" />

            <MenuButtonUnderline aria-label="Underline" />

            <MenuButtonStrikethrough aria-label="Strikethrough" />

            <MenuButtonSubscript aria-label="Subscript" />

            <MenuButtonSuperscript aria-label="Superscript" />

            <MenuDivider />

            {colors}

            <MenuDivider />

            <MenuButtonEditLink aria-label="Link" />

            <MenuDivider />

            <MenuSelectTextAlign {...selectName("Text alignment")} />

            <MenuDivider />

            <MenuButtonBulletedList aria-label="Bulleted list" />

            <MenuButtonOrderedList aria-label="Numbered list" />

            <MenuButtonTaskList aria-label="Task checklist" />

            {isTouchDevice() && (
                <>
                    <MenuButtonIndent aria-label="Indent" />

                    <MenuButtonUnindent aria-label="Unindent" />
                </>
            )}

            <MenuDivider />

            <MenuButtonBlockquote aria-label="Blockquote" />

            <MenuDivider />

            <MenuButtonCode aria-label="Code" />

            <MenuButtonCodeBlock aria-label="Code block" />

            <MenuDivider />
            <MenuButtonHorizontalRule aria-label="Insert horizontal line" />

            <MenuButtonAddTable aria-label="Insert table" />

            <MenuDivider />

            {/* <MenuButtonRemoveFormatting /> */}

            <MenuDivider />

            <MenuButtonUndo aria-label="Undo" />
            <MenuButtonRedo aria-label="Redo" />
        </MenuControlsContainer>
    );
}
