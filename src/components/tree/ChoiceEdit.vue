<template>
	<div class="editor">
		<div class="vn-section-label mb-2">Options</div>

		<div v-for="(option, i) in options" :key="option.id" class="option-row">
			<span class="option-number">{{ i + 1 }}</span>
			<v-text-field v-model="option.title" placeholder="What the player can answer" density="compact" hide-details class="flex-2-1" />
			<v-select v-model="option.traitChange" :items="traitNames" placeholder="Trait" density="compact" hide-details clearable class="flex-1-1" />
			<v-text-field v-model.number="option.traitValue" type="number" placeholder="±" density="compact" hide-details class="value" />
			<v-btn icon="mdi-close" size="x-small" variant="text" :disabled="options.length < 2" @click="options.splice(i, 1)" />
		</div>

		<v-btn size="small" variant="text" prepend-icon="mdi-plus" class="mt-1" @click="addOption">Add option</v-btn>

		<div class="d-flex align-center flex-wrap ga-2 mt-2">
			<v-switch v-model="isDecisive" color="decisive" density="compact" hide-details inset>
				<template #label>
					<span>Decisive choice</span>
					<v-tooltip text="Each option opens its own branch in the dialog tree" location="top">
						<template #activator="{ props: tip }"><v-icon v-bind="tip" icon="mdi-help-circle-outline" size="16" class="ml-1 opacity-60" /></template>
					</v-tooltip>
				</template>
			</v-switch>
			<v-spacer />
			<v-btn variant="text" size="small" @click="emit('cancel')">Cancel</v-btn>
			<v-btn color="primary" variant="flat" size="small" prepend-icon="mdi-check" :disabled="!isValid" @click="save">Save choice</v-btn>
		</div>
	</div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { interactionService, INTERACTION_TYPE } from '../../services/InteractionService.js'
import { useStoryElements } from '../../composables/useStoryElements'

const props = defineProps({
	interactionIndex: Number
})
const emit = defineEmits(['addChoice', 'cancel'])

const newOption = {
	title: '',
	traitChange: '',
	traitValue: null,
	jumpToIndex: -1
}

const { traits } = useStoryElements()
const traitNames = computed(() => traits.value.map(t => t.name))

const isDecisive = ref(false)
const options = ref([])

const isValid = computed(() => options.value.length > 0 && options.value.every(o => o.title && o.title.trim()))

function addOption() {
	options.value.push(interactionService.adapters[INTERACTION_TYPE.OPTION].create(newOption))
}

function save() {
	emit('addChoice', {
		index: props.interactionIndex,
		choice: {
			options: options.value,
			isDecisive: isDecisive.value
		}
	})
}

addOption()
</script>

<style scoped>
.editor {
	padding: 14px;
	border-radius: 14px;
	border: 1px solid rgba(var(--v-theme-secondary), 0.35);
	background: rgba(var(--v-theme-secondary), 0.05);
}
.option-row {
	display: flex;
	align-items: center;
	gap: 8px;
	margin-bottom: 8px;
}
.option-number {
	width: 22px;
	height: 22px;
	flex-shrink: 0;
	display: grid;
	place-items: center;
	border-radius: 50%;
	font-size: 0.72rem;
	font-weight: 700;
	background: rgba(var(--v-theme-secondary), 0.2);
	color: rgb(var(--v-theme-secondary));
}
.value {
	max-width: 90px;
}
</style>
