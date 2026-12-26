import type { CSSProperties, ReactNode } from 'react'
import { styled, type CSSObject } from '@mui/material/styles'
import { getEditorStyles } from 'mui-tiptap'
import { appTheme } from '@/app/context/MuiThemeBridge'
import { replaceUpTo } from '@/app/utils/plainText'
import { readableColor } from '@/app/utils/readableColor'
import { columnMinWidth } from './useExtensions'

/**
 * The text of a piece before the editor starts. The editor cannot run on the
 * server, so this draws the same tags with the same styles, and nothing moves
 * when the editor takes over.
 *
 * It never puts HTML on the page. It builds elements from the short lists below
 * and keeps only the words of everything else, so a script or a link address in
 * the saved text does nothing here.
 */

interface Tag {
    name: string
    attributes: string
    children: (Tag | string)[]
}

const INLINE = ['a', 'strong', 'b', 'em', 'i', 'u', 's', 'code', 'sub', 'sup', 'mark', 'span']
const HEADINGS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6']
const BLOCKS = ['p', ...HEADINGS, 'pre', 'blockquote', 'ul', 'ol', 'li', 'table', 'tr', 'td', 'th']
const KNOWN = new Set([...INLINE, ...BLOCKS])
// Text nested deeper than any writer goes stays at this level.
const MAX_DEPTH = 50
// The same for the columns of a table. A cell can claim many of them with a few letters.
const MAX_COLUMNS = 200

const attribute = (tag: Tag, name: string) =>
    new RegExp(`(?:^|\\s)${name}="([^"]*)"`, 'i').exec(tag.attributes)?.[1]

const decode = (text: string) =>
    text
        .replace(/&nbsp;/g, '\u00a0')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&amp;/g, '&')

const readTags = (html: string) => {
    const root: Tag = { name: 'root', attributes: '', children: [] }
    const open = [root]
    const text = replaceUpTo(html, '-->', /<!--[\s\S]*?-->/g, '')
    // No tag starts after the last ">". Looking for one there takes very long in a text full of "<".
    const end = text.lastIndexOf('>') + 1
    for (const [part, slash, tagName, attributes] of text.slice(0, end).matchAll(/<(\/?)([a-z][a-z0-9]*)([^>]*)>|[^<]+|</gi)) {
        const parent = open[open.length - 1]
        const name = tagName?.toLowerCase()
        if (!name) {
            parent.children.push(decode(part))
        } else if (name === 'br' || name === 'hr') {
            parent.children.push({ name, attributes: '', children: [] })
        } else if (slash) {
            const place = open.findLastIndex((tag) => tag.name === name)
            if (place > 0) open.length = place
        } else if (KNOWN.has(name) && open.length < MAX_DEPTH) {
            const tag: Tag = { name, attributes, children: [] }
            parent.children.push(tag)
            open.push(tag)
        }
    }
    if (end < text.length) open[open.length - 1].children.push(decode(text.slice(end)))
    return root
}

const STYLES: Record<string, keyof CSSProperties> = {
    'text-align': 'textAlign',
    color: 'color',
    'background-color': 'backgroundColor',
    'font-family': 'fontFamily',
    'font-size': 'fontSize',
}

const styleOf = (tag: Tag) => {
    const style: Record<string, string> = {}
    for (const rule of decode(attribute(tag, 'style') ?? '').split(';')) {
        const [name, value] = rule.split(':')
        const key = STYLES[name.trim().toLowerCase()]
        if (key && value) style[key] = key === 'color' ? readableColor(value.trim()) : value.trim()
    }
    return style as CSSProperties
}

const isTag = (child: Tag | string): child is Tag => typeof child !== 'string'
const isInline = (child: Tag | string) => !isTag(child) || child.name === 'br' || INLINE.includes(child.name)

/** The tags of these names, wherever they are inside. */
const findTags = (tag: Tag, names: string[]): Tag[] =>
    tag.children.filter(isTag).flatMap((child) => (names.includes(child.name) ? [child] : findTags(child, names)))

const drawInline = (children: Tag['children'], keepSpaces = false): ReactNode[] =>
    children.map((child, index) => {
        if (!isTag(child)) return keepSpaces ? child : child.replace(/[ \t\r\n]+/g, ' ')
        if (child.name === 'br') return <br key={index} />
        const inside = drawInline(child.children, keepSpaces)
        const Name = (INLINE.includes(child.name) ? child.name : 'span') as 'span'
        return <Name key={index} style={styleOf(child)}>{inside}</Name>
    })

const isBlank = (tag: Tag): boolean =>
    tag.children.every((child) => (isTag(child) ? child.name !== 'br' && isBlank(child) : !child.replace(/[ \t\r\n]+/g, '')))

/** A line of words. The editor gives a line that is empty or ends in a break one more break, to keep its height. */
const drawLine = (tag: Tag) => {
    if (isBlank(tag)) return <br />
    const last = tag.children[tag.children.length - 1]
    return <>{drawInline(tag.children)}{isTag(last) && last.name === 'br' && <br />}</>
}

