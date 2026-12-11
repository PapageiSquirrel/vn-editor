<template>
	<section class="script-node" :class="{ decisive: node.isDecisive, nested }">
		<header class="node-header">
			<v-icon v-if="node.isDecisive" icon="mdi-call-split" color="decisive" size="20" />
			<v-icon v-else-if="node.isOption" icon="mdi-arrow-right-bottom" size="20" class="opacity-60" />
			<h2 class="font-story node-title">{{ node.title }}</h2>
			<v-chip v-if="node.isOption && node.traitChange" size="x-small" variant="tonal" color="secondary">
				{{ formatSigned(node.traitValue) }} {{ node.traitChange }}
			</v-chip>
		</header>

		<template v-for="(interaction, index) in simpleInteractions" :key="interaction.value.id">
			<InteractionEdit :interactionIndex="index" @addDialog="onAddDialog" @addChoice="onAddChoice" />

			<DialogEdit v-if="interaction.type === 'dialog' && editIndex === index"
				:defaultCharacter="interaction.value.character"
				:defaultMood="interaction.value.mood"
				:defaultText="interaction.value.text"
				@addDialog="onEditDialog($event, index)"
				@cancel="editIndex = -1" />

			<div v-else-if="interaction.type === 'dialog'" class="line" @dblclick="editIndex = index">
				<ReorderingButtons :index="index" :length="simpleInteractions.length" class="line-reorder" @reorder="onReorder($event, index)" />
				<div class="line-body">
					<div class="speaker" :style="{ color: speakerColor(interaction.value.character) }">
						{{ interaction.value.character || 'Narrator' }}
						<span v-if="interaction.value.mood" class="mood">· {{ interaction.value.mood }}</span>
					</div>
					<div class="text">{{ interaction.value.text }}</div>
				</div>
				<div class="line-actions">
					<v-btn icon="mdi-pencil-outline" size="x-small" variant="text" title="Edit" @click="editIndex = index" />
					<v-btn icon="mdi-close" size="x-small" variant="text" title="Delete" @click="removeInteraction(index)" />
				</div>
			</div>

			<div v-else-if="interaction.type === 'choice'" class="line choice">
				<ReorderingButtons :index="index" :length="simpleInteractions.length" class="line-reorder" @reorder="onReorder($event, index)" />
				<div class="line-body">
					<div class="speaker text-secondary"><v-icon icon="mdi-format-list-bulleted" size="14" /> Choice</div>
					<div v-for="option in interaction.value.options" :key="option.id" class="option">
						<v-icon icon="mdi-chevron-right" size="16" />
						{{ option.title }}
						<span v-if="option.traitChange" class="text-medium-emphasis">({{ formatSigned(option.traitValue) }} {{ option.traitChange }})</span>
					</div>
				</div>
				<div class="line-actions">
					<v-btn icon="mdi-close" size="x-small" variant="text" title="Delete" @click="removeInteraction(index)" />
				</div>
			</div>
		</template>

		<InteractionEdit v-if="!node.isDecisive"
			:interactionIndex="simpleInteractions.length"
			persistent
			@addDialog="onAddDialog"
			@addChoice="onAddChoice" />
		<p v-else-if="!simpleInteractions.length && !node.children.length" class="text-caption text-medium-emphasis ma-2">
			This section holds the options of a decisive choice.
		</p>

		<div v-if="node.children.length" class="node-children">
			<NodeDialogs v-for="childNode in node.children" :key="childNode.id" :node="childNode" nested />
		</div>
	</section>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useStoryElements } from '../../composables/useStoryElements'

import InteractionEdit from './InteractionEdit.vue'
import DialogEdit from './DialogEdit.vue'
import ReorderingButtons from '../generic/ReorderingButtons.vue'

const props = defineProps({
	node: Object,
	nested: Boolean
})

const { characterByName } = useStoryElements()
const editIndex = ref(-1)

const isDecisiveChoice = interaction => interaction.type === 'choice' && interaction.value.isDecisive

