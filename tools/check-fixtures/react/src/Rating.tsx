// 元件草稿 amoebic-custom/rating.json 的用法：照草稿做的結構和套件元件一樣檢查
export const Ok = ({ v }: { v: number }) => (
  <div className="x-rating" role="slider" aria-valuenow={v} aria-label="評分"><button className="x-star on">★</button></div>
);
export const NoValue = () => <div className="x-rating" role="slider" aria-label="評分">★</div>; // @expect markup:aria-valuenow
export const NoSync = () => <div className="x-rating dis" role="slider" aria-valuenow={1} aria-label="評分">★</div>; // @expect markup:aria-disabled
export const NoName = () => <div className="x-rating" role="slider" aria-valuenow={1}></div>; // @expect markup:讀屏名稱
