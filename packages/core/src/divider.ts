/**
 * 分隔線 divider（contracts/divider.json）：先用間距分組，不夠才用線。橫向 <hr>、直向 <i>（純裝飾）、帶文字 <p role="separator">。
 */
export const dividerClass = (o: { vertical?: boolean; label?: string } = {}) => (o.label ? 'dvd-t' : o.vertical ? 'dvd v' : 'dvd');
