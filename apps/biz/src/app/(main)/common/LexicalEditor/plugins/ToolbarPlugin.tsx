import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { mergeRegister } from '@lexical/utils';
import {
    $getSelection,
    $isRangeSelection,
    CAN_REDO_COMMAND,
    CAN_UNDO_COMMAND,
    COMMAND_PRIORITY_LOW,
    FORMAT_ELEMENT_COMMAND,
    FORMAT_TEXT_COMMAND,
    REDO_COMMAND,
    SELECTION_CHANGE_COMMAND,
    UNDO_COMMAND,
    $createParagraphNode,
    $isElementNode,
} from 'lexical';
import { ListNode } from '@lexical/list';
import { $isLinkNode } from '@lexical/link';
import { $getNearestNodeOfType } from '@lexical/utils';
import { $isQuoteNode } from '@lexical/rich-text';
import { $setBlocksType } from '@lexical/selection';
import { $createQuoteNode } from '@lexical/rich-text';
import {
    INSERT_ORDERED_LIST_COMMAND,
    INSERT_UNORDERED_LIST_COMMAND,
    REMOVE_LIST_COMMAND,
} from '@lexical/list';
import { $isHeadingNode, $createHeadingNode } from '@lexical/rich-text';
import { Bold, Italic, Redo2, Strikethrough, TextAlignCenter, TextAlignEnd, TextAlignJustify, TextAlignStart, Underline, Undo2, Link, List, ListOrdered } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { SHOW_FLOATING_LINK_EDITOR } from './FloatingLinkPlugin';
import { INSERT_ATTRIBUTE_COMMAND } from '../attributeCommands';
import { $createAttributeNode } from '../AttributeNode';
import { Button } from '@spmfrontend/ui-components';

function Divider() {
    return <div className="divider" />;
}

const CONTACT_ATTRIBUTES = [
    { label: 'Contact Addressee', value: '{{contact_addressee}}' },
    { label: 'Contact Email', value: '{{contact_email}}' },
    { label: 'Contact salutation' , value: '{{contact_salutation}}' },
];

const CLIENT_ATTRIBUTES = [
    { label: 'Client Address', value: '{{client_address}}' },
    { label: 'Client business structure', value: '{{client_business_structure}}' },
    { label: 'Client company number', value: '{{client_company_number}}' },
    { label: 'Client phone number', value: '{{client_phone_number}}' },
    { label: 'Client XPM group', value: '{{client_xpm_group}}' },
];

const FIRM_ATTRIBUTES = [
    { label: 'Firm Name', value: '{{firm_name}}' },
    { label: 'Firm Email', value: '{{firm_email}}' },
    { label: 'Firm Phone', value: '{{firm_phone}}' }
]


