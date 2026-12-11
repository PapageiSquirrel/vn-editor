<template>
	<div class="toolbox">
		<slot />

		<v-btn v-if="!light" variant="text" prepend-icon="mdi-undo" :disabled="!nbUndos" @click="emit('toolUndo')">
			Undo
			<v-badge v-if="nbUndos" :content="nbUndos" inline color="secondary" class="ml-1" />
		</v-btn>

		<v-btn v-if="addLabel" variant="tonal" prepend-icon="mdi-plus" @click="emit('toolAdd')">{{ addLabel }}</v-btn>

		<v-btn color="primary" variant="flat" prepend-icon="mdi-content-save-outline" :loading="saving" @click="emit('toolSave')">
			Save
			<span v-if="dirty" class="dirty-dot" title="Unsaved changes" />
		</v-btn>
	</div>
</template>

<script setup>
import { onBeforeUnmount, onMounted } from 'vue'

defineProps({
	nbUndos: { type: Number, default: 0 },
	light: Boolean,
	addLabel: String,
	dirty: Boolean,
	saving: Boolean
})
const emit = defineEmits(['toolAdd', 'toolUndo', 'toolSave'])

// Ctrl/Cmd + S saves the current screen
function onKeydown(e) {
	if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
		e.preventDefault()
		emit('toolSave')
	}
}
onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<style scoped>
.toolbox {
	display: flex;
	align-items: center;
	gap: 8px;
	flex-wrap: wrap;
}

.dirty-dot {
	width: 8px;
	height: 8px;
	margin-left: 8px;
	border-radius: 50%;
	background: rgb(var(--v-theme-decisive));
	box-shadow: 0 0 0 2px rgb(var(--v-theme-primary));
}
</style>
