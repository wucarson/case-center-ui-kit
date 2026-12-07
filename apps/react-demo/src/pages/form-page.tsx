import { useState } from 'react';
import { Button, TextField } from '@wucarson/amoebic-react';

/** 表單頁：標題 → 分組欄位 → 送出列（取消在左、主要按鈕在右）；送出鈕不預先停用，按下才驗證。 */
export default function FormPage() {
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  return (
    <form className="ly-page" data-layout="form-page" noValidate onSubmit={(e) => { e.preventDefault(); setError(title ? '' : '請填寫工單名稱'); }}>
      <header className="ly-head"><h1>新增工單</h1></header>
      <div className="ly-body">
        <fieldset className="ly-panel">
          <legend>基本資料</legend>
          <TextField label="工單名稱" required placeholder="例如：機房巡檢" help="顯示在工單列表與通知" maxLength={50} showCount value={title} error={error || undefined} onChange={(e) => setTitle(e.target.value)} />
          <TextField label="地點" optional placeholder="例如：北區機房" />
          <TextField label="備註" optional multiline placeholder="補充說明" value={note} onChange={(e) => setNote(e.target.value)} />
        </fieldset>
      </div>
      <footer className="ly-actions">
        <Button variant="outline" size="lg">取消</Button>
        <Button type="submit" size="lg">建立工單</Button>
      </footer>
    </form>
  );
}
