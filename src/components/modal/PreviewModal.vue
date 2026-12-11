<template>
	<v-dialog :model-value="modelValue" max-width="720" @update:model-value="emit('update:modelValue', $event)">
		<v-card class="vn-card">
			<v-img :src="assetUrl" max-height="70vh" contain class="bg-black" />
			<v-card-actions>
				<span class="text-caption text-medium-emphasis ml-2 text-truncate">{{ fileLabel }}</span>
				<v-spacer />
				<v-btn variant="text" @click="emit('update:modelValue', false)">Close</v-btn>
			</v-card-actions>
		</v-card>
	</v-dialog>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
	modelValue: Boolean,
	assetUrl: String
})
const emit = defineEmits(['update:modelValue'])

const fileLabel = computed(() => (props.assetUrl || '').split('?')[0].split('/').pop())
</script>
