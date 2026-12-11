<template>
	<div class="list-input">
		<div class="vn-section-label mb-2">{{ listTitle }}</div>

		<div class="list-box">
			<div v-for="(el, index) in elements" :key="index" class="list-row">
				<TitleInput :title="el[elKey]" class="row-title" @save="el[elKey] = $event" />
				<div class="row-slot">
					<slot :element="el" :index="index" />
				</div>
				<v-btn icon="mdi-close" size="x-small" variant="text" class="row-delete" :title="`Remove ${elType}`" @click="elements.splice(index, 1)" />
			</div>

			<div class="list-row add-row">
				<v-icon icon="mdi-plus" size="18" class="add-icon" />
				<input v-model="newElement" class="add-input" :placeholder="`Add ${/^[aeiou]/i.test(elType) ? 'an' : 'a'} ${elType}…`" @keydown.enter.prevent="addElement" @blur="addElement">
			</div>
		</div>
	</div>
</template>

<script setup>
import { computed, ref } from 'vue'
import TitleInput from './TitleInput.vue'

const props = defineProps({
	elements: Array,
	elType: String,
	elKey: String
})

const newElement = ref('')

const listTitle = computed(() => props.elType.charAt(0).toUpperCase() + props.elType.slice(1) + 's')

function addElement() {
	const value = newElement.value.trim()
	if (!value) return
	props.elements.push({ [props.elKey]: value })
	newElement.value = ''
}
</script>

<style scoped>
.list-box {
	border: 1px solid var(--vn-border);
	border-radius: 12px;
	overflow: hidden;
	background: rgba(var(--v-theme-background), 0.35);
}

.list-row {
	display: flex;
	align-items: center;
	gap: 8px;
	min-height: 44px;
	padding: 4px 6px 4px 16px;
	border-bottom: 1px solid var(--vn-border);
}
.list-row:last-child {
	border-bottom: none;
}

.row-title {
	flex: 0 1 34%;
	font-weight: 500;
}
.row-slot {
	flex: 1 1 auto;
	min-width: 0;
}
.row-delete {
	opacity: 0.45;
}
.list-row:hover .row-delete {
	opacity: 1;
}

.add-row {
	color: rgba(var(--v-theme-on-surface), 0.55);
}
.add-input {
	flex: 1;
	height: 36px;
	outline: none;
	color: rgb(var(--v-theme-on-surface));
}
.add-input::placeholder {
	color: rgba(var(--v-theme-on-surface), 0.45);
}
</style>
