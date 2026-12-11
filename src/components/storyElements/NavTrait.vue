<template>
	<div>
		<PageHeader title="Traits" subtitle="Personality scales the player's choices move up and down." icon="mdi-brain">
			<Toolbox addLabel="New trait" :nbUndos="history.length" :dirty="dirty" :saving="saving"
				@toolAdd="add" @toolUndo="undo" @toolSave="save()" />
		</PageHeader>

		<v-container fluid class="px-8 pb-12">
			<div v-if="!loaded" class="d-flex justify-center pa-12"><v-progress-circular indeterminate color="primary" /></div>

			<v-row v-else>
				<v-col v-for="trait in traits" :key="trait.id" cols="12" md="6" xl="4">
					<v-card class="vn-card h-100">
						<v-card-item>
							<template #prepend>
								<v-avatar size="44" rounded="lg" color="secondary" variant="tonal"><v-icon icon="mdi-tune-vertical" /></v-avatar>
							</template>
							<TitleInput :title="trait.name" titleClass="trait-name" @save="trait.name = $event" />
							<template #append>
								<ConfirmButton title="Delete trait" :message="`Delete ${trait.name}?`" @confirm="remove(trait)" />
							</template>
						</v-card-item>

						<v-card-text>
							<div v-if="trait.steps.length > 1" class="scale mb-4">
								<div v-for="step in sortedSteps(trait)" :key="step.name" class="scale-step" :style="stepStyle(trait, step)">
									<span class="text-truncate">{{ step.name }}</span>
								</div>
							</div>

							<ListInput :elements="trait.steps" elType="step" elKey="name">
								<template #default="{ element }">
									<v-text-field v-model.number="element.value" type="number" density="compact" hide-details label="Value" class="value-field" />
								</template>
							</ListInput>
						</v-card-text>
					</v-card>
				</v-col>

				<v-col v-if="!traits || !traits.length" cols="12">
					<div class="vn-empty">
						<v-icon icon="mdi-brain" size="40" class="mb-2" />
						<div>No trait yet. Add one with <b>New trait</b>.</div>
					</div>
				</v-col>
			</v-row>
		</v-container>
	</div>
</template>

<script setup>
import { computed } from 'vue'
import { useCollection } from '../../composables/useCollection'

import PageHeader from '../generic/PageHeader.vue'
import TitleInput from '../generic/TitleInput.vue'
import ListInput from '../generic/ListInput.vue'
import Toolbox from '../generic/Toolbox.vue'
import ConfirmButton from '../generic/ConfirmButton.vue'

const { data, loaded, history, dirty, saving, add, remove, undo, save } = useCollection('traits', {
	keepCache: true,
	clearCache: true,
	// Steps are kept from the highest value to the lowest
	beforeSave: traits => traits.forEach(t => t.steps.sort((a, b) => b.value - a.value))
})

const traits = computed(() => data.value)

const sortedSteps = trait => trait.steps.slice().sort((a, b) => Number(a.value) - Number(b.value))

function stepStyle(trait, step) {
	const values = trait.steps.map(s => Number(s.value) || 0)
	const min = Math.min(...values)
	const max = Math.max(...values)
	const t = max === min ? 0.5 : ((Number(step.value) || 0) - min) / (max - min)
	// From lavender (low) to peach (high)
	return { background: `color-mix(in srgb, rgb(var(--v-theme-primary)) ${Math.round(t * 100)}%, rgb(var(--v-theme-secondary)))` }
}
</script>

<style scoped>
:deep(.trait-name) {
	font-size: 1.15rem;
	font-weight: 600;
}
.scale {
	display: flex;
	gap: 3px;
	border-radius: 10px;
	overflow: hidden;
}
.scale-step {
	flex: 1 1 0;
	min-width: 0;
	padding: 6px 8px;
	font-size: 0.72rem;
	font-weight: 600;
	color: rgba(0, 0, 0, 0.75);
	text-align: center;
}
.value-field {
	max-width: 140px;
	margin-left: auto;
}
</style>
