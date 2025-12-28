export async function stopCameraRtsp(postUrl, cameraName) {
	if (!cameraName) {
		throw new Error('cameraName is empty')
	}
	const url = postUrl || (process.env.VUE_APP_RTSP_URL_STOP_POST || '/api/rtsp')
	const res = await fetch(url, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ subtask_id: cameraName })
	})
	if (!res.ok) {
		throw new Error(`HTTP ${res.status}`)
	}
	try {
		return await res.json()
	} catch (e) {
		return {}
	}
}
