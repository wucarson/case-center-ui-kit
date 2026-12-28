<script setup lang="ts">
import { ref, useAttrs, watch } from 'vue';
import { avatarClass, avatarColor, avatarInitial, avatarLabel, avatarStatusClass, type AvatarColor, type AvatarSize, type AvatarStatus } from '@wucarson/amoebic-core/avatar';

/** 頭像：一個人或一個團隊；沒有照片時顯示首字。有 @click 就是按鈕。規則在 core/avatar.ts。 */
const p = defineProps<{
  /** 姓名或團隊名稱：顯示首字，讀屏念全名 */
  name: string;
  /** 照片；載入失敗時顯示首字 */
  src?: string;
  /** 20、24、32（預設）、40、56px */
  size?: AvatarSize;
  /** square＝團隊 */
  shape?: 'circle' | 'square';
  status?: AvatarStatus;
  /** 分類色 1–4 */
  color?: AvatarColor;
}>();
const attrs = useAttrs(), bad = ref(false);
watch(() => p.src, () => { bad.value = false; });
</script>

<template>
  <component :is="attrs.onClick ? 'button' : 'span'" :type="attrs.onClick ? 'button' : undefined" :role="attrs.onClick ? undefined : 'img'" :class="avatarClass({ size, shape })" :style="{ '--a': avatarColor(color) }" :aria-label="avatarLabel(name, status)"><span aria-hidden="true">{{ avatarInitial(name, size) }}</span><img v-if="src && !bad" class="av-i" :src="src" alt="" @error="bad = true"><span v-if="status" :class="avatarStatusClass(status)" aria-hidden="true"></span></component>
</template>