// Decisive choices become sub-sections, so they are not listed with the dialogs
const simpleInteractions = computed(() => props.node.interactions.filter(i => !isDecisiveChoice(i)))

// Position in node.interactions of the n-th listed interaction
function realIndex(simpleIndex) {
	const list = simpleInteractions.value
	if (simpleIndex < list.length) {
		return props.node.interactions.indexOf(list[simpleIndex])
	}
	if (!list.length) {
		return 0
	}
	return props.node.interactions.indexOf(list[list.length - 1]) + 1
}

function speakerColor(name) {
	const character = characterByName(name)
	return character ? character.color : undefined
}

const formatSigned = value => (Math.sign(value) !== -1 ? '+' : '') + value

function onAddDialog(event) {
	props.node.addDialog(realIndex(event.index), event.dialog.character, event.dialog.mood, event.dialog.text)
	editIndex.value = -1
}

function onAddChoice(event) {
	let sectionIndex = -1
	if (event.choice.isDecisive) {
		sectionIndex = props.node.interactions.filter(i => isDecisiveChoice(i)).length
		props.node.addChildAtIndex(sectionIndex, event.choice.options)
	}
	const index = event.choice.isDecisive ? props.node.interactions.length : realIndex(event.index)
	props.node.addChoice(index, event.choice.options, sectionIndex, event.choice.isDecisive)
	editIndex.value = -1
}

function onEditDialog(event, index) {
	props.node.editDialog(realIndex(index), event.dialog.character, event.dialog.mood, event.dialog.text)
	editIndex.value = -1
}

function removeInteraction(index) {
	props.node.removeDialog(realIndex(index))
	editIndex.value = -1
}

function onReorder(newIndex, oldIndex) {
	const from = realIndex(oldIndex)
	const to = realIndex(newIndex)
	const interactions = props.node.interactions
	interactions.splice(to, 0, interactions.splice(from, 1)[0])
}
</script>

<style scoped>
.script-node.nested {
	margin-top: 20px;
	padding-left: 16px;
	border-left: 2px solid var(--vn-border-strong);
}
.script-node.nested.decisive {
	border-left-color: rgba(var(--v-theme-decisive), 0.6);
}

.node-header {
	display: flex;
	align-items: center;
	gap: 8px;
	margin-bottom: 4px;
}
.node-title {
	font-size: 1.45rem;
	font-weight: 600;
	line-height: 1.2;
}
.decisive > .node-header .node-title {
	color: rgb(var(--v-theme-decisive));
}

.line {
	display: flex;
	align-items: flex-start;
	gap: 6px;
	padding: 8px 6px 8px 0;
	border-radius: 12px;
	transition: background-color 0.15s ease;
}
.line:hover {
	background: rgba(var(--v-theme-on-surface), 0.04);
}
.line-reorder,
.line-actions {
	opacity: 0;
	transition: opacity 0.15s ease;
}
.line:hover .line-reorder,
.line:hover .line-actions {
	opacity: 1;
}
.line-actions {
	display: flex;
	flex-shrink: 0;
}
.line-body {
	flex: 1 1 auto;
	min-width: 0;
}
.speaker {
	font-size: 0.75rem;
	font-weight: 700;
	letter-spacing: 0.06em;
	text-transform: uppercase;
}
.mood {
	font-weight: 500;
	text-transform: none;
	letter-spacing: 0;
	color: rgba(var(--v-theme-on-surface), 0.5);
}
.text {
	font-size: 0.98rem;
	line-height: 1.55;
	white-space: pre-line;
}
.choice .line-body {
	padding: 8px 12px;
	border-radius: 10px;
	background: rgba(var(--v-theme-secondary), 0.08);
	border: 1px solid rgba(var(--v-theme-secondary), 0.25);
}
.option {
	display: flex;
	align-items: center;
	gap: 4px;
	font-size: 0.92rem;
	padding: 2px 0;
}
</style>
