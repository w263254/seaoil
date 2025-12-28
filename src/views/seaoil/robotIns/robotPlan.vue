<template>
  <!-- http://192.168.1.160:31400/DogPage -->
  <!-- http://192.168.1.110:30932/DogPage -->
  <!-- http://10.147.17.22:6932/DogPage -->
  <!-- <iframe
      src="http://192.168.254.128:30932/DogPage"
      width="100%"
      height="100%"
      frameborder="0"
  ></iframe> -->
  <iframe
      src="http://192.168.137.68:30932/DogPage"
      width="100%"
      height="100%"
      frameborder="0"
  ></iframe>
</template>

<script setup>
import { ref } from 'vue';

// 读取环境变量
const serviceHost = import.meta.env.VITE_3DService; // 你的环境变量名

// 构造iframe的URL
const iframeSrc = ref(`http://${serviceHost}/DogPage`);
</script>

<style>
</style>
