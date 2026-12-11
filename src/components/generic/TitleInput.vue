<template>
	<div class="title-input" :class="{ editing }">
		<v-text-field v-if="editing"
			ref="editInput"
			v-model="newTitle"
			:placeholder="placeholder || 'Name'"
			density="compact"
			hide-details
			autofocus
			@keydown.enter.prevent="save"
			@keydown.esc.prevent="cancel"
			@blur="save" />

		<template v-else>
			<button type="button" class="title-display"
				:title="isClickEdit ? 'Select' : 'Click to rename'"
				@click="selectOrEdit">
				<span class="text-truncate" :class="titleClass" :style="titleStyle">{{ title || placeholder || 'Untitled' }}</span>
				<v-icon v-if="!isClickEdit" icon="mdi-pencil-outline" size="14" class="pencil" />
			</button>
			<v-btn v-if="isClickEdit" icon="mdi-pencil-outline" size="x-small" variant="text" density="comfortable" title="Rename" class="rename-btn" @click.stop="edit" />
		</template>
	</div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
	title: String,
	titleClass: [String, Object, Array],
	titleStyle: Object,
	placeholder: String,
	isClickEdit: Boolean
})
const emit = defineEmits(['save', 'select', 'edit', 'cancel'])

const editing = ref(false)
const newTitle = ref('')

function edit() {
	newTitle.value = props.title
	editing.value = true
	emit('edit')
}

function save() {
	if (!editing.value) return
	if (newTitle.value && newTitle.value !== props.title) {
		emit('save', newTitle.value.trim())
	}
	editing.value = false
}

function cancel() {
	editing.value = false
	emit('cancel', props.title)
}

function selectOrEdit() {
	if (!props.isClickEdit) {
		edit()
		return
	}
	emit('select')
}
</script>

<style scoped>
.title-input {
	display: flex;
	align-items: center;
	gap: 2px;
	min-width: 0;
	flex: 1 1 auto;
}
.title-input.editing {
	min-width: 160px;
}

.title-display {
	display: inline-flex;
	align-items: center;
	gap: 6px;
	min-width: 0;
	max-width: 100%;
	padding: 4px 8px;
	margin-left: -8px;
	border-radius: 8px;
	font: inherit;
	color: inherit;
	text-align: left;
	cursor: pointer;
	transition: background-color 0.15s ease;
}
.title-display:hover {
	background: rgba(var(--v-theme-on-surface), 0.06);
}
.pencil {
	opacity: 0;
	transition: opacity 0.15s ease;
}
.title-display:hover .pencil {
	opacity: 0.6;
}
.rename-btn {
	opacity: 0;
	transition: opacity 0.15s ease;
}
.title-input:hover .rename-btn,
.rename-btn:focus-visible {
	opacity: 0.7;
}
</style>
