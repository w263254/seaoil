<template>
  <div ref="container" id="container"></div>
  <OffshorePlatform />
  <VideoPopup
    :visible="showVideoPopup"
    :videoSrc="videoSrc"
    @close="closeVideoPopup"
  />
  <div v-if="loading" class="loading-overlay">
    <p>加载中...</p>
  </div>
</template>

<script>
import { ref, onMounted, onBeforeUnmount, provide } from 'vue';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { Water } from 'three/examples/jsm/objects/Water';
import Stats from 'three/examples/jsm/libs/stats.module';
import OffshorePlatform from './OffshorePlatform.vue';
import VideoPopup from './VideoPopup.vue';

export default {
  name: "SeaPage",
  components: {
    OffshorePlatform,
    VideoPopup,
  },
  setup() {
    const container = ref(null);
    const loading = ref(true);
    const showVideoPopup = ref(false);
    const videoSrc = ref('');

    let scene, camera, renderer, controls, water, animationId;
    const stats = Stats();
    let lastPrintTime = 0;
    let frames = 0;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xaaccff);
    scene.fog = new THREE.FogExp2(0xaaccff, 0.0007);

    provide('scene', scene);
    provide('setLoading', (value) => {
      loading.value = value;
    });

    const initCamera = () => {
      const width = container.value.clientWidth;
      const height = container.value.clientHeight;
      camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 10000);
      camera.position.set(-226.31, 194.87, 199.85);
      camera.rotation.x = THREE.MathUtils.degToRad(-35.76);
      camera.rotation.y = THREE.MathUtils.degToRad(-40.51);
      camera.rotation.z = THREE.MathUtils.degToRad(-25.07);
    };

    const initRenderer = () => {
      renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setSize(container.value.clientWidth, container.value.clientHeight);
      renderer.setPixelRatio(1); // 降低渲染分辨率提升性能
      renderer.setClearColor(0x294f9a, 1.0);
      container.value.appendChild(renderer.domElement);
    };

    const initWater = () => {
      const waterGeometry = new THREE.PlaneGeometry(3000, 3000); // 缩小水面尺寸
      const waterNormals = new THREE.TextureLoader().load('/static/images/waternormals.jpg', (texture) => {
        texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
      });

      water = new Water(waterGeometry, {
        textureWidth: 256,
        textureHeight: 256,
        waterNormals: waterNormals,
        sunDirection: new THREE.Vector3(1, 1, 0.5),
        sunColor: 0xffffff,
        waterColor: 0x294f9a,
        distortionScale: 2.0,
        fog: scene.fog !== undefined
      });

      water.rotation.x = -Math.PI / 2;
      scene.add(water);
    };

    const initControl = () => {
      controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.12;

      controls.addEventListener('start', () => {
        controls.dampingFactor = 0.15;
      });
      controls.addEventListener('end', () => {
        controls.dampingFactor = 0.05;
      });

      controls.maxPolarAngle = Math.PI / 2.2;

      controls.minDistance = 50;
      controls.maxDistance = 200;
      controls.target.set(8.19, 65.47, -22.87);

      controls.update();
    };

    const initLights = () => {
      const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
      directionalLight.position.set(1, 1, 0.5).normalize();
      scene.add(directionalLight);

      const backLight = new THREE.DirectionalLight(0xffffff, 0.8);
      backLight.position.set(-1, 1, -0.5).normalize();
      scene.add(backLight);

      const ambientLight = new THREE.AmbientLight(0x404040, 1.5);
      scene.add(ambientLight);

      const hemisphereLight = new THREE.HemisphereLight(0xffffbb, 0x080820, 1);
      scene.add(hemisphereLight);
    };

    const onResize = () => {
      const width = container.value.clientWidth;
      const height = container.value.clientHeight;
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    const animate = () => {
      animationId = requestAnimationFrame(animate);

      if (water) {
        water.material.uniforms["time"].value += 1.0 / 60.0;
      }

      controls.update();
      renderer.render(scene, camera);

      stats.update();

      const now = performance.now();
      const delta = now - lastPrintTime;

      if (delta > 1000) {
        const fps = (1000 / delta * frames).toFixed(2);
        console.log('FPS:', fps);
        frames = 0;
        lastPrintTime = now;
      } else {
        frames++;
      }
    };

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const onClick = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(scene.children, true);

      if (intersects.length > 0) {
        for (let i = 0; i < intersects.length; i++) {
          const intersected = intersects[i].object;
          if (intersected.name === 'CameraIcon') {
            videoSrc.value = ''; // 不传递视频源，显示黑幕
            showVideoPopup.value = true;
            break;
          }
        }
      }
    };

    const closeVideoPopup = () => {
      showVideoPopup.value = false;
      videoSrc.value = '';
    };

    onMounted(() => {
      initCamera();
      initRenderer();
      initControl();
      initLights();
      initWater();
      animate();
      window.addEventListener('resize', onResize);
      renderer.domElement.addEventListener('click', onClick);
    });

    onBeforeUnmount(() => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('click', onClick);
      controls.dispose();
      renderer.dispose();
    });

    return {
      container,
      loading,
      showVideoPopup,
      videoSrc,
      closeVideoPopup
    };
  }
};
</script>

<style scoped>
#container {
  position: absolute;
  width: 100%;
  height: 100%;
  overflow: hidden;
}
.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.5);
  color: #fff;
  font-size: 24px;
  z-index: 10;
}
.video-player {
  width: 100%;
  height: auto;
  border-radius: 4px;
}
</style>
