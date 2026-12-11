<template>
	<div class="reorder">
		<v-btn icon="mdi-chevron-up" size="x-small" variant="text" density="comfortable" :disabled="!canGoUp" title="Move up" @click.stop="emit('reorder', index - 1)" />
		<v-btn icon="mdi-chevron-down" size="x-small" variant="text" density="comfortable" :disabled="!canGoDown" title="Move down" @click.stop="emit('reorder', index + 1)" />
	</div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
	index: Number,
	length: Number
})
const emit = defineEmits(['reorder'])

const canGoUp = computed(() => props.index > 0)
const canGoDown = computed(() => props.index < props.length - 1)
</script>

<style scoped>
.reorder {
	display: flex;
	flex-direction: column;
	align-items: center;
}
.reorder :deep(.v-btn--disabled) {
	opacity: 0.2;
}
</style>
