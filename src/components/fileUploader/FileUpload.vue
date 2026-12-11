<template>
	<div class="file-upload">
		<v-avatar v-if="assetUrl" rounded="lg" size="36" class="thumb" title="Preview" @click="showPreview = true">
			<v-img :src="assetUrl" cover />
		</v-avatar>

		<v-file-input v-model="file"
			:label="uploadLabel"
			accept="image/*"
			density="compact"
			hide-details
			prepend-icon=""
			prepend-inner-icon="mdi-image-outline"
			truncate-length="18"
			class="file-field" />

		<v-btn icon="mdi-upload" size="small" variant="tonal" color="primary" :disabled="!selectedFile" :loading="uploading" title="Upload" @click="upload" />

		<PreviewModal v-model="showPreview" :assetUrl="assetUrl" />
	</div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { fileUploadService } from '../../services/FileUploadService.js'
import { notify } from '../../stores/story'
import PreviewModal from '../modal/PreviewModal.vue'

const props = defineProps({
	// Name the asset is uploaded as (the server adds the extension)
	initFileName: String,
	// Already uploaded file name, if any
	uploadedFileName: String,
	collection: String,
	uploadLabel: String
})
const emit = defineEmits(['upload'])

const file = ref(null)
const uploading = ref(false)
const showPreview = ref(false)
const uploadedName = ref(props.uploadedFileName || null)
const version = ref(0)

const fileType = computed(() => fileUploadService.getFileTypeByCollection(props.collection))
const selectedFile = computed(() => (Array.isArray(file.value) ? file.value[0] : file.value) || null)
const assetUrl = computed(() => uploadedName.value
	? `/assets/${fileType.value}/${uploadedName.value}?v=${version.value}`
	: '')

async function upload() {
	if (!selectedFile.value) return
	const formData = new FormData()
	formData.append('asset', selectedFile.value)
	uploading.value = true
	try {
		const res = await fileUploadService.upload(formData, props.initFileName, fileType.value)
		if (res) {
			uploadedName.value = res
			version.value++
			emit('upload', { fileUrl: selectedFile.value.name, fileName: res })
			file.value = null
			notify('Asset uploaded')
		}
	} catch (e) {
		notify('Upload failed (images up to 2 MB)', 'error')
	} finally {
		uploading.value = false
	}
}
</script>

<style scoped>
.file-upload {
	display: flex;
	align-items: center;
	gap: 8px;
}
.file-field {
	flex: 1 1 auto;
	min-width: 0;
}
.thumb {
	cursor: zoom-in;
	border: 1px solid var(--vn-border-strong);
	flex-shrink: 0;
}
</style>
