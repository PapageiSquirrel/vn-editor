<template>
	<div class="editor">
		<div class="d-flex ga-2">
			<v-select v-model="character" :items="characters" item-title="name" item-value="name" label="Character" density="compact" hide-details clearable
				no-data-text="No character in this story yet" class="flex-1-1">
				<template #prepend-inner>
					<span v-if="characterColor" class="dot" :style="{ background: characterColor }" />
				</template>
			</v-select>
			<v-select v-model="mood" :items="moods" :disabled="!character" item-title="type" item-value="type" label="Mood" density="compact" hide-details clearable class="flex-1-1" />
		</div>

		<v-textarea ref="textInput" v-model="text" label="Line" rows="2" auto-grow hide-details class="mt-3" @keydown.ctrl.enter.prevent="save" @keydown.meta.enter.prevent="save" />

		<div class="d-flex align-center mt-2">
			<span class="text-caption text-medium-emphasis">Ctrl + Enter to save</span>
			<v-spacer />
			<v-btn variant="text" size="small" @click="emit('cancel')">Cancel</v-btn>
			<v-btn color="primary" variant="flat" size="small" prepend-icon="mdi-check" :disabled="!text" @click="save">Save line</v-btn>
		</div>
	</div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useStoryElements } from '../../composables/useStoryElements'

const props = defineProps({
	defaultCharacter: String,
	defaultMood: String,
	defaultText: String,
	interactionIndex: Number
})
const emit = defineEmits(['addDialog', 'cancel'])

const { characters } = useStoryElements()

const character = ref(props.defaultCharacter || null)
const mood = ref(props.defaultMood || null)
const text = ref(props.defaultText || '')

const characterColor = computed(() => {
	const c = characters.value.find(ch => ch.name === character.value)
	return c && c.color
})

const moods = computed(() => {
	const c = characters.value.find(ch => ch.name === character.value)
	return (c && c.moods) || []
})

watch(character, (value, previous) => {
	if (value !== previous) mood.value = null
})

const textInput = ref(null)
onMounted(() => textInput.value && textInput.value.focus())

function save() {
	if (!text.value) return
	emit('addDialog', {
		index: props.interactionIndex,
		dialog: {
			character: character.value || '',
			mood: mood.value || '',
			text: text.value
		}
	})
}
</script>

<style scoped>
.editor {
	padding: 14px;
	border-radius: 14px;
	border: 1px solid rgba(var(--v-theme-primary), 0.35);
	background: rgba(var(--v-theme-primary), 0.05);
}
.dot {
	width: 10px;
	height: 10px;
	border-radius: 50%;
	margin-right: 4px;
}
</style>
