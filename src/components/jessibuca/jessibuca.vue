<template>
  <div
    ref="container"
    style="width:100%; height: 100%; background-color: #000000;margin:0 auto;position: relative;"
    @dblclick="fullscreenSwich"
  >
    <div style="width:100%; padding-top: 56.25%; position: relative;" />
    <!-- MP4备用播放方案 -->
    <video
      v-if="isUsingHtml5Video"
      ref="html5Video"
      :src="currentUrl"
      style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;"
      :autoplay="true"
      :muted="!isNotMute"
      :controls="false"
      @play="onHtml5VideoPlay"
      @pause="onHtml5VideoPause"
      @error="onHtml5VideoError"
    />
    <div id="buttonsBox" class="buttons-box" v-if="false">
      <div class="buttons-box-left">
        <i v-if="!playing" class="iconfont icon-play jessibuca-btn" @click="playBtnClick" />
        <i v-if="playing" class="iconfont icon-pause jessibuca-btn" @click="pause" />
        <i class="iconfont icon-stop jessibuca-btn" @click="destroy" />
        <i v-if="isNotMute" class="iconfont icon-audio-high jessibuca-btn" @click="mute()" />
        <i v-if="!isNotMute" class="iconfont icon-audio-mute jessibuca-btn" @click="cancelMute()" />
      </div>
      <div class="buttons-box-right">
        <span class="jessibuca-btn">{{ kBps }} kb/s</span>
        <i
          class="iconfont icon-camera1196054easyiconnet jessibuca-btn"
          style="font-size: 1rem !important"
          @click="screenshot"
        />
        <i class="iconfont icon-shuaxin11 jessibuca-btn" @click="playBtnClick" />
        <i v-if="!fullscreen" class="iconfont icon-weibiaoti10 jessibuca-btn" @click="fullscreenSwich" />
        <i v-if="fullscreen" class="iconfont icon-weibiaoti11 jessibuca-btn" @click="fullscreenSwich" />
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'JessibucaPlayer',
  props: ['videoUrl', 'error', 'hasAudio', 'height'],
  data() {
    return {
      playing: false,
      isNotMute: false,
      quieting: false,
      fullscreen: false,
      loaded: false,
      speed: 0,
      performance: '',
      kBps: 0,
      btnDom: null,
      videoInfo: null,
      volume: 1,
      rotate: 0,
      vod: true,
      forceNoOffscreen: false,
      player: null,
      playerWidth: 0,
      playerHeight: 0,
      parentNodeResizeObserver: null,
      onWindowResizeHandler: null,
      _onVisibilityChange: null,
      lastUrl: null,
      currentUrl: null,
      isUsingHtml5Video: false // 标记是否使用HTML5视频标签播放
    }
  },
  mounted() {
    if (this.videoUrl) {
      this.play(this.videoUrl)
    }
    
    // 监听页面可见性变化
    this._onVisibilityChange = () => {
      if (document.hidden && this.playing && this.player && !this.isUsingHtml5Video) {
        try { this.player.pause() } catch(e) { console.debug('pause on hidden fail', e) }
      } else if (!document.hidden && !this.playing && this.player && !this.isUsingHtml5Video) {
        try { this.safePlay(this.currentUrl) } catch(e) { console.debug('resume on visible fail', e) }
      }
    }
    document.addEventListener('visibilitychange', this._onVisibilityChange)
    
    // 监听窗口大小变化
    this.onWindowResizeHandler = () => {
      this.updatePlayerDomSize()
    }
    window.addEventListener('resize', this.onWindowResizeHandler)
    
    this.updatePlayerDomSize()
  },
  watch: {
    videoUrl(newVal, oldVal) {
      if (newVal && newVal !== oldVal) {
        this.play(newVal)
      }
    },
    hasAudio(newVal) {
      if (this.player && !this.isUsingHtml5Video) {
        try { this.player.hasAudio(newVal) } catch(e) { console.debug('update hasAudio fail', e) }
      }
    }
  },
  unmounted() {
    if (this.player) {
      try { this.player.destroy() } catch (e) { console.debug('destroy fail', e) }
    }
    if (this.parentNodeResizeObserver) {
      try { this.parentNodeResizeObserver.disconnect() } catch(e) { console.debug('observer disconnect fail', e) }
      this.parentNodeResizeObserver = null
    }
    if (this.onWindowResizeHandler) {
      try { window.removeEventListener('resize', this.onWindowResizeHandler) } catch(e) { console.debug('unregister resize fail', e) }
      this.onWindowResizeHandler = null
    }
    if (this._onVisibilityChange) {
      try { document.removeEventListener('visibilitychange', this._onVisibilityChange) } catch(e) { console.debug('visibility remove fail', e) }
      this._onVisibilityChange = null
    }
    this.playing = false
    this.loaded = false
    this.performance = ''
    this.player = null
    this.isUsingHtml5Video = false
  },
  methods: {
    updatePlayerDomSize() {
      const dom = this.$refs.container
      if (!dom) return
      
      const parent = dom.parentNode
      if (!parent) return
      
      if (!this.parentNodeResizeObserver) {
        try {
          this.parentNodeResizeObserver = new ResizeObserver(() => {
            const el = this.$refs.container
            if (!el || (typeof document !== 'undefined' && !document.body.contains(el))) {
              try { this.parentNodeResizeObserver.disconnect() } catch(e) { console.debug('observer auto-disconnect', e) }
              this.parentNodeResizeObserver = null
              return
            }
            if (typeof requestAnimationFrame !== 'undefined') {
              requestAnimationFrame(() => this.updatePlayerDomSize())
            } else {
              this.updatePlayerDomSize()
            }
          })
          this.parentNodeResizeObserver.observe(parent)
        } catch (e) {
          console.debug('init ResizeObserver fail', e)
        }
      }
      
      const boxWidth = parent.clientWidth || dom.clientWidth || 0
      const boxHeight = parent.clientHeight || dom.clientHeight || 0
      let width = boxWidth
      let height = (9 / 16) * width
      
      if (boxHeight > 0 && boxWidth > (boxHeight / 9) * 16) {
        height = boxHeight
        width = (boxHeight / 9) * 16
      }
      
      const clientHeight = Math.min(document.body.clientHeight || 0, document.documentElement.clientHeight || 0) || boxHeight
      if (height > clientHeight && clientHeight > 0) {
        height = clientHeight
        width = (16 / 9) * height
      }
      
      this.playerWidth = width
      this.playerHeight = height
      
      if (this.playing && this.player && !this.isUsingHtml5Video) {
        try { this.player.resize(this.playerWidth, this.playerHeight) } catch(e) { console.debug('resize fail', e) }
      }
    },
    
    // 动态协议处理：确保URL格式正确
    processUrl(url) {
      if (!url) return null
      
      // 如果已经是完整协议URL，直接返回
      if (url.startsWith('http://') || url.startsWith('https://') || 
          url.startsWith('ws://') || url.startsWith('wss://')) {
        return url
      }
      
      // 相对路径转换为完整HTTP URL
      if (url.startsWith('/')) {
        return window.location.origin + url
      }
      
      // 相对路径（不含/）转换为完整HTTP URL
      return window.location.origin + '/' + url
    },
    
    // 判断URL使用的协议类型
    getProtocol(url) {
      if (url.startsWith('ws://') || url.startsWith('wss://')) {
        return 'websocket'
      }
      if (url.startsWith('http://') || url.startsWith('https://')) {
        return 'http'
      }
      return 'http' // 默认使用http协议
    },
    
    // 修改create方法，接收url参数用于格式和协议判断
    create(url) {
      const dom = this.$refs.container
      if (!dom) {
        console.error('Jessibuca -> container not found')
        return
      }
      
      // 处理URL，确保格式正确
      const processedUrl = this.processUrl(url)
      if (!processedUrl) {
        console.error('Jessibuca -> Invalid URL:', url)
        return
      }
      
      // 动态判断视频格式
      const isFlvFormat = processedUrl && (processedUrl.toLowerCase().endsWith('.flv') || processedUrl.includes('.flv?'))
      const isMp4Format = processedUrl && (processedUrl.toLowerCase().endsWith('.mp4') || processedUrl.includes('.mp4?'))
      
      // 动态判断协议类型
      const protocol = this.getProtocol(processedUrl)
      
      console.log('Jessibuca -> Video detection:', {
        originalUrl: url,
        processedUrl: processedUrl,
        protocol: protocol,
        isFlv: isFlvFormat,
        isMp4: isMp4Format
      })
      
      // 针对MP4文件的特殊处理：优先使用HTML5视频标签
      if (isMp4Format && protocol === 'http') {
        console.log('Jessibuca -> Using HTML5 video tag for MP4 playback')
        this.isUsingHtml5Video = true
        this.currentUrl = processedUrl
        return
      }
      
      this.isUsingHtml5Video = false
      
      // 根据不同格式和协议配置播放器
      const options = {
        container: dom,
        autoWasm: true,
        background: '',
        controlAutoHide: true,
        debug: true, // 开启调试模式
        decoder: '/jessibuca/decoder.js',
        forceNoOffscreen: false,
        hasAudio: typeof (this.hasAudio) === 'undefined' ? true : this.hasAudio,
        heartTimeout: 5,
        heartTimeoutReplay: true,
        heartTimeoutReplayTimes: 3,
        hiddenAutoPause: false,
        hotKey: true,
        isFlv: isFlvFormat, // 动态设置FLV模式
        isFullResize: false,
        isNotMute: this.isNotMute,
        isResize: true,
        keepScreenOn: true,
        loadingText: '请稍等, 视频加载中......',
        loadingTimeout: 20, // 增加加载超时时间
        loadingTimeoutReplay: true,
        loadingTimeoutReplayTimes: 2, // 减少重试次数
        openWebglAlignment: false,
        operateBtns: {
          fullscreen: true,
          screenshot: true,
          play: true,
          audio: true,
          record: false
        },
        recordType: 'mp4',
        rotate: 0,
        showBandwidth: true,
        supportDblclickFullscreen: true,
        timeout: 20, // 增加超时时间
        useMSE: isMp4Format ? true : (protocol === 'http'), // MP4文件强制使用MSE
        useWCS: false,
        useWebFullScreen: true,
        videoBuffer: isMp4Format ? 1.5 : 0.5, // MP4文件增加缓冲时间
        wasmDecodeErrorReplay: true,
        wcsUseVideoRender: true
      }
      
      console.log('Jessibuca -> Player options:', options)
      
      try {
        this.player = new window.Jessibuca({ ...options })
        
        const j = this.player
        const _this = this
        
        j.on('pause', function() {
          _this.playing = false
          console.log('Jessibuca -> Paused')
        })
        
        j.on('play', function() {
          _this.playing = true
          console.log('Jessibuca -> Playing')
        })
        
        j.on('fullscreen', function(msg) {
          _this.fullscreen = msg
        })
        
        j.on('mute', function(msg) {
          _this.isNotMute = !msg
        })
        
        j.on('performance', function(performance) {
          let show = '卡顿'
          if (performance === 2) {
            show = '非常流畅'
          } else if (performance === 1) {
            show = '流畅'
          }
          _this.performance = show
          console.log('Jessibuca -> Performance:', show)
        })
        
        j.on('kBps', function(kBps) {
          _this.kBps = Math.round(kBps)
        })
        
        j.on('videoInfo', function(msg) {
          console.log('Jessibuca -> Video info:', msg)
          _this.videoInfo = msg
        })
        
        j.on('audioInfo', function(msg) {
          console.log('Jessibuca -> Audio info:', msg)
        })
        
        j.on('error', function(msg) {
          console.error('Jessibuca -> Error:', msg)
          _this.playing = false
          _this.loaded = false
        })
        
        j.on('timeout', function(msg) {
          console.error('Jessibuca -> Timeout:', msg)
        })
        
        j.on('loadingTimeout', function(msg) {
          console.error('Jessibuca -> Loading timeout:', msg)
          // 对于MP4文件，如果jessibuca加载失败，尝试切换到HTML5视频标签
          if (isMp4Format && protocol === 'http') {
            console.log('Jessibuca -> Switching to HTML5 video for MP4 playback due to loading timeout')
            _this.destroy()
            _this.isUsingHtml5Video = true
            _this.currentUrl = processedUrl
            _this.playing = true
          }
        })
        
        j.on('delayTimeout', function(msg) {
          console.error('Jessibuca -> Delay timeout:', msg)
        })
        
        j.on('playToRenderTimes', function(msg) {
          console.log('Jessibuca -> Play to render times:', msg)
        })
        
      } catch (error) {
        console.error('Jessibuca -> Player initialization error:', error)
        // 初始化失败，尝试使用HTML5视频标签播放MP4文件
        if (isMp4Format && protocol === 'http') {
          console.log('Jessibuca -> Switching to HTML5 video for MP4 playback due to initialization error')
          this.isUsingHtml5Video = true
          this.currentUrl = processedUrl
          this.playing = true
        }
      }
    },
    
    // HTML5视频播放事件处理
    onHtml5VideoPlay() {
      this.playing = true
      this.loaded = true
      console.log('Jessibuca -> HTML5 video playing')
    },
    
    onHtml5VideoPause() {
      this.playing = false
      console.log('Jessibuca -> HTML5 video paused')
    },
    
    onHtml5VideoError(event) {
      console.error('Jessibuca -> HTML5 video error:', event)
      this.playing = false
      this.loaded = false
    },
    
    playBtnClick: function() {
      this.play(this.lastUrl || this.videoUrl)
    },
    
    play: function(url) {
      if (!url) {
        console.error('Jessibuca -> play error: url is empty')
        return
      }
      
      this.lastUrl = url
      
      // 处理URL，确保格式正确
      const processedUrl = this.processUrl(url)
      if (!processedUrl) {
        console.error('Jessibuca -> Invalid URL:', url)
        return
      }
      
      console.log('Jessibuca -> play url:', {
        originalUrl: url,
        processedUrl: processedUrl
      })
      
      // 防止重复播放相同URL
      if (this.player && this.currentUrl === processedUrl && !this.isUsingHtml5Video) {
        console.log('Jessibuca -> Same URL already playing, skipping')
        return
      }
      
      this.currentUrl = processedUrl
      this.isUsingHtml5Video = false // 重置为不使用HTML5视频
      
      if (this.player) {
        this.destroy()
      }
      
      // 传入处理后的URL创建播放器
      this.create(processedUrl)
      
      // 如果使用HTML5视频标签，不需要额外处理
      if (this.isUsingHtml5Video) {
        return
      }
      
      const instance = this.player
      if (!instance) {
        console.error('Jessibuca -> player instance not created')
        return
      }
      
      instance.on('play', () => {
        this.playing = true
        this.loaded = true
        this.quieting = !!(instance && instance.quieting)
        console.log('Jessibuca -> Player play event triggered')
      })
      
      try {
        if (instance.hasLoaded && instance.hasLoaded()) {
          console.log('Jessibuca -> Player already loaded, playing...')
          const p = instance.play(processedUrl)
          if (p && typeof p.catch === 'function') {
            p.catch(err => {
              console.error('Jessibuca -> play promise rejected:', err)
              this.handlePlayError(err)
            })
          }
        } else {
          console.log('Jessibuca -> Waiting for player to load...')
          instance.on('load', () => {
            try {
              console.log('Jessibuca -> Player loaded, playing...')
              const p2 = instance.play(processedUrl)
              if (p2 && typeof p2.catch === 'function') {
                p2.catch(err => {
                  console.error('Jessibuca -> play error(load):', err)
                  this.handlePlayError(err)
                })
              }
            } catch(err) {
              console.error('Jessibuca -> play error in load event:', err)
              this.handlePlayError(err)
            }
          })
        }
      } catch(err) {
        console.error('Jessibuca -> play error:', err)
        this.handlePlayError(err)
      }
    },
    
    handlePlayError: function(err) {
      console.error('Jessibuca -> Play error details:', err)
      this.playing = false
      this.loaded = false
      
      // 对于MP4文件，如果播放失败，尝试切换到HTML5视频标签
      if (this.currentUrl && this.currentUrl.toLowerCase().endsWith('.mp4') && this.getProtocol(this.currentUrl) === 'http') {
        console.log('Jessibuca -> Switching to HTML5 video for MP4 playback due to play error')
        this.destroy()
        this.isUsingHtml5Video = true
        this.playing = true
      }
    },
    
    pause: function() {
      if (this.isUsingHtml5Video && this.$refs.html5Video) {
        try { this.$refs.html5Video.pause() } catch(e) { console.debug('pause HTML5 video fail', e) }
      } else if (this.player) {
        try { this.player.pause() } catch(e) { console.debug('pause fail', e) }
      }
      this.playing = false
      this.err = ''
      this.performance = ''
    },
    
    screenshot: function() {
      if (this.player && !this.isUsingHtml5Video) {
        try { this.player.screenshot() } catch(e) { console.debug('screenshot fail', e) }
      }
    },
    
    mute: function() {
      if (this.isUsingHtml5Video && this.$refs.html5Video) {
        try { 
          this.$refs.html5Video.muted = true 
          this.isNotMute = false
        } catch(e) { console.debug('mute HTML5 video fail', e) }
      } else if (this.player) {
        try { this.player.mute() } catch(e) { console.debug('mute fail', e) }
      }
    },
    
    cancelMute: function() {
      if (this.isUsingHtml5Video && this.$refs.html5Video) {
        try { 
          this.$refs.html5Video.muted = false 
          this.isNotMute = true
        } catch(e) { console.debug('cancel mute HTML5 video fail', e) }
      } else if (this.player) {
        try { this.player.cancelMute() } catch(e) { console.debug('cancelMute fail', e) }
      }
    },
    
    destroy: function() {
      if (this.isUsingHtml5Video) {
        this.isUsingHtml5Video = false
        this.currentUrl = null
      } else if (this.player) {
        try { this.player.destroy() } catch(e) { console.debug('destroy instance fail', e) }
      }
      
      if (document.getElementById('buttonsBox') == null && this.$refs.container) {
        try { this.$refs.container.appendChild(this.btnDom) } catch(e) { console.debug('append buttons fail', e) }
      }
      
      this.player = null
      this.playing = false
      this.err = ''
      this.performance = ''
      this.currentUrl = null
    },
    
    fullscreenSwich: function() {
      const isFull = this.isFullscreen()
      
      if (this.isUsingHtml5Video && this.$refs.html5Video) {
        if (!isFull) {
          try {
            if (this.$refs.html5Video.requestFullscreen) {
              this.$refs.html5Video.requestFullscreen()
            } else if (this.$refs.html5Video.mozRequestFullScreen) {
              this.$refs.html5Video.mozRequestFullScreen()
            } else if (this.$refs.html5Video.webkitRequestFullscreen) {
              this.$refs.html5Video.webkitRequestFullscreen()
            } else if (this.$refs.html5Video.msRequestFullscreen) {
              this.$refs.html5Video.msRequestFullscreen()
            }
          } catch(e) { console.debug('setFullscreen for HTML5 video fail', e) }
        } else {
          try {
            if (document.exitFullscreen) {
              document.exitFullscreen()
            } else if (document.mozCancelFullScreen) {
              document.mozCancelFullScreen()
            } else if (document.webkitExitFullscreen) {
              document.webkitExitFullscreen()
            } else if (document.msExitFullscreen) {
              document.msExitFullscreen()
            }
          } catch(e) { console.debug('exitFullscreen for HTML5 video fail', e) }
        }
      } else if (this.player) {
        try { this.player.setFullscreen(!isFull) } catch(e) { console.debug('setFullscreen fail', e) }
      }
      
      this.fullscreen = !isFull
    },
    
    isFullscreen: function() {
      return document.fullscreenElement ||
        document.msFullscreenElement ||
        document.mozFullScreenElement ||
        document.webkitFullscreenElement || false
    },
    
    safePlay(url) {
      try {
        if (this.isUsingHtml5Video && this.$refs.html5Video) {
          this.$refs.html5Video.play().catch(err => console.debug('HTML5 video resume play rejected', err))
        } else {
          const instance = this.player
          if (!instance) {
            this.play(url)
            return
          }
          
          // 处理URL，确保格式正确
          const processedUrl = this.processUrl(url)
          if (!processedUrl) {
            console.error('Jessibuca -> Invalid URL in safePlay:', url)
            return
          }
          
          const p = instance.play(processedUrl)
          if (p && typeof p.catch === 'function') {
            p.catch(err => console.debug('resume play rejected', err))
          }
        }
      } catch (e) { 
        console.debug('safePlay error', e) 
      }
    }
  }
}
</script>

<style>
.buttons-box {
  width: 100%;
  height: 28px;
  background-color: rgba(43, 51, 63, 0.7);
  position: absolute;
  display: -webkit-box;
  display: -ms-flexbox;
  display: flex;
  left: 0;
  bottom: 0;
  user-select: none;
  z-index: 10;
}

.jessibuca-btn {
  width: 20px;
  color: rgb(255, 255, 255);
  line-height: 27px;
  margin: 0px 10px;
  padding: 0px 2px;
  cursor: pointer;
  text-align: center;
  font-size: 0.8rem !important;
}

.buttons-box-right {
  position: absolute;
  right: 0;
}
</style>