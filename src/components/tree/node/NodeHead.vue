<template>
	<div class="node-head">
		<div class="d-flex align-center ga-2 min-w-0">
			<v-icon :icon="typeIcon" size="18" class="type-icon" />
			<TitleInput :title="node.title" :isClickEdit="true" titleClass="node-title" @save="node.title = $event" @select="emit('onNodeSelection')" />
			<v-chip v-if="node.isDecisive" size="x-small" color="decisive" variant="tonal" class="flex-shrink-0">Decisive</v-chip>
			<v-chip v-if="dialogCount" size="x-small" variant="tonal" prepend-icon="mdi-message-text-outline" class="flex-shrink-0">{{ dialogCount }}</v-chip>
			<v-spacer />
			<ConfirmButton v-if="isDeleteAllowed" size="x-small" title="Delete section" :message="`Delete the section “${node.title}”?`" @confirm="emit('onNodeDelete')" />
		</div>

		<div v-if="node.isOption" class="option-row">
			<v-select v-model="node.traitChange" :items="traits" placeholder="Trait to change" density="compact" hide-details prepend-inner-icon="mdi-brain" />
			<v-text-field v-model="node.traitValue" type="number" density="compact" hide-details placeholder="±" class="value" />
		</div>
	</div>
</template>

<script setup>
import { computed } from 'vue'
import TitleInput from '../../generic/TitleInput.vue'
import ConfirmButton from '../../generic/ConfirmButton.vue'

const props = defineProps({
	node: Object,
	traits: Array,
	isSelected: Boolean,
	isDeleteAllowed: Boolean
})
const emit = defineEmits(['onNodeSelection', 'onNodeDelete'])

const typeIcon = computed(() => {
	if (props.node.isDecisive) return 'mdi-call-split'
	if (props.node.isOption) return 'mdi-arrow-right-bottom'
	return 'mdi-text-box-outline'
})

const dialogCount = computed(() => props.node.interactions.length)
</script>

<style scoped>
.node-head {
	min-width: 0;
}
.type-icon {
	opacity: 0.6;
	flex-shrink: 0;
}
:deep(.node-title) {
	font-weight: 600;
	font-size: 0.98rem;
}
.option-row {
	display: flex;
	gap: 8px;
	margin: 6px 0 2px 26px;
}
.value {
	max-width: 96px;
}
</style>
