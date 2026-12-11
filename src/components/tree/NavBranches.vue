<template>
	<div class="branch" :class="{ selected: isNodeSelected, decisive: node.isDecisive }" :style="{ '--branch-color': branchColor }">
		<div class="branch-card">
			<div class="branch-head">
				<ReorderingButtons v-if="branchLength > 1" :index="nodeIndex" :length="branchLength" @reorder="onReorder" />

				<NodeHead class="flex-grow-1"
					:node="node"
					:traits="traitNames"
					:isSelected="isNodeSelected"
					:isDeleteAllowed="isDeleteAllowed"
					@onNodeSelection="selectNode([])"
					@onNodeDelete="emit('onNodeDelete', node.index)" />

				<v-btn icon size="small" variant="text" :color="detailsCount ? 'secondary' : undefined"
					title="Conditions & events" @click="showDetails = !showDetails">
					<v-icon icon="mdi-tune" />
					<span v-if="detailsCount" class="details-count">{{ detailsCount }}</span>
				</v-btn>
			</div>

			<v-textarea v-model="node.description" rows="1" auto-grow variant="plain" density="compact" hide-details placeholder="Describe this section…" class="description" />

			<v-expand-transition>
				<div v-show="showDetails" class="details">
					<NodeCondition :conditions="node.conditions" />
					<ListSelectInput :elements="node.triggers" elType="event" elKey="name" elLabel="Trigger an event…" :elList="triggerNames" isUnique class="mt-3" />
				</div>
			</v-expand-transition>

			<div class="branch-foot">
				<v-btn v-if="node.hasChildren()" size="small" variant="text" :prepend-icon="isOpen ? 'mdi-chevron-down' : 'mdi-chevron-right'" @click="isOpen = !isOpen">
					{{ node.getNumberOfChildren() }} sub-section{{ node.getNumberOfChildren() > 1 ? 's' : '' }}
				</v-btn>
				<v-btn v-else size="small" variant="text" prepend-icon="mdi-plus" @click="addChild">Add sub-section</v-btn>
			</div>
		</div>

		<div v-if="isOpen && node.hasChildren()" class="children">
			<NavBranches v-for="(childNode, childIndex) in node.children" :key="childNode.id"
				:nodeIndex="childIndex"
				:node="childNode"
				:branchLength="node.children.length"
				:depth="depth + 1"
				:nodeSelected="nodeSelected"
				@onNodeSelection="selectNode($event)"
				@onNodeDelete="node.removeChild($event)"
				@onReorder="reorderChildren($event)" />

			<button type="button" class="add-child" @click="addChild">
				<v-icon icon="mdi-plus" size="16" /> Add sub-section
			</button>
		</div>
	</div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useStoryElements } from '../../composables/useStoryElements'

import NodeHead from './node/NodeHead.vue'
import NodeCondition from './node/NodeCondition.vue'
import ReorderingButtons from '../generic/ReorderingButtons.vue'
import ListSelectInput from '../generic/ListSelectInput.vue'

const props = defineProps({
	nodeIndex: Number,
	node: Object,
	branchLength: Number,
	nodeSelected: Object,
	depth: Number
})
const emit = defineEmits(['onNodeSelection', 'onReorder', 'onNodeDelete'])

const DEPTH_COLORS = ['#f0a875', '#a396ff', '#7cc4f0', '#6fcf97', '#f2c94c']

const { traits, triggers } = useStoryElements()
const traitNames = computed(() => traits.value.map(t => t.name))
const triggerNames = computed(() => triggers.value.map(t => t.name))

const isOpen = ref(props.depth === 0)
const showDetails = ref(false)

const branchColor = computed(() => (props.node.isDecisive ? 'rgb(var(--v-theme-decisive))' : DEPTH_COLORS[props.depth % DEPTH_COLORS.length]))
const isNodeSelected = computed(() => !!props.nodeSelected && props.node.id === props.nodeSelected.id)
const detailsCount = computed(() => props.node.conditions.length + props.node.triggers.length)
const isDeleteAllowed = computed(() => props.depth > 0 && !props.node.hasChildren() && !isNodeSelected.value && !props.node.isDecisive)

function selectNode(indexes) {
	indexes.splice(0, 0, props.node.index)
	emit('onNodeSelection', indexes)
}

function addChild() {
	props.node.addChild()
	isOpen.value = true
}

function reorderChildren(event) {
	props.node.children.splice(event.next, 0, props.node.children.splice(event.previous, 1)[0])
}

function onReorder(index) {
	emit('onReorder', { previous: props.nodeIndex, next: index })
}
</script>

<style scoped>
.branch-card {
	position: relative;
	padding: 10px 12px 6px 16px;
	border-radius: 14px;
	border: 1px solid var(--vn-border);
	background: rgba(var(--v-theme-surface-bright), 0.55);
	transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.branch-card::before {
	content: '';
	position: absolute;
	left: 0;
	top: 10px;
	bottom: 10px;
	width: 3px;
	border-radius: 0 3px 3px 0;
	background: var(--branch-color);
}
.branch.selected > .branch-card {
	border-color: rgba(240, 168, 117, 0.7);
	box-shadow: var(--vn-glow);
}
.branch.decisive > .branch-card {
	background: color-mix(in srgb, rgb(var(--v-theme-decisive)) 9%, rgb(var(--v-theme-surface-bright)));
}

.branch-head {
	display: flex;
	align-items: center;
	gap: 4px;
}

.details-count {
	position: absolute;
	top: 2px;
	right: 0;
	min-width: 16px;
	height: 16px;
	padding: 0 4px;
	border-radius: 8px;
	font-size: 0.65rem;
	font-weight: 700;
	line-height: 16px;
	background: rgb(var(--v-theme-secondary));
	color: rgb(var(--v-theme-on-secondary));
}
.description :deep(textarea) {
	font-size: 0.875rem;
	color: rgba(var(--v-theme-on-surface), 0.65);
	padding-top: 0;
}

.details {
	padding: 12px 0 4px;
	border-top: 1px dashed var(--vn-border);
	margin-top: 6px;
}

.branch-foot {
	margin-left: -8px;
}

.children {
	position: relative;
	margin: 8px 0 0 18px;
	padding-left: 14px;
	display: flex;
	flex-direction: column;
	gap: 8px;
	border-left: 1px solid var(--vn-border-strong);
}

.add-child {
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 6px;
	padding: 8px;
	border-radius: 12px;
	border: 1px dashed var(--vn-border-strong);
	font-size: 0.85rem;
	color: rgba(var(--v-theme-on-surface), 0.6);
	transition: all 0.15s ease;
}
.add-child:hover {
	color: rgb(var(--v-theme-primary));
	border-color: rgba(var(--v-theme-primary), 0.6);
	background: rgba(var(--v-theme-primary), 0.05);
}
</style>