export default function ToolbarPlugin({
    showAttrButton = true,
}: {
    showAttrButton?: boolean;
}) {
    const [editor] = useLexicalComposerContext();
    const toolbarRef = useRef(null);
    const [canUndo, setCanUndo] = useState(false);
    const [canRedo, setCanRedo] = useState(false);
    const [isBold, setIsBold] = useState(false);
    const [isItalic, setIsItalic] = useState(false);
    const [isUnderline, setIsUnderline] = useState(false);
    const [isStrikethrough, setIsStrikethrough] = useState(false);
    const [isLink, setIsLink] = useState(false);
    const [isQuote, setIsQuote] = useState(false);
    const [isBulletList, setIsBulletList] = useState(false);
    const [isNumberedList, setIsNumberedList] = useState(false);
    const [open, setOpen] = useState(false);
    const [fontOpen, setFontOpen] = useState(false);
    const [blockType, setBlockTypeState] = useState<'normal' | 'h1' | 'h2' | 'h3'>('normal');

    function getBlockType(): 'normal' | 'h1' | 'h2' | 'h3' {
        const selection = $getSelection();
        if (!$isRangeSelection(selection)) return 'normal';

        const node = selection.anchor.getNode();
        const element = node.getTopLevelElementOrThrow();

        if ($isHeadingNode(element)) {
            const tag = element.getTag();

            if (tag === 'h1' || tag === 'h2' || tag === 'h3') {
                return tag;
            }
        }

        return 'normal';
    }

    function setBlockType(type: 'normal' | 'h1' | 'h2' | 'h3') {
        const selection = $getSelection();
        if (!$isRangeSelection(selection)) return;

        if (type === 'normal') {
            $setBlocksType(selection, () => $createParagraphNode());
        } else {
            $setBlocksType(selection, () => $createHeadingNode(type));
        }
    }


    const $updateToolbar = useCallback(() => {
        const selection = $getSelection();
        if ($isRangeSelection(selection)) {
            // Text formats
            setIsBold(selection.hasFormat('bold'));
            setIsItalic(selection.hasFormat('italic'));
            setIsUnderline(selection.hasFormat('underline'));
            setIsStrikethrough(selection.hasFormat('strikethrough'));
            setBlockTypeState(getBlockType());

            // Link
            const node = selection.getNodes()[0];
            const parent = node.getParent();
            setIsLink($isLinkNode(parent) || $isLinkNode(node));

            // Block types (quote & list)
            const anchorNode = selection.anchor.getNode();
            let element = anchorNode.getTopLevelElementOrThrow();
            if ($isElementNode(anchorNode)) {
                element = anchorNode;
            }

            setIsQuote($isQuoteNode(element));

            const listNode = $getNearestNodeOfType(anchorNode, ListNode);
            if (listNode) {
                const type = listNode.getListType();
                setIsBulletList(type === 'bullet');
                setIsNumberedList(type === 'number');
            } else {
                setIsBulletList(false);
                setIsNumberedList(false);
            }
        }
    }, []);

    useEffect(() => {
        return mergeRegister(
            editor.registerUpdateListener(({ editorState }) => {
                editorState.read(() => {
                    $updateToolbar();
                });
            }),
            editor.registerCommand(
                SELECTION_CHANGE_COMMAND,
                () => {
                    $updateToolbar();
                    return false;
                },
                COMMAND_PRIORITY_LOW,
            ),
            editor.registerCommand(
                CAN_UNDO_COMMAND,
                (payload) => {
                    setCanUndo(payload);
                    return false;
                },
                COMMAND_PRIORITY_LOW,
            ),
            editor.registerCommand(
                CAN_REDO_COMMAND,
                (payload) => {
                    setCanRedo(payload);
                    return false;
                },
                COMMAND_PRIORITY_LOW,
            ),
        );
    }, [editor, $updateToolbar]);

    useEffect(() => {
        return editor.registerCommand(
            INSERT_ATTRIBUTE_COMMAND,
            ({ label, value }) => {
                editor.update(() => {
                    const selection = $getSelection();

                    if (!$isRangeSelection(selection)) return;

                    const attributeNode = $createAttributeNode(label, value);

                    selection.insertNodes([attributeNode]);
                    selection.insertText(' ');
                });

                return true;
            },
            COMMAND_PRIORITY_LOW,
        );
    }, [editor]);

    // Better quote toggle using common pattern
    const formatQuote = useCallback(() => {
        editor.update(() => {
            const selection = $getSelection();
            if ($isRangeSelection(selection)) {
                if (isQuote) {
                    $setBlocksType(selection, () => $createParagraphNode());
                } else {
                    $setBlocksType(selection, () => $createQuoteNode());
                }
            }
        });
    }, [editor, isQuote]);

    // List toggles
    const formatBulletList = useCallback(() => {
        if (isBulletList) {
            editor.dispatchCommand(REMOVE_LIST_COMMAND, undefined);
        } else {
            editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined);
        }
    }, [editor, isBulletList]);

    const formatNumberedList = useCallback(() => {
        if (isNumberedList) {
            editor.dispatchCommand(REMOVE_LIST_COMMAND, undefined);
        } else {
            editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined);
        }
    }, [editor, isNumberedList]);

    return (
        <div className="toolbar flex justify-between items-center" ref={toolbarRef}>
            <div className='flex'>
                <div className="relative">
                    <button
                        type="button"
                        onClick={() => setFontOpen((v) => !v)}
                        className="toolbar-item flex items-center gap-2 rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm hover:bg-gray-50"
                    >
                        <span className="truncate">
                            {blockType === 'normal' && 'Paragraph'}
                            {blockType === 'h1' && 'Heading 1'}
                            {blockType === 'h2' && 'Heading 2'}
                            {blockType === 'h3' && 'Heading 3'}
                        </span>
                        <svg className="h-4 w-4 opacity-60" viewBox="0 0 20 20">
                            <path d="M5 7l5 5 5-5" fill="currentColor" />
                        </svg>
                    </button>

                    {fontOpen && (
                        <div className="absolute left-0 top-full z-50 mt-2 w-64 rounded-xl border border-gray-200 bg-white shadow-lg">
                            {[
                                { label: 'Paragraph', type: 'normal', shortcut: '⌘ ⌥ 0' },
                                { label: 'Heading 1', type: 'h1', shortcut: '⌘ ⌥ 1' },
                                { label: 'Heading 2', type: 'h2', shortcut: '⌘ ⌥ 2' },
                                { label: 'Heading 3', type: 'h3', shortcut: '⌘ ⌥ 3' },
                            ].map((item) => (
                                <button
                                    key={item.type}
                                    type="button"
                                    onClick={() => {
                                        editor.update(() => {
                                            setBlockType(item.type as any);
                                        });
                                        setFontOpen(false);
                                    }}
                                    className="flex w-full items-center justify-between px-4 py-2 text-sm hover:bg-gray-100"
                                >
                                    <span
                                        className={
                                            item.type === blockType
                                                ? 'font-medium text-gray-900'
                                                : 'text-gray-700'
                                        }
                                    >
                                        {item.label}
                                    </span>
                                    <span className="text-xs text-gray-400">
                                        {item.shortcut}
                                    </span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <button
                    disabled={!canUndo}
                    onClick={() => editor.dispatchCommand(UNDO_COMMAND, undefined)}
                    className="toolbar-item spaced"
                    aria-label="Undo">
                    <Undo2 size={14} />
                </button>
                <button
                    disabled={!canRedo}
                    onClick={() => editor.dispatchCommand(REDO_COMMAND, undefined)}
                    className="toolbar-item"
                    aria-label="Redo">
                    <Redo2 size={14} />
                </button>
                <Divider />
                {/* Text formats */}
                <button
                    onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'bold')}
                    className={'toolbar-item spaced ' + (isBold ? 'active' : '')}
                    aria-label="Format Bold">
                    <Bold size={14} />
                </button>
                <button
                    onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'italic')}
                    className={'toolbar-item spaced ' + (isItalic ? 'active' : '')}
                    aria-label="Format Italics">
                    <Italic size={14} />
                </button>
                <button
                    onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'underline')}
                    className={'toolbar-item spaced ' + (isUnderline ? 'active' : '')}
                    aria-label="Format Underline">
                    <Underline size={17} />
                </button>
                <button
                    onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'strikethrough')}
                    className={'toolbar-item spaced ' + (isStrikethrough ? 'active' : '')}
                    aria-label="Format Strikethrough">
                    <Strikethrough size={14} />
                </button>

                <Divider />

                {/* Link */}
                <button
                    onClick={() => {
                        editor.dispatchCommand(SHOW_FLOATING_LINK_EDITOR, undefined);
                    }}
                    className={'toolbar-item spaced ' + (isLink ? 'active' : '')}
                    aria-label="Insert Link">
                    <Link size={14} />
                </button>

                <Divider />

                {/* Alignment */}
                <button
                    onClick={() => editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, 'left')}
                    className="toolbar-item spaced"
                    aria-label="Left Align">
                    <TextAlignStart size={14} />
                </button>
                <button
                    onClick={() => editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, 'center')}
                    className="toolbar-item spaced"
                    aria-label="Center Align">
                    <TextAlignCenter size={14} />
                </button>
                <button
                    onClick={() => editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, 'right')}
                    className="toolbar-item spaced"
                    aria-label="Right Align">
                    <TextAlignEnd size={14} />
                </button>
                <button
                    onClick={() => editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, 'justify')}
                    className="toolbar-item"
                    aria-label="Justify Align">
                    <TextAlignJustify size={14} />
                </button>

                <Divider />

                {/* Quote */}
                <button
                    onClick={formatQuote}
                    className={'toolbar-item spaced ' + (isQuote ? 'active' : '')}
                    aria-label="Format Quote">
                    <img
                        src="/icons/quote.svg"
                        alt='Quote'
                        className='w-4'
                    />
                </button>

                {/* Lists */}
                <button
                    onClick={formatBulletList}
                    className={'toolbar-item spaced ' + (isBulletList ? 'active' : '')}
                    aria-label="Bullet List">
                    <List size={14} />
                </button>
                <button
                    onClick={formatNumberedList}
                    className={'toolbar-item spaced ' + (isNumberedList ? 'active' : '')}
                    aria-label="Numbered List">
                    <ListOrdered size={14} />
                </button>
            </div>
            <div className="relative mr-3">
                {showAttrButton && <Button
                    variant="secondaryoutline"
                    size="sm"
                    className=""
                    onClick={() => setOpen((v) => !v)}
                >
                    + Add Attribute
                </Button>}

                {open && <div className="absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border border-gray-200 bg-white shadow-lg">
                    {CONTACT_ATTRIBUTES.map((attr) => (
                        <button
                            key={attr.value}
                            type="button"
                            onClick={() => {
                                editor.dispatchCommand(INSERT_ATTRIBUTE_COMMAND, attr);
                                setOpen(false);
                            }}
                            className="flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 focus:bg-gray-100"
                        >
                            {attr.label}
                        </button>
                    ))}
                    <hr className='w-full border-[#E4E5E7]'/>
                    {CLIENT_ATTRIBUTES.map((attr) => (
                        <button
                            key={attr.value}
                            type="button"
                            onClick={() => {
                                editor.dispatchCommand(INSERT_ATTRIBUTE_COMMAND, attr);
                                setOpen(false);
                            }}
                            className="flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 focus:bg-gray-100"
                        >
                            {attr.label}
                        </button>
                    ))}
                    <hr className='w-full border-[#E4E5E7]'/>
                    {FIRM_ATTRIBUTES.map((attr) => (
                        <button
                            key={attr.value}
                            type="button"
                            onClick={() => {
                                editor.dispatchCommand(INSERT_ATTRIBUTE_COMMAND, attr);
                                setOpen(false);
                            }}
                            className="flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 focus:bg-gray-100"
                        >
                            {attr.label}
                        </button>
                    ))}
                </div>}
            </div>
        </div>
    );
}