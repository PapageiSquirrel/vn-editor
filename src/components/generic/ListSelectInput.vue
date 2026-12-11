<template>
	<div class="list-select">
		<div class="vn-section-label mb-2">{{ listTitle }}</div>

		<div v-for="(el, index) in elements" :key="index" class="select-row">
			<v-select v-model="el[elKey]" :items="itemsList(index)" density="compact" hide-details class="row-select" />
			<div class="row-slot">
				<slot :element="el" :index="index" />
			</div>
			<v-btn icon="mdi-close" size="x-small" variant="text" :title="`Remove ${elType}`" @click="elements.splice(index, 1)" />
		</div>

		<v-select v-if="!areAllSelected"
			:model-value="null"
			:items="itemsList(null)"
			:placeholder="elLabel"
			:no-data-text="`No ${elType}s defined for this story`"
			prepend-inner-icon="mdi-plus"
			density="compact"
			variant="plain"
			hide-details
			class="add-select"
			@update:model-value="addElement" />
	</div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
	elements: Array,
	elType: String,
	elKey: String,
	elLabel: String,
	elList: { type: Array, default: () => [] },
	isUnique: Boolean
})

const listTitle = computed(() => props.elType.charAt(0).toUpperCase() + props.elType.slice(1) + 's')
const areAllSelected = computed(() => props.isUnique && props.elList.length > 0 && props.elements.length >= props.elList.length)

function itemsList(index) {
	if (!props.isUnique) {
		return props.elList
	}
	const alreadySelected = props.elements.map(e => e[props.elKey])
	if (index != null) {
		alreadySelected.splice(index, 1)
	}
	return props.elList.filter(e => !alreadySelected.includes(e))
}

function addElement(value) {
	if (value == null) return
	props.elements.push({ [props.elKey]: value })
}
</script>

<style scoped>
.select-row {
	display: flex;
	align-items: center;
	gap: 8px;
	margin-bottom: 6px;
}
.row-select {
	flex: 0 0 38%;
}
.row-slot {
	flex: 1 1 auto;
	min-width: 0;
}
.add-select {
	opacity: 0.75;
}
.add-select:hover {
	opacity: 1;
}
</style>
