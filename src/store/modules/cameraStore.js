import { defineStore } from 'pinia'


export const useCameraStore = defineStore('camera', {
  state: () => ({
    cameras: [], // 存储所有相机信息
    lastAlarmMsg: new Map(), // 存储最新的告警信息
  }),

  getters: {
    getAllCameras: (state) => state.cameras,
    getCameraById: (state) => (id) => state.cameras.find((camera) => camera.id === id),
    getCameraByChannelNumber: (state) => (channelNumber) => state.cameras.find((camera) => camera.channelNumber === channelNumber),
    getAlarmMsg: (state) => (channelNumber) => state.lastAlarmMsg.get(channelNumber),
  },

  actions: {
    setCameras(cameras) {
      this.cameras = cameras;
    },

    updateCameraBlink(cameraId, enableBlink) {
      const camera = this.cameras.find((cam) => cam.id === cameraId);
      if (camera) {
        camera.enableBlink = enableBlink;
      }
    },

    updateCameraBlinkByChannel(channelNumber, enableBlink) {
      const camera = this.cameras.find((cam) => cam.channelNumber === channelNumber);
      if (camera) {
        camera.enableBlink = enableBlink;
      }
    },

    updateAlarmMsg(channelNumber, msg) {
      this.lastAlarmMsg.set(channelNumber, msg);
    },

    clearAlarmMsg(channelNumber) {
      this.lastAlarmMsg.delete(channelNumber);
    },
  },
})