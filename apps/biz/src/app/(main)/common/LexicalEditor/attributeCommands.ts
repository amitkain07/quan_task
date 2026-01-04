import { createCommand } from 'lexical';

export const INSERT_ATTRIBUTE_COMMAND = createCommand<{
  label: string;
  value: string;
}>();
