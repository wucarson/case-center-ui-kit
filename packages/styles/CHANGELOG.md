# @wucarson/amoebic-styles

## 0.5.0

### Minor Changes

- 規格檔：form-field 加群組標籤（group-label），data-table 說明自訂儲存格；COMPONENTS.md 加兩個變體。

## 0.4.0

### Minor Changes

- 元件樣式接上公開 token（`--color-*`、`--radius-*`、`--state-*`、`--control-*`），改 token 外觀跟著變（預設外觀不變）；附規格檔 `contracts/*.json`（新增 `states`、`properties`）與 `COMPONENTS.md`；README。

## 0.3.0

### Minor Changes

- 套件由 `@wucarson/facet-*` 改名為 `@wucarson/amoebic-*`，用法不變。

## 0.2.0

### Minor Changes

- 349787d: 停用樣式：下拉、多選、日期、時間、標籤搜尋、分段切換、期間選擇停用時顯示同表單欄位的停用樣式（淡灰底、淡邊框、無陰影、文字改次要色），根元素加 `.dis`。

  - Angular：這 7 個元件與單選新增 `disabled` 輸入（不用表單時也能停用）
  - 契約：7 個元件加 `dis` class；分段切換、期間、時間的 `.dis` 與 `aria-disabled` 同步
