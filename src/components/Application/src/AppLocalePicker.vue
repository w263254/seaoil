<!--
 * @Author: Vben
 * @Description: Multi-language switching component
-->
<template>
  <Dropdown
    placement="bottom"
    :trigger="['click']"
    :dropMenuList="localeList"
    :selectedKeys="selectedKeys"
    @menuEvent="handleMenuEvent"
    overlayClassName="app-locale-picker-overlay"
  >
    <span class="cursor-pointer flex items-center">
      <Icon icon="ion:language" />
      <span v-if="showText" class="ml-1">{{ getCurrentLocaleText }}</span>
    </span>
  </Dropdown>
</template>
<script lang="ts" setup>
  import type { LocaleType } from '/#/config';
  import type { DropMenu } from '/@/components/Dropdown';
  import { ref, watch, unref, computed } from 'vue';
  import { Dropdown } from '/@/components/Dropdown';
  import { Icon } from '/@/components/Icon';
  import { useLocale } from '/@/locales/useLocale';
  import { localeList } from '/@/settings/localeSetting';

  const props = defineProps({
    /**
     * Whether to display text
     */
    showText: { type: Boolean, default: true },
    /**
     * Whether to refresh the interface when changing
     */
    reload: { type: Boolean, default: true },
  });

  const selectedKeys = ref<string[]>([]);

  const { changeLocale, getLocale } = useLocale();
  
  // 直接从getLocale计算属性获取当前语言，而不是依赖selectedKeys
  const getCurrentLocaleText = computed(() => {
    const currentLocale = unref(getLocale);
    return localeList.find((item) => item.event === currentLocale)?.text || '';
  });

  // 使用watch而不是watchEffect，确保响应性正确
  watch(() => unref(getLocale), (newLocale) => {
    selectedKeys.value = [newLocale];
    console.log('语言已更新为:', newLocale);
  }, { immediate: true });

  async function toggleLocale(lang: LocaleType | string) {
    try {
      console.log('开始切换语言:', lang);
      
      // 调用changeLocale方法切换语言
      const result = await changeLocale(lang as LocaleType);
      console.log('changeLocale结果:', result);
      
      // 直接更新selectedKeys以反映更改
      selectedKeys.value = [lang as string];
      
      // 检查localStorage中的保存情况
      console.log('localStorage语言设置:', localStorage.getItem('app-locale'));
      
      // 如果需要刷新页面，确保在语言设置完成后执行
      if (props.reload) {
        console.log('将在短暂延迟后刷新页面');
        setTimeout(() => {
          console.log('执行页面刷新');
          location.reload();
        }, 100); // 增加一点延迟确保操作完成
      }
      
      return result;
    } catch (error) {
      console.error('语言切换失败:', error);
    }
  }

  function handleMenuEvent(menu: DropMenu) {
    const targetLang = menu.event as string;
    const currentLang = unref(getLocale);
    
    console.log(`切换前: ${currentLang}, 切换目标: ${targetLang}`);
    
    if (currentLang !== targetLang) {
      toggleLocale(targetLang);
    }
  }
</script>

<style lang="less">
  .app-locale-picker-overlay {
    .ant-dropdown-menu-item {
      min-width: 160px;
      cursor: pointer;
    }
  }
  
  .cursor-pointer {
    cursor: pointer;
  }
</style>
