<template>
	<v-dialog v-model="open" max-width="400">
		<template #activator="{ props: activator }">
			<v-btn v-bind="activator" :icon="icon" :size="size" variant="text" :title="title" class="confirm-btn" @click.stop />
		</template>

		<v-card class="vn-card pa-2">
			<v-card-title class="d-flex align-center ga-2">
				<v-icon icon="mdi-alert-outline" color="error" /> {{ title }}
			</v-card-title>
			<v-card-text>{{ message }}</v-card-text>
			<v-card-actions>
				<v-spacer />
				<v-btn variant="text" @click="open = false">Cancel</v-btn>
				<v-btn color="error" variant="flat" @click="confirm">{{ confirmLabel }}</v-btn>
			</v-card-actions>
		</v-card>
	</v-dialog>
</template>

<script setup>
import { ref } from 'vue'

defineProps({
	icon: { type: String, default: 'mdi-trash-can-outline' },
	size: { type: String, default: 'small' },
	title: { type: String, default: 'Delete' },
	message: { type: String, default: 'This cannot be undone once saved.' },
	confirmLabel: { type: String, default: 'Delete' }
})
const emit = defineEmits(['confirm'])
const open = ref(false)

function confirm() {
	open.value = false
	emit('confirm')
}
</script>

<style scoped>
.confirm-btn:hover {
	color: rgb(var(--v-theme-error));
}
</style>
