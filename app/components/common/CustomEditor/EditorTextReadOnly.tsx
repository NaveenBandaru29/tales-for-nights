import { ThemeProvider, type Theme } from '@mui/material'
import { RichTextReadOnly } from 'mui-tiptap'
import React from 'react'
import { useHydrated } from '@/app/hooks/useHydrated'
import { textParagraphs } from '@/app/utils/plainText'
import useExtensions from './useExtensions'

// The only icon in here is the link beside a heading. The library gives it no name.
const withLinkName = (theme: Theme): Theme => ({
    ...theme,
    components: {
        ...theme.components,
        MuiSvgIcon: { defaultProps: { titleAccess: 'Link to this section' } },
    },
})

const RichText = ({ content }: { content: string }) => {
    const extensions = useExtensions()
    return (
        <ThemeProvider theme={withLinkName}>
            <RichTextReadOnly
                immediatelyRender
                extensions={extensions}
                content={content}
                // Tiptap calls everything a text box. This is text to read, not a field.
                editorProps={{ attributes: { role: 'group' } }}
            />
        </ThemeProvider>
    )
}

// The editor cannot run on the server. Until it can start in the browser, the
// same words show as plain paragraphs, so a reader does not wait for scripts.
const EditorTextReadOnly = ({ content }: { content: string }) => {
    const hydrated = useHydrated()
    return (
        <div className="prose dark:prose-invert max-w-none">
            {hydrated ? <RichText content={content} /> : textParagraphs(content).map((text, index) => (
                <p key={index} data-blank={!text || undefined} className="whitespace-pre-line">{text || <br />}</p>
            ))}
        </div>
    )
}

export default EditorTextReadOnly