const drawTable = (table: Tag, key: number) => {
    const rows = findTags(table, ['tr']).map((row) => findTags(row, ['td', 'th']))
    const span = (cell: Tag, name: string) => Math.min(Number(attribute(cell, name)) || 1, 100)
    // The same sums as the table of the editor (ReachableTableView).
    const widths = (rows[0] ?? []).flatMap((cell) => {
        const saved = attribute(cell, 'colwidth')?.split(',') ?? []
        return Array.from({ length: span(cell, 'colspan') }, (_, column) => Number(saved[column]) || 0)
    }).slice(0, MAX_COLUMNS)
    const total = widths.reduce((sum, width) => sum + (width || columnMinWidth), 0)
    return (
        <div key={key} className="tableWrapper">
            <table style={widths.every(Boolean) ? { width: total } : { minWidth: total }}>
                <colgroup>
                    {widths.map((width, column) => (
                        <col key={column} style={width ? { width: Math.max(width, columnMinWidth) } : { minWidth: columnMinWidth }} />
                    ))}
                </colgroup>
                <tbody>
                    {rows.map((cells, row) => (
                        <tr key={row}>
                            {cells.map((cell, column) => {
                                const Cell = cell.name as 'td' | 'th'
                                return (
                                    <Cell key={column} colSpan={span(cell, 'colspan')} rowSpan={span(cell, 'rowspan')}>
                                        {drawBlocks(cell)}
                                    </Cell>
                                )
                            })}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

const drawList = (list: Tag, key: number) => {
    const Name = list.name as 'ul' | 'ol'
    const isTasks = attribute(list, 'data-type') === 'taskList'
    return (
        <Name key={key} data-type={isTasks ? 'taskList' : undefined} start={Number(attribute(list, 'start')) || undefined}>
            {findTags(list, ['li']).map((item, index) => (
                <li key={index}>
                    {isTasks ? (
                        <>
                            <label><input type="checkbox" disabled defaultChecked={attribute(item, 'data-checked') === 'true'} /><span /></label>
                            <div>{drawBlocks(item)}</div>
                        </>
                    ) : drawBlocks(item)}
                </li>
            ))}
        </Name>
    )
}

const drawBlock = (tag: Tag, key: number): ReactNode => {
    if (tag.name === 'hr') return <hr key={key} />
    if (tag.name === 'table') return drawTable(tag, key)
    if (tag.name === 'ul' || tag.name === 'ol') return drawList(tag, key)
    if (tag.name === 'blockquote') return <blockquote key={key}>{drawBlocks(tag)}</blockquote>
    if (tag.name === 'pre') {
        const code = findTags(tag, ['code'])[0] ?? tag
        const last = code.children[code.children.length - 1]
        // A last line that is empty needs one more break to show, as in the editor.
        return <pre key={key}><code>{drawInline(code.children, true)}{typeof last === 'string' && last.endsWith('\n') && '\n'}</code></pre>
    }
    if (HEADINGS.includes(tag.name)) {
        const Heading = tag.name as 'h1'
        // The boxes that HeadingWithAnchor puts around the words.
        return <div key={key}><Heading style={styleOf(tag)}><span className="inline-block">{drawLine(tag)}</span></Heading></div>
    }
    return <p key={key} data-blank={isBlank(tag) || undefined} style={styleOf(tag)}>{drawLine(tag)}</p>
}

/** Words that are in no paragraph get one, as the editor does. */
const drawBlocks = (parent: Tag): ReactNode[] => {
    const blocks: Tag[] = []
    let loose: Tag | null = null
    for (const child of parent.children) {
        if (isTag(child) && !isInline(child)) {
            loose = null
            blocks.push(child)
        } else if (loose || !isBlank({ name: '', attributes: '', children: [child] })) {
            if (!loose) blocks.push((loose = { name: 'p', attributes: '', children: [] }))
            loose.children.push(child)
        }
    }
    return blocks.map(drawBlock)
}

type Styles = { [name: string]: unknown }

/** What `dark` says differently from `light`: only colours. */
const differences = (light: Styles, dark: Styles): Styles =>
    Object.fromEntries(
        Object.entries(dark).flatMap(([name, value]) => {
            if (value && typeof value === 'object') {
                const inside = differences((light[name] ?? {}) as Styles, value as Styles)
                return Object.keys(inside).length > 0 ? [[name, inside]] : []
            }
            return value === light[name] ? [] : [[name, value]]
        })
    )

// The server does not know the theme of the reader, so the styles hold both and the
// `dark` class on <html> picks. With the theme of MUI the class name here would differ
// between the server and a dark page. `:where` adds no weight, so nothing else changes.
// The `*` in front keeps the style library from reading it as a part of the div.
const lightStyles = getEditorStyles(appTheme(false)) as Styles
const darkStyles = getEditorStyles(appTheme(true)) as Styles
const EditorStyles = styled('div')({
    ...lightStyles,
    '*:where(.dark) &': differences(lightStyles, darkStyles),
} as CSSObject)

export default function FirstText({ content }: { content: string }) {
    return <EditorStyles className="first-text">{drawBlocks(readTags(content))}</EditorStyles>
}
