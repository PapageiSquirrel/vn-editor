<template>
	<div>
		<PageHeader title="Locations" subtitle="Places where scenes happen, with their background images." icon="mdi-map-outline">
			<Toolbox addLabel="New location" :nbUndos="history.length" :dirty="dirty" :saving="saving"
				@toolAdd="add" @toolUndo="undo" @toolSave="save()" />
		</PageHeader>

		<v-container fluid class="px-8 pb-12">
			<div v-if="!loaded" class="d-flex justify-center pa-12"><v-progress-circular indeterminate color="primary" /></div>

			<v-row v-else>
				<v-col v-for="location in locations" :key="location.id" cols="12" lg="6">
					<v-card class="vn-card h-100">
						<v-card-item>
							<template #prepend>
								<v-avatar size="44" rounded="lg" color="secondary" variant="tonal"><v-icon icon="mdi-map-marker-outline" /></v-avatar>
							</template>
							<TitleInput :title="location.name" titleClass="loc-name" @save="location.name = $event" />
							<template #append>
								<ConfirmButton title="Delete location" :message="`Delete ${location.name}?`" @confirm="remove(location)" />
							</template>
						</v-card-item>

						<v-card-text>
							<v-textarea v-model="location.description" label="Description" rows="2" auto-grow class="mb-4" hide-details />

							<ListInput :elements="location.places" elType="place" elKey="name">
								<template #default="{ element }">
									<FileUpload :initFileName="assetName(location, element)"
										:uploadedFileName="element.fileName"
										:collection="collection"
										uploadLabel="Background"
										@upload="onAssetUpload($event, element)" />
								</template>
							</ListInput>
						</v-card-text>
					</v-card>
				</v-col>

				<v-col v-if="!locations || !locations.length" cols="12">
					<div class="vn-empty">
						<v-icon icon="mdi-map-plus" size="40" class="mb-2" />
						<div>No location yet. Add one with <b>New location</b>.</div>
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
import FileUpload from '../fileUploader/FileUpload.vue'

const collection = 'locations'
const { data, loaded, history, dirty, saving, add, remove, undo, save } = useCollection(collection, { keepCache: true, clearCache: true })

const locations = computed(() => data.value)

function assetName(location, place) {
	return `${location.name}_${place.name}`.replace(/\s+/g, '_')
}

function onAssetUpload(event, place) {
	place.backgroundImageUrl = event.fileUrl
	place.fileName = event.fileName
}
</script>

<style scoped>
:deep(.loc-name) {
	font-size: 1.15rem;
	font-weight: 600;
}
</style>
