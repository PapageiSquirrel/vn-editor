<template>
	<div class="insert" :class="{ persistent, editing: isEditing }">
		<div v-if="!isEditing" class="insert-zone">
			<div class="insert-line" />
			<div class="insert-actions">
				<v-btn size="x-small" variant="tonal" color="primary" prepend-icon="mdi-message-text-outline" @click="open('DialogEdit')">Dialog</v-btn>
				<v-btn size="x-small" variant="tonal" color="secondary" prepend-icon="mdi-format-list-bulleted" @click="open('ChoiceEdit')">Choice</v-btn>
			</div>
			<div class="insert-line" />
		</div>

		<component :is="editors[currentComponent]" v-else
			:interactionIndex="interactionIndex"
			@addChoice="onAddChoice"
			@addDialog="onAddDialog"
			@cancel="isEditing = false" />
	</div>
</template>

<script setup>
import { ref } from 'vue'
import ChoiceEdit from './ChoiceEdit.vue'
import DialogEdit from './DialogEdit.vue'

defineProps({
	interactionIndex: Number,
	// Always show the buttons (used after the last line)
	persistent: Boolean
})
const emit = defineEmits(['newInteraction', 'addChoice', 'addDialog'])

const editors = { ChoiceEdit, DialogEdit }
const isEditing = ref(false)
const currentComponent = ref('DialogEdit')

function open(component) {
	currentComponent.value = component
	isEditing.value = true
	emit('newInteraction')
}

function onAddChoice(event) {
	emit('addChoice', event)
	isEditing.value = false
}

function onAddDialog(event) {
	emit('addDialog', event)
	isEditing.value = false
}
</script>

<style scoped>
.insert-zone {
	display: flex;
	align-items: center;
	gap: 8px;
	height: 10px;
	overflow: hidden;
	opacity: 0;
	transition: height 0.15s ease, opacity 0.15s ease;
}
.insert:hover .insert-zone,
.insert.persistent .insert-zone {
	height: 36px;
	opacity: 1;
}
.insert.persistent .insert-zone {
	margin-top: 8px;
}
.insert-line {
	flex: 1;
	height: 1px;
	background: var(--vn-border-strong);
}
.insert-actions {
	display: flex;
	gap: 6px;
}
.insert.editing {
	margin: 8px 0;
}
</style>
