<template>
	<div>
		<PageHeader title="Events" subtitle="Story events that dialog tree sections can trigger." icon="mdi-calendar-star">
			<Toolbox :nbUndos="history.length" :dirty="dirty" :saving="saving" @toolUndo="undo" @toolSave="save()" />
		</PageHeader>

		<v-container fluid class="px-8 pb-12">
			<div v-if="!loaded" class="d-flex justify-center pa-12"><v-progress-circular indeterminate color="primary" /></div>

			<v-card v-else class="vn-card events-card">
				<v-card-text>
					<ListInput :elements="triggers" elType="event" elKey="name" />
				</v-card-text>
			</v-card>
		</v-container>
	</div>
</template>

<script setup>
import { computed } from 'vue'
import { useCollection } from '../../composables/useCollection'

import PageHeader from '../generic/PageHeader.vue'
import ListInput from '../generic/ListInput.vue'
import Toolbox from '../generic/Toolbox.vue'

const { data, loaded, history, dirty, saving, undo, save } = useCollection('triggers', { keepCache: true, clearCache: true, label: 'events' })

const triggers = computed(() => data.value || [])
</script>

<style scoped>
.events-card {
	max-width: 720px;
}
</style>
