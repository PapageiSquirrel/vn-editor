<template>
	<ListSelectInput :elements="conditions" elType="condition" elKey="trait" elLabel="Add a condition on a trait…" :elList="traitNames" isUnique>
		<template #default="{ element }">
			<v-slider v-if="getSteps(element.trait).length > 1"
				:model-value="stepIndex(element)"
				:ticks="tickLabels(element.trait)"
				:max="getSteps(element.trait).length - 1"
				:step="1"
				show-ticks="always"
				tick-size="3"
				color="secondary"
				hide-details
				class="condition-slider"
				@update:model-value="setStepValue(element, $event)" />
			<span v-else class="text-caption text-medium-emphasis">This trait has no steps yet.</span>
		</template>
	</ListSelectInput>
</template>

<script setup>
import { computed } from 'vue'
import { useStoryElements } from '../../../composables/useStoryElements'
import ListSelectInput from '../../generic/ListSelectInput.vue'

defineProps({
	conditions: Array
})

const { traits } = useStoryElements()
const traitNames = computed(() => traits.value.map(t => t.name))

// Steps from the lowest value to the highest
function getSteps(traitSelected) {
	const trait = traits.value.find(t => t.name === traitSelected)
	return trait ? trait.steps.slice().reverse() : []
}

function tickLabels(trait) {
	return getSteps(trait).reduce((ticks, step, i) => ({ ...ticks, [i]: step.name }), {})
}

function stepIndex(condition) {
	const index = getSteps(condition.trait).findIndex(s => String(s.value) === String(condition.value))
	return index === -1 ? 0 : index
}

function setStepValue(condition, index) {
	const step = getSteps(condition.trait)[index]
	if (step) {
		condition.value = step.value
	}
}
</script>

<style scoped>
.condition-slider {
	padding: 0 12px 18px;
}
.condition-slider :deep(.v-slider-track__tick-label) {
	font-size: 0.68rem;
	white-space: nowrap;
}
</style>
