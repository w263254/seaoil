<template>
  <a-select
    v-model:value="selectedValue"
    @change="handleChange"
    placeholder="请选择"
    allowClear
    :disabled="readOnly"
  >
    <a-select-option
      v-for="(item, index) in selectOptions"
      :key="index"
      :getPopupContainer="getParentContainer"
      :value="item.value"
    >
      {{ item.text || item.label }}
    </a-select-option>
  </a-select>
</template>

<script setup>
import { ref, watch, onMounted, computed } from 'vue';
import { defHttp } from '/@/utils/http/axios';

const props = defineProps({
  placeholder: {
    type: String,
    default: '',
    required: false,
  },
  value: {
    type: [String, Number],
    required: false,
  },
  readOnly: {
    type: Boolean,
    required: false,
    default: false,
  },
  options: {
    type: Array,
    default: () => [],
    required: false,
  },
  triggerChange: {
    type: Boolean,
    required: false,
    default: false,
  },
  popContainer: {
    type: String,
    default: '',
    required: false,
  },
  dictCode: {
    type: String,
    required: false,
  },
  valueType: {
    type: String,
    default: 'string',
    validator: (value) => ['string', 'number'].includes(value),
  },
});

const emit = defineEmits(['change', 'update:value']);

const selectedValue = ref(props.value);
const dictOptions = ref([]);

const selectOptions = computed(() => {
  return dictOptions.value.length > 0 ? dictOptions.value : props.options;
});

const handleChange = (value) => {
  let formattedValue = value;
  if (props.valueType === 'number') {
    formattedValue = Number(value);
  }

  const selectedOption = selectOptions.value.find((option) => option.value === formattedValue);
  const selectedText = selectedOption ? (selectedOption.text || selectedOption.label) : '';

  emit('update:value', formattedValue);
  if (props.triggerChange) {
    emit('change', { value: formattedValue, text: selectedText });
  } else {
    emit('change', { value: formattedValue, text: selectedText });
  }
};

const getParentContainer = (node) => {
  if (!props.popContainer) {
    return node.parentNode;
  } else {
    return document.querySelector(props.popContainer);
  }
};

const loadDictOptions = async () => {
  try {
    const res = await defHttp.get({ url: `/sys/dict/getDictItems/${props.dictCode}` });
    dictOptions.value = res.map((item) => ({ value: item.value, label: item.text }));
  } catch (error) {
    console.error('Failed to load dictionary options:', error);
    }
};

watch(
  () => props.value,
  (newValue) => {
    selectedValue.value = newValue;
  }
);

onMounted(() => {
  if (props.dictCode) {
    loadDictOptions();
  }
});
</script>
