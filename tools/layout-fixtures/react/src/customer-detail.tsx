// @layout detail-page  @expect layout:page-title layout:sections
// 不符合 UX 的詳情頁（套件元件）：沒有 h1、一長串欄位沒分區
import { Button, StatusBadge } from '@wucarson/amoebic-react';

export default function CustomerDetail() {
  return (
    <main>
      <div className="name">王小明</div>
      <StatusBadge label="啟用" tone="ok" />
      <dl>
        <dt>電話</dt><dd>02-1234-5678</dd>
        <dt>手機</dt><dd>0912-345-678</dd>
        <dt>Email</dt><dd>ming@example.com</dd>
        <dt>地址</dt><dd>台北市</dd>
        <dt>公司</dt><dd>範例公司</dd>
        <dt>職稱</dt><dd>經理</dd>
        <dt>部門</dt><dd>業務部</dd>
        <dt>負責人</dt><dd>陳大文</dd>
        <dt>等級</dt><dd>A</dd>
        <dt>來源</dt><dd>官網</dd>
        <dt>建立日期</dt><dd>2026-01-02</dd>
        <dt>更新日期</dt><dd>2026-11-30</dd>
        <dt>備註</dt><dd>—</dd>
      </dl>
      <Button>編輯</Button>
    </main>
  );
}
