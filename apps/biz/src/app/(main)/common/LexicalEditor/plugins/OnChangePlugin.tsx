import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { OnChangePlugin as LexicalOnChangePlugin } from '@lexical/react/LexicalOnChangePlugin';
import { $generateHtmlFromNodes } from '@lexical/html';

export default function OnChangePlugin({
  onChange,
}: {
  onChange: (data: { json: any; html: string }) => void;
}) {
  const [editor] = useLexicalComposerContext();

  return (
    <LexicalOnChangePlugin
      onChange={(editorState) => {
        editorState.read(() => {
          const json = editorState.toJSON();
          const html = $generateHtmlFromNodes(editor);
          onChange({ json, html });
        });
      }}
    />
  );
}
