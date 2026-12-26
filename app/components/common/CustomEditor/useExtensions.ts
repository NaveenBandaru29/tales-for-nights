import { isValidCSSStyleValue, type EditorOptions } from "@tiptap/core";
import type { Node as ProseMirrorNode } from "@tiptap/pm/model";
import type { EditorView } from "@tiptap/pm/view";
import { Blockquote } from "@tiptap/extension-blockquote";
import { Bold } from "@tiptap/extension-bold";
import { BulletList } from "@tiptap/extension-bullet-list";
import { Code } from "@tiptap/extension-code";
import { CodeBlock } from "@tiptap/extension-code-block";
import { Color } from "@tiptap/extension-color";
import { Document } from "@tiptap/extension-document";
import { Dropcursor } from "@tiptap/extension-dropcursor";
import { FontFamily } from "@tiptap/extension-font-family";
import { Gapcursor } from "@tiptap/extension-gapcursor";
import { HardBreak } from "@tiptap/extension-hard-break";
import { Highlight } from "@tiptap/extension-highlight";
import { History } from "@tiptap/extension-history";
import { HorizontalRule } from "@tiptap/extension-horizontal-rule";
import { Italic } from "@tiptap/extension-italic";
import { Link } from "@tiptap/extension-link";
import { ListItem } from "@tiptap/extension-list-item";
import { OrderedList } from "@tiptap/extension-ordered-list";
import { Paragraph } from "@tiptap/extension-paragraph";
import { Placeholder } from "@tiptap/extension-placeholder";
import { Strike } from "@tiptap/extension-strike";
import { Subscript } from "@tiptap/extension-subscript";
import { Superscript } from "@tiptap/extension-superscript";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import { TableRow } from "@tiptap/extension-table-row";
import { TaskItem } from "@tiptap/extension-task-item";
import { TaskList } from "@tiptap/extension-task-list";
import { Text } from "@tiptap/extension-text";
import { TextAlign } from "@tiptap/extension-text-align";
import { TextStyle } from "@tiptap/extension-text-style";
import { Underline } from "@tiptap/extension-underline";
import { useMemo } from "react";
import {
    FontSize,
    HeadingWithAnchor,
    LinkBubbleMenuHandler,
    TableImproved,
} from "mui-tiptap";
import { readableColor } from "@/app/utils/readableColor";

export type UseExtensionsOptions = {
    placeholder?: string;
    /** Text to read, not to write. Colors then follow the theme of the reader. */
    isReading?: boolean;
};

// A wide table scrolls sideways on a phone. While reading, the keyboard must be
// able to reach it. While writing, the cursor already does.
const TableView = TableImproved.options.View!;
// The narrowest a column gets on screen. The saved text keeps the library's own 25px.
export const columnMinWidth = 100;

class ReachableTableView extends TableView {
    constructor(node: ProseMirrorNode, cellMinWidth: number, view: EditorView, attributes?: Record<string, unknown>) {
        super(node, Math.max(cellMinWidth, columnMinWidth), view, attributes);
        if (view.editable) return;
        const wrapper = this.dom as HTMLElement;
        wrapper.tabIndex = 0;
        wrapper.setAttribute("role", "region");
        wrapper.setAttribute("aria-label", "Table");
    }
}

const CustomLinkExtension = Link.extend({
    inclusive: false,
});


const CustomSubscript = Subscript.extend({
    excludes: "superscript",
});

const CustomSuperscript = Superscript.extend({
    excludes: "subscript",
});

// Only for reading. While writing, the text that is saved comes from this same markup.
const ReadableColor = Color.extend({
    addGlobalAttributes() {
        return (this.parent?.() ?? []).map((group) => ({
            ...group,
            attributes: {
                color: {
                    ...group.attributes.color,
                    renderHTML: ({ color }) => (isValidCSSStyleValue(color) ? { style: `color: ${readableColor(color)}` } : {}),
                },
            },
        }));
    },
});

export default function useExtensions({
    placeholder,
    isReading = false,
}: UseExtensionsOptions = {}): EditorOptions["extensions"] {
    return useMemo(() => {
        return [
            TableImproved.configure({
                resizable: true,
                View: ReachableTableView,
            }),
            TableRow,
            TableHeader,
            TableCell,
            BulletList,
            CodeBlock,
            Document,
            HardBreak,
            ListItem,
            OrderedList,
            Paragraph,
            CustomSubscript,
            CustomSuperscript,
            Text,
            Bold,
            Blockquote,
            Code,
            Italic,
            Underline,
            Strike,
            CustomLinkExtension.configure({
                autolink: true,
                linkOnPaste: true,
                openOnClick: false,
                HTMLAttributes: {
                    class: 'text-blue-600 hover:underline',
                },
            }),
            LinkBubbleMenuHandler,
            Gapcursor,
            HeadingWithAnchor,
            TextAlign.configure({
                types: ["heading", "paragraph"],
                defaultAlignment:"left"
            }),
            TextStyle,
            isReading ? ReadableColor : Color,
            FontFamily,
            FontSize,
            Highlight.configure({ multicolor: true }),
            HorizontalRule,
            Dropcursor,
            TaskList,
            TaskItem.configure({
                nested: true,
            }),
            Placeholder.configure({
                placeholder,
            }),
            History,
        ];
    }, [placeholder, isReading]);
}
