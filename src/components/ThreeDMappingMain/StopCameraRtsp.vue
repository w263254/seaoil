<template>
	<div style="display: none"></div>
</template>

<script>
import { defineComponent, watch, onMounted } from 'vue'

export default defineComponent({
	name: 'StopCameraRtsp',
	props: {
		cameraName: {
			type: String,
			required: true
		},
		postUrl: {
			type: String,
			default: () => (process.env.VUE_APP_RTSP_URL_STOP_POST || '/api/rtsp')
		},
		auto: {
			type: Boolean,
			default: true
		}
	},
	emits: ['success', 'error', 'done'],
	setup(props, { emit }) {
		const request = async () => {
			if (!props.cameraName) {
				emit('error', new Error('cameraName is empty'))
				emit('done')
				return
			}
			try {
				const res = await fetch(props.postUrl, {
					method: 'POST',
					headers: {
						'Content-Type': 'application/json'
					},
					body: JSON.stringify({ subtask_id: props.cameraName })
				})
				if (!res.ok) {
					throw new Error(`HTTP ${res.status}`)
				}
				const data = await res.json().catch(() => ({}))
				emit('success', data)
			} catch (err) {
				emit('error', err)
			} finally {
				emit('done')
			}
		}

		onMounted(() => {
			if (props.auto) {
				request()
			}
		})

		watch(() => props.cameraName, (val, oldVal) => {
			if (props.auto && val && val !== oldVal) {
				request()
			}
		})

		return { request }
	}
})
</script>
