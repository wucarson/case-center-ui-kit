import { useEffect, useRef, type ReactNode } from 'react';
import { mountErrorArt, type ErrorArt as ErrorArtApi } from '@wucarson/amoebic-core/error-art';
import { cx } from './util';

export interface ErrorArtProps {
  /** 狀態碼（'404'）或圖示情況（'401'、'maintenance'、'offline'、'browser'） */
  code: string;
  /** 不支援 WebGL 時顯示：文字狀態碼 <p className="ly-error-code"> 或圖示 <span className="ly-error-icon"> */
  children?: ReactNode;
  className?: string;
  /** 點燈管會閃、裂、破（預設 true）；false＝點了沒有反應 */
  breakable?: boolean;
}

/** 錯誤頁主視覺：霓虹燈管彎成狀態碼或圖示，游標靠近變亮，換 code 時舊字熄滅、新字點亮。純裝飾（aria-hidden）。規則在 core/error-art.ts。 */
export function ErrorArt({ code, children, className, breakable }: ErrorArtProps) {
  const ref = useRef<HTMLDivElement>(null);
  const art = useRef<ErrorArtApi | null>(null);
  useEffect(() => {
    art.current = ref.current && mountErrorArt(ref.current, { code, breakable });
    return () => { art.current?.destroy(); art.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 只在掛載時建立；換 code 交給下面的 show()
  }, []);
  useEffect(() => { art.current?.show(code); }, [code]);
  return <div ref={ref} className={cx('ly-error-art', className)} aria-hidden="true">{children}</div>;
}
