// @layout form-page  @expect layout:groups
// 不符合 UX 的表單頁（原生元素）：送出鈕在欄位前面、沒填完就停用、兩個主要按鈕、十個欄位沒分組
export default function OrderNew({ valid }: { valid: boolean }) {
  return (
    <main>
      <h1>新增訂單</h1>
      <form>
        <button type="button" className="btn btn-primary">存草稿</button> {/* @expect layout:one-primary */}
        <button type="submit" className="btn btn-primary" disabled={!valid}>送出</button> {/* @expect layout:submit-at-end layout:submit-not-disabled */}
        <label>客戶<input name="customer" /></label>
        <label>聯絡人<input name="contact" /></label>
        <label>電話<input name="phone" /></label>
        <label>地址<input name="address" /></label>
        <label>品項<select name="item"><option>A</option></select></label>
        <label>數量<input name="qty" type="number" /></label>
        <label>單價<input name="price" type="number" /></label>
        <label>交期<input name="due" type="date" /></label>
        <label>備註<textarea name="note" /></label>
      </form>
    </main>
  );
}
