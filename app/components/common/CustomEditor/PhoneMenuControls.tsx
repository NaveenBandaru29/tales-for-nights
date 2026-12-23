"use client";

import { useEffect, useRef, useState } from "react";
import { Popover } from "@mui/material";
import { MoreHorizontal } from "lucide-react";
import {
    MenuButton,
    MenuButtonAddTable,
    MenuButtonBlockquote,
    MenuButtonBold,
    MenuButtonBulletedList,
    MenuButtonCode,
    MenuButtonCodeBlock,
    MenuButtonEditLink,
    MenuButtonHorizontalRule,
    MenuButtonIndent,
    MenuButtonItalic,
    MenuButtonOrderedList,
    MenuButtonRedo,
    MenuButtonStrikethrough,
    MenuButtonSubscript,
    MenuButtonSuperscript,
    MenuButtonTaskList,
    MenuButtonUnderline,
    MenuButtonUndo,
    MenuButtonUnindent,
    MenuSelectFontSize,
    MenuSelectHeading,
    MenuSelectTextAlign,
    useRichTextEditorContext,
} from "mui-tiptap";
import { MenuTransition } from "../../ui/ScaleTransition";
import { selectName } from "./selectName";

// Large enough for a finger. Six buttons fit one line on a 320px wide phone.
const fingerSize = "[&_.MuiToggleButton-root]:size-10! [&_.MuiSelect-select]:py-2.5!";

interface PhoneMenuControlsProps {
    fontFamily: React.ReactNode;
    colors: React.ReactNode;
}

/** One row with the common options. The rest open in a pop-up under "More options". */
export default function PhoneMenuControls({ fontFamily, colors }: PhoneMenuControlsProps) {
    const moreRef = useRef<HTMLButtonElement>(null!);
    const editor = useRichTextEditorContext();
    const [isOpen, setIsOpen] = useState(false);

    // Every option hands the cursor back to the text once it is applied, so that
    // is the moment to close. Opening a list or the color picker does not.
    useEffect(() => {
        if (!editor || !isOpen) return;
        const close = () => setIsOpen(false);
        editor.on("focus", close);
        return () => {
            editor.off("focus", close);
        };
    }, [editor, isOpen]);

    const dismiss = () => {
        setIsOpen(false);
        moreRef.current?.focus();
    };

    return (
        <>
            <div className={`flex items-center justify-between ${fingerSize}`}>
                <MenuButtonBold aria-label="Bold" />
                <MenuButtonItalic aria-label="Italic" />
                <MenuButtonUnderline aria-label="Underline" />
                <MenuButtonEditLink aria-label="Link" />
                <MenuButtonUndo aria-label="Undo" />
                <MenuButton
                    buttonRef={moreRef}
                    value="more"
                    tooltipLabel="More options"
                    aria-label="More options"
                    aria-haspopup="dialog"
                    aria-expanded={isOpen}
                    selected={isOpen}
                    onClick={() => setIsOpen(true)}
                >
                    <MoreHorizontal size={20} aria-hidden="true" />
                </MenuButton>
            </div>

            <Popover
                open={isOpen}
                onClose={dismiss}
                slots={{ transition: MenuTransition }}
                anchorEl={() => moreRef.current}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                transformOrigin={{ vertical: "top", horizontal: "right" }}
                // The cursor goes to the text after a pick, so do not hold or take back the focus.
                disableEnforceFocus
                disableRestoreFocus
                slotProps={{
                    paper: {
                        role: "dialog",
                        "aria-label": "More text options",
                        className: "mt-1 w-[296px] rounded-xl! border border-line bg-surface! bg-none! p-3",
                    },
                }}
            >
                <div className="flex flex-col gap-3">
                    <OptionGroup name="Style">
                        <div className="grid grid-cols-[auto_auto] justify-items-start gap-x-6 gap-y-2">
                            <MenuSelectHeading {...selectName("Text style")} />
                            <MenuSelectTextAlign {...selectName("Text alignment")} />
                            {fontFamily}
                            <MenuSelectFontSize {...selectName("Font size")} />
                        </div>
                    </OptionGroup>
                    <OptionGroup name="Color">{colors}</OptionGroup>
                    <OptionGroup name="Text">
                        <MenuButtonStrikethrough aria-label="Strikethrough" />
                        <MenuButtonSubscript aria-label="Subscript" />
                        <MenuButtonSuperscript aria-label="Superscript" />
                        <MenuButtonCode aria-label="Code" />
                        <MenuButtonRedo aria-label="Redo" />
                    </OptionGroup>
                    <OptionGroup name="Lists">
                        <MenuButtonBulletedList aria-label="Bulleted list" />
                        <MenuButtonOrderedList aria-label="Numbered list" />
                        <MenuButtonTaskList aria-label="Task checklist" />
                        <MenuButtonIndent aria-label="Indent" />
                        <MenuButtonUnindent aria-label="Unindent" />
                    </OptionGroup>
                    <OptionGroup name="Insert">
                        <MenuButtonBlockquote aria-label="Blockquote" />
                        <MenuButtonCodeBlock aria-label="Code block" />
                        <MenuButtonHorizontalRule aria-label="Insert horizontal line" />
                        <MenuButtonAddTable aria-label="Insert table" />
                    </OptionGroup>
                </div>
            </Popover>
        </>
    );
}

interface OptionGroupProps {
    name: string;
    children: React.ReactNode;
}

function OptionGroup({ name, children }: OptionGroupProps) {
    return (
        <div role="group" aria-label={name}>
            <p className="mb-1 text-xs text-muted">{name}</p>
            <div className={`flex flex-wrap items-center gap-x-2 gap-y-2 ${fingerSize}`}>
                {children}
            </div>
        </div>
    );
}
