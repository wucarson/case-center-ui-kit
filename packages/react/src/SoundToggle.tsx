import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import type { AlertLevel } from '@wucarson/amoebic-core/alertlist';
import { PanelControl } from '@wucarson/amoebic-core/panel';
import { SOUND_LEVELS, SOUND_TONES, onVolumeCommit, percent, sound, soundButtonClass, soundIcon, soundLabel, soundLevelTexts, toneKey, type SoundConfig, type SoundState, type SoundStatus, type SoundTone } from '@wucarson/amoebic-core/sound';
import { Icon } from './Icon';
import { Segmented } from './Segmented';
import { Slider } from './Slider';
import { Switch } from './Switch';
import { cx, styleOf } from './util';

export { sound, type SoundConfig, type SoundState, type SoundStatus, type SoundTone };

/** 全站共用的音效設定；改設定用 sound.set({ on: false }) */
export const useSound = (): SoundState => useSyncExternalStore(sound.subscribe, sound.get, sound.get);

/** 音效設定的內容：開關、音量、兩級各自的音色。bare＝不含開關（開關在別處） */
export function SoundSettings({ bare }: { bare?: boolean }) {
  const s = useSound(), [level, setLevel] = useState(0), root = useRef<HTMLDivElement>(null);
  const key: AlertLevel = SOUND_LEVELS[level][0];
  useEffect(() => onVolumeCommit(root.current!, () => { void sound.preview(key); }), [key]);
  const pick = (t: SoundTone) => { sound.set({ [key]: t }); void sound.preview(key); };
  return (
    <div ref={root} className="snd-f">
      {!bare && <Switch label="音效" checked={s.on} onChange={(on) => sound.set({ on })} />}
      <Slider label="音量" min={10} max={100} step={10} value={Math.round(s.volume * 100)} format={percent} onChange={(v) => sound.set({ volume: v / 100 })} />
      <div className="snd-g">
        <Segmented aria-label="告警等級" options={soundLevelTexts(s)} value={level} onChange={setLevel} />
        <div className="snd-o" role="radiogroup" aria-label={`${SOUND_LEVELS[level][1]}的音色`}>
          {SOUND_TONES.map(([t, name], i) => (
            <button key={t} type="button" className="b2" role="radio" aria-checked={s[key] === t} tabIndex={s[key] === t ? 0 : -1} onClick={() => pick(t)}
              onKeyDown={(e) => { const n = toneKey(e.key, i); if (n === null) return; e.preventDefault(); pick(SOUND_TONES[n][0]); (e.currentTarget.parentElement!.children[n] as HTMLElement).focus(); }}>{name}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

export interface SoundToggleProps {
  /** 只畫面板內容，不浮起（展示、設定頁用） */
  inline?: boolean;
  /** 固定顯示某個狀態（展示用） */
  status?: SoundStatus;
  className?: string;
  style?: string | CSSProperties;
}
/** 音效開關：點喇叭打開面板，可以靜音、調音量、選音色；設定全站共用並記在這台電腦。規則在 core/sound.ts。 */
export function SoundToggle({ inline, status, className, style }: SoundToggleProps) {
  const s = useSound(), st = status ?? s.status, [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null), dlg = useRef<HTMLDialogElement>(null), ctl = useRef<PanelControl | null>(null);
  useEffect(() => { if (inline) return; const c = new PanelControl(dlg.current!, btn.current!, { change: setOpen }); ctl.current = c; return () => c.destroy(); }, [inline]);
  if (inline) return <div className={cx('snd-p pin', className)} style={styleOf(style)} role="group" aria-label="音效"><SoundSettings /></div>;
  return (
    <div className={cx('snd', className)} style={styleOf(style)}>
      <button ref={btn} type="button" className={soundButtonClass(st)} aria-label={soundLabel(st)} aria-haspopup="dialog" aria-expanded={open} onClick={() => ctl.current?.toggle()}><Icon name={soundIcon(st)} /></button>
      <dialog ref={dlg} className="snd-p" aria-label="音效"><SoundSettings /></dialog>
    </div>
  );
}
