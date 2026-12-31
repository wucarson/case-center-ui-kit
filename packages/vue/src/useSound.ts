import { onBeforeUnmount, onMounted, shallowRef, type ShallowRef } from 'vue';
import { sound, type SoundState } from '@wucarson/amoebic-core/sound';

/** 全站共用的音效設定；改設定用 sound.set({ on: false }) */
export function useSound(): Readonly<ShallowRef<SoundState>> {
  const s = shallowRef(sound.get());
  let off: (() => void) | undefined;
  onMounted(() => { off = sound.subscribe(() => { s.value = sound.get(); }); s.value = sound.get(); });
  onBeforeUnmount(() => off?.());
  return s;
}
