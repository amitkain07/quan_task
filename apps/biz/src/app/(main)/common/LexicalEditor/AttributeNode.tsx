import {
  DecoratorNode,
  NodeKey,
  SerializedLexicalNode,
  Spread,
} from 'lexical';
import * as React from 'react';

export type SerializedAttributeNode = Spread<
  {
    type: 'attribute';
    version: 1;
    label: string;
    value: string;
  },
  SerializedLexicalNode
>;

export class AttributeNode extends DecoratorNode<React.ReactNode> {
  __label: string;
  __value: string;

  static override getType(): string {
    return 'attribute';
  }

  static override clone(node: AttributeNode): AttributeNode {
    return new AttributeNode(
      node.__label,
      node.__value,
      node.__key,
    );
  }

  constructor(label: string, value: string, key?: NodeKey) {
    super(key);
    this.__label = label;
    this.__value = value;
  }

  override createDOM(): HTMLElement {
    const span = document.createElement('span');
    span.className = 'attribute-pill';
    span.contentEditable = 'false';
    return span;
  }

  override updateDOM(): false {
    return false;
  }

  override decorate(): React.ReactNode {
    return (
      <span className="bg-[#FBDFB1] rounded-[20px] px-2 py-1 text-[#693D11]">
        {this.__label}
      </span>
    );
  }

  static override importJSON(
    serializedNode: SerializedAttributeNode,
  ): AttributeNode {
    return new AttributeNode(
      serializedNode.label,
      serializedNode.value,
    );
  }

  override exportJSON(): SerializedAttributeNode {
    return {
      type: 'attribute',
      version: 1,
      label: this.__label,
      value: this.__value,
    };
  }

  override isInline(): boolean {
    return true;
  }
}

export function $createAttributeNode(
  label: string,
  value: string,
): AttributeNode {
  return new AttributeNode(label, value);
}
