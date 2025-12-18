import { useEffect, useRef, useCallback, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  createCommand,
  $getSelection,
  $isRangeSelection,
  $createRangeSelection,
  $setSelection,
  COMMAND_PRIORITY_LOW,
  SELECTION_CHANGE_COMMAND,
} from 'lexical';
import { $isLinkNode, TOGGLE_LINK_COMMAND } from '@lexical/link';
import { mergeRegister } from '@lexical/utils';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';

export const SHOW_FLOATING_LINK_EDITOR = createCommand<void>();

function FloatingLinkEditor({
  editor,
  isVisible,
  setIsVisible,
}: {
  editor: any;
  isVisible: boolean;
  setIsVisible: (v: boolean) => void;
}) {
  const popupRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [linkUrl, setLinkUrl] = useState('https://');
  const [isLink, setIsLink] = useState(false);

  const updateToolbar = useCallback(() => {
    const selection = $getSelection();
    if (!$isRangeSelection(selection)) return;

    const nodes = selection.getNodes();
    const hasLink = nodes.some((node) => {
      const parent = node.getParent();
      return $isLinkNode(node) || $isLinkNode(parent);
    });

    setIsLink(hasLink);

    if (hasLink) {
      const linkNode = nodes.find($isLinkNode) || nodes[0].getParent();
      if ($isLinkNode(linkNode)) {
        setLinkUrl(linkNode.getURL());
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    } else {
      setLinkUrl('https://');
      setIsVisible(false);
    }
  }, []);

  // Update link detection on every change
  useEffect(() => {
    return mergeRegister(
      editor.registerUpdateListener(({ editorState }: any) => {
        editorState.read(updateToolbar);
      }),
      editor.registerCommand(
        SELECTION_CHANGE_COMMAND,
        () => {
          updateToolbar();
          return false;
        },
        COMMAND_PRIORITY_LOW
      )
    );
  }, [editor, updateToolbar]);

  // Auto-focus input
  useEffect(() => {
    if (isVisible && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isVisible]);

  const applyLink = () => {
    const url = linkUrl.trim();
    editor.update(() => {
      if (url === '') {
        editor.dispatchCommand(TOGGLE_LINK_COMMAND, null);
      } else {
        const finalUrl = /^https?:\/\//i.test(url) ? url : `https://${url}`;
        editor.dispatchCommand(TOGGLE_LINK_COMMAND, finalUrl);
      }
    });
    setIsVisible(false);
  };

  const getPosition = (): React.CSSProperties => {
    // if (!isVisible) return { display: 'none' };

    const root = editor.getRootElement();
    if (!root) return { display: 'none' };

    const rect = root.getBoundingClientRect();

    return {
      position: 'absolute',
      top: `${rect.height * 0.3}px`,
      left: '50%',
      transform: 'translateX(-50%)',
      zIndex: 1000,
      background: 'white',
      border: '1px solid #e2e8f0',
      borderRadius: '8px',
      padding: '12px 16px',
      boxShadow: '0 12px 32px rgba(0,0,0,0.15)',
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      minWidth: '360px',
      fontSize: '14px',
    };
  };

  if (!isVisible) return null;

  return createPortal(
    <div ref={popupRef} style={getPosition()}>
      {isLink ? (
        <>
          <span className="text-gray-600 text-lg">🔗</span>
          <a
            href={linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 underline truncate max-w-[220px]"
          >
            {linkUrl}
          </a>
          <button
            onClick={() => inputRef.current?.focus()}
            className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded border"
          >
            Edit
          </button>
          <button
            onClick={() => {
              editor.dispatchCommand(TOGGLE_LINK_COMMAND, null);
              setIsVisible(false);
            }}
            className="px-3 py-1.5 text-sm bg-red-100 text-red-700 hover:bg-red-200 rounded border border-red-300"
          >
            Remove
          </button>
        </>
      ) : (
        <>
          <input
            ref={inputRef}
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://example.com"
            className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                applyLink();
              }
              if (e.key === 'Escape') {
                setIsVisible(false);
              }
            }}
          />
          <button
            onClick={applyLink}
            className="px-5 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium"
          >
            Save
          </button>
        </>
      )}
    </div>,
    editor.getRootElement()?.parentElement ?? document.body
  );
}

export default function FloatingLinkPlugin() {
  const [editor] = useLexicalComposerContext();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    return editor.registerCommand(
      SHOW_FLOATING_LINK_EDITOR,
      (payload) => {
        editor.update(() => {
          const selection = $getSelection();
          if (!$isRangeSelection(selection)) return;

          if (selection.isCollapsed()) {
            const anchorNode = selection.anchor.getNode();
            const block = anchorNode.getTopLevelElementOrThrow();

            const first = block.getFirstDescendant() ?? block;
            const last = block.getLastDescendant() ?? block;

            const newSelection = $createRangeSelection();
            newSelection.anchor.set(first.getKey(), 0, 'text');
            newSelection.focus.set(last.getKey(), last.getTextContentSize(), 'text');
            $setSelection(newSelection);
          }
        });

        setIsVisible(true);

        return false;
      },
      COMMAND_PRIORITY_LOW
    );
  }, [editor]);

  return <FloatingLinkEditor editor={editor} isVisible={isVisible} setIsVisible={setIsVisible} />;
}