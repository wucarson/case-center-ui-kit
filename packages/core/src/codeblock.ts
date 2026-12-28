/**
 * 程式碼區塊 code-block（contracts/code-block.json）：檔名列、行號、標示行、增減、單行指令；一鍵複製。不做語法上色。
 */
import { cx } from './dom';

export interface CodeLook { lineNumbers?: boolean; highlight?: number[]; diff?: boolean; command?: boolean }
export const CODE_COPY_FAIL = '無法複製，請手動選取';
export const codeClass = (o: CodeLook) => cx('cod', o.command && 'one', o.lineNumbers && 'num');
export const codeName = (title?: string, command?: boolean) => title || (command ? '指令' : '程式碼');
/** 每一行的文字與 class */
export const codeLines = (code: string, o: CodeLook) => code.replace(/\r\n/g, '\n').split('\n').map((text, i) => ({ text, cls: cx('cod-n', o.highlight?.includes(i + 1) && 'on', o.diff && text[0] === '+' && 'add', o.diff && text[0] === '-' && 'del') }));
