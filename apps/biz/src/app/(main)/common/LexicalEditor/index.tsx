import {AutoFocusPlugin} from '@lexical/react/LexicalAutoFocusPlugin';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import {LexicalComposer} from '@lexical/react/LexicalComposer';
import {ContentEditable} from '@lexical/react/LexicalContentEditable';
import {LexicalErrorBoundary} from '@lexical/react/LexicalErrorBoundary';
import {RichTextPlugin} from '@lexical/react/LexicalRichTextPlugin';
import {ListPlugin} from '@lexical/react/LexicalListPlugin';
import {LinkPlugin} from '@lexical/react/LexicalLinkPlugin';
import {
  $isTextNode,
  DOMConversionMap,
  DOMExportOutput,
  DOMExportOutputMap,
  isHTMLElement,
  Klass,
  LexicalEditor,
  LexicalNode,
  ParagraphNode,
  TextNode,
} from 'lexical';

import { HeadingNode, QuoteNode } from '@lexical/rich-text';
import { ListNode, ListItemNode } from '@lexical/list';
import { LinkNode, AutoLinkNode } from '@lexical/link';
import ExampleTheme from './EditorTheme';
import ToolbarPlugin from './plugins/ToolbarPlugin';
import {parseAllowedColor, parseAllowedFontSize} from './styleConfig';
import FloatingLinkPlugin from './plugins/FloatingLinkPlugin';
import { AttributeNode } from './AttributeNode';
import OnChangePlugin from './plugins/OnChangePlugin';
import { useEffect, useRef } from 'react';
import { isLexicalEmpty } from '@/lib/utils';


type EditorProps = {
  placeholder?: string;
  onChange: (data: { json: any; html: string }) => void;
  initialValue?: string;
  showAttrButton?: boolean;
  loadedRef?: any
};

const removeStylesExportDOM = (
  editor: LexicalEditor,
  target: LexicalNode,
): DOMExportOutput => {
  const output = target.exportDOM(editor);
  if (output && isHTMLElement(output.element)) {
    for (const el of [
      output.element,
      ...output.element.querySelectorAll('[style],[class]'),
    ]) {
      el.removeAttribute('class');
      el.removeAttribute('style');
    }
  }
  return output;
};

const exportMap: DOMExportOutputMap = new Map<
  Klass<LexicalNode>,
  (editor: LexicalEditor, target: LexicalNode) => DOMExportOutput
>([
  [ParagraphNode, removeStylesExportDOM],
  [TextNode, removeStylesExportDOM],
]);

const getExtraStyles = (element: HTMLElement): string => {
  let extraStyles = '';
  const fontSize = parseAllowedFontSize(element.style.fontSize);
  const backgroundColor = parseAllowedColor(element.style.backgroundColor);
  const color = parseAllowedColor(element.style.color);
  if (fontSize !== '' && fontSize !== '15px') {
    extraStyles += `font-size: ${fontSize};`;
  }
  if (backgroundColor !== '' && backgroundColor !== 'rgb(255, 255, 255)') {
    extraStyles += `background-color: ${backgroundColor};`;
  }
  if (color !== '' && color !== 'rgb(0, 0, 0)') {
    extraStyles += `color: ${color};`;
  }
  return extraStyles;
};

const constructImportMap = (): DOMConversionMap => {
  const importMap: DOMConversionMap = {};

  // Wrap all TextNode importers with a function that also imports
  // the custom styles implemented by the playground
  for (const [tag, fn] of Object.entries(TextNode.importDOM() || {})) {
    importMap[tag] = (importNode) => {
      const importer = fn(importNode);
      if (!importer) {
        return null;
      }
      return {
        ...importer,
        conversion: (element) => {
          const output = importer.conversion(element);
          if (
            output === null ||
            output.forChild === undefined ||
            output.after !== undefined ||
            output.node !== null
          ) {
            return output;
          }
          const extraStyles = getExtraStyles(element);
          if (extraStyles) {
            const {forChild} = output;
            return {
              ...output,
              forChild: (child, parent) => {
                const textNode = forChild(child, parent);
                if ($isTextNode(textNode)) {
                  textNode.setStyle(textNode.getStyle() + extraStyles);
                }
                return textNode;
              },
            };
          }
          return output;
        },
      };
    };
  }

  return importMap;
};

function LoadInitialStatePlugin({ initialValue, loadedRef }: { initialValue?: string, loadedRef?: any }) {
  const [editor] = useLexicalComposerContext();
  const defaultLoadedRef = useRef(false);

  useEffect(() => {
    if (!initialValue) return;
    if (isLexicalEmpty(initialValue)) return;
    if (loadedRef) {
      if (loadedRef.current) return;
    } else {
      if (defaultLoadedRef.current) return;
    }

   queueMicrotask(() => {
      editor.update(() => {
        const editorState = editor.parseEditorState(initialValue);
        editor.setEditorState(editorState);
        if (loadedRef) {
          loadedRef.current = true;
        } else {
          defaultLoadedRef.current = true;
        }
      });
    });
  }, [editor, initialValue]);

  return null;
}


export default function Editor({
  onChange,
  initialValue,
  placeholder = 'Enter some text...',
  showAttrButton = true,
  loadedRef = null
}: EditorProps) {
  const editorConfig = {
    html: {
      export: exportMap,
      import: constructImportMap(),
    },
    namespace: 'editor',
    nodes: [
      ParagraphNode,
      TextNode,
      QuoteNode,
      HeadingNode,
  
      // Lists
      ListNode,
      ListItemNode,
  
      // Links
      LinkNode,
      AutoLinkNode,
      AttributeNode
    ],
    // editorState: initialValue
    // ? (editor: any) => {
    //     const editorState = editor.parseEditorState(JSON.stringify(initialValue));
    //     console.log('editorState', editorState)
    //     editor.setEditorState(editorState);
    //   }
    // : undefined,
    onError(error: Error) {
      throw error;
    },
    theme: ExampleTheme,
  };

  return (
    <LexicalComposer initialConfig={editorConfig}>
      <LoadInitialStatePlugin initialValue={initialValue} loadedRef={loadedRef} />
      <div className="editor-container h-full flex flex-col">
        <ToolbarPlugin showAttrButton={showAttrButton} />
        <div className="editor-inner h-full overflow-y-auto">
          <RichTextPlugin
            contentEditable={
              <ContentEditable
                className="editor-input"
                aria-placeholder={placeholder}
                placeholder={
                  <div className="editor-placeholder">{placeholder}</div>
                }
              />
            }
            ErrorBoundary={LexicalErrorBoundary}
          />
          <OnChangePlugin
            onChange={onChange}
          />
          <FloatingLinkPlugin />
          <AutoFocusPlugin />
          <ListPlugin />
          <LinkPlugin />
        </div>
      </div>
    </LexicalComposer>
  );
}