<template>
	<div class="tree-page">
		<PageHeader title="Dialog tree" :subtitle="subtitle" icon="mdi-source-branch">
			<v-btn-toggle v-model="panels" multiple mandatory density="comfortable" variant="outlined" divided rounded="lg" color="secondary">
				<v-btn value="tree" prepend-icon="mdi-file-tree-outline">Tree</v-btn>
				<v-btn value="dialogs" prepend-icon="mdi-script-text-outline">Script</v-btn>
			</v-btn-toggle>
			<v-divider vertical class="mx-1" />
			<Toolbox :nbUndos="history.length" :dirty="dirty" :saving="saving" @toolUndo="undo" @toolSave="save()" />
		</PageHeader>

		<div v-if="!loaded || !tree" class="d-flex justify-center pa-12"><v-progress-circular indeterminate color="primary" /></div>

		<div v-else class="tree-layout" :class="{ split: showTree && showDialogs }">
			<section v-show="showTree" class="panel">
				<div class="panel-title vn-section-label">Structure</div>
				<NavBranches
					:nodeIndex="0"
					:node="tree.trunk"
					:branchLength="1"
					:depth="0"
					:nodeSelected="currentNode"
					@onNodeSelection="cursorUpdate($event)" />
			</section>

			<section v-show="showDialogs" class="panel">
				<div class="panel-title d-flex align-center">
					<v-breadcrumbs :items="breadcrumbs" density="compact" class="pa-0">
						<template #divider><v-icon icon="mdi-chevron-right" size="16" /></template>
						<template #title="{ item }">
							<button type="button" class="crumb" :class="{ current: item.isLast }" @click="goToDepth(item.depth)">{{ item.title }}</button>
						</template>
					</v-breadcrumbs>
				</div>
				<NodeDialogs :node="currentNode" :key="currentNode.id" />
			</section>
		</div>
	</div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useCollection } from '../composables/useCollection'

import PageHeader from './generic/PageHeader.vue'
import Toolbox from './generic/Toolbox.vue'
import NavBranches from './tree/NavBranches.vue'
import NodeDialogs from './tree/NodeDialogs.vue'

const { data, loaded, history, dirty, saving, undo, save } = useCollection('trees', {
	label: 'dialog tree',
	ignoreKeys: ['cursor'],
	// A story without a tree starts with an empty one
	onLoaded: ({ data, add }) => { if (!data.value) add() },
	afterRevive: (tree, previous) => { tree.cursor = previous ? previous.cursor.slice() : [] }
})

const panels = ref(['tree', 'dialogs'])
const showTree = computed(() => panels.value.includes('tree'))
const showDialogs = computed(() => panels.value.includes('dialogs'))

const tree = computed(() => data.value)
const currentNode = computed(() => tree.value && (tree.value.getCurrentNode() || tree.value.trunk))

const breadcrumbs = computed(() => {
	if (!tree.value) return []
	const recap = tree.value.getRecap()
	return recap.map((title, depth) => ({ title, depth, isLast: depth === recap.length - 1 }))
})

const subtitle = computed(() => 'Click a section title to write its dialogs.')

function cursorUpdate(indexes) {
	// remove trunk from indexes
	indexes.splice(0, 1)
	tree.value.cursor = indexes
}

function goToDepth(depth) {
	tree.value.cursor = tree.value.cursor.slice(0, depth)
}
</script>

<style scoped>
.tree-layout {
	display: grid;
	grid-template-columns: 1fr;
	gap: 20px;
	padding: 0 32px 32px;
}
.tree-layout.split {
	grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
}

.panel {
	min-width: 0;
	max-height: calc(100vh - 64px - 110px);
	overflow-y: auto;
	padding: 16px;
	border-radius: 20px;
	border: 1px solid var(--vn-border);
	background: rgba(var(--v-theme-surface), 0.5);
}

.panel-title {
	margin-bottom: 12px;
	min-height: 24px;
}

.crumb {
	font: inherit;
	color: rgba(var(--v-theme-on-surface), 0.6);
	padding: 2px 6px;
	border-radius: 6px;
}
.crumb:hover {
	background: rgba(var(--v-theme-on-surface), 0.06);
	color: rgb(var(--v-theme-on-surface));
}
.crumb.current {
	color: rgb(var(--v-theme-primary));
	font-weight: 600;
}

@media (max-width: 1100px) {
	.tree-layout.split {
		grid-template-columns: 1fr;
	}
}
</style>
