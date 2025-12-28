import type { ComputedRef, Ref } from 'vue';

export type DynamicProps<T> = {
  [P in keyof T]: Ref<T[P]> | T[P] | ComputedRef<T[P]>;
};
//遍历T类中的p属性，让p属性可以是响应式，原始，计算响应式中的任意一值
