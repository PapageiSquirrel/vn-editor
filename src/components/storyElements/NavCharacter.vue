<template>
	<div>
		<PageHeader title="Characters" subtitle="Who speaks in this story, their colour and their moods." icon="mdi-account-multiple-outline">
			<Toolbox addLabel="New character" :nbUndos="history.length" :dirty="dirty" :saving="saving"
				@toolAdd="add" @toolUndo="undo" @toolSave="save()" />
		</PageHeader>

		<v-container fluid class="px-8 pb-12">
			<div v-if="!loaded" class="d-flex justify-center pa-12"><v-progress-circular indeterminate color="primary" /></div>

			<v-row v-else>
				<v-col v-for="char in characters" :key="char.id" cols="12" lg="6">
					<v-card class="vn-card h-100">
						<div class="char-accent" :style="{ background: char.color }" />
						<v-card-item>
							<template #prepend>
								<v-menu :close-on-content-click="false" location="bottom start">
									<template #activator="{ props: menu }">
										<v-avatar v-bind="menu" size="48" class="char-avatar" :style="{ background: char.color }" title="Change colour">
											<span class="initial">{{ (char.name || '?').charAt(0) }}</span>
										</v-avatar>
									</template>
									<v-color-picker v-model="char.color" mode="hex" :modes="['hex']" show-swatches swatches-max-height="120" />
								</v-menu>
							</template>
							<TitleInput :title="char.name" titleClass="char-name" @save="char.name = $event" />
							<template #append>
								<ConfirmButton title="Delete character" :message="`Delete ${char.name}?`" @confirm="remove(char)" />
							</template>
						</v-card-item>

						<v-card-text>
							<v-textarea v-model="char.description" label="Description" rows="2" auto-grow class="mb-4" hide-details />

							<ListInput :elements="char.moods" elType="mood" elKey="type">
								<template #default="{ element }">
									<FileUpload :initFileName="assetName(char, element)"
										:uploadedFileName="element.fileName"
										:collection="collection"
										uploadLabel="Mood image"
										@upload="onAssetUpload($event, element)" />
								</template>
							</ListInput>
						</v-card-text>
					</v-card>
				</v-col>

				<v-col v-if="!characters || !characters.length" cols="12">
					<div class="vn-empty">
						<v-icon icon="mdi-account-plus-outline" size="40" class="mb-2" />
						<div>No character yet. Add one with <b>New character</b>.</div>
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

const collection = 'characters'
const { data, loaded, history, dirty, saving, add, remove, undo, save } = useCollection(collection, { keepCache: true, clearCache: true })

const characters = computed(() => data.value)

function assetName(char, mood) {
	return `${char.name}_${mood.type}`.replace(/\s+/g, '_')
}

function onAssetUpload(event, mood) {
	mood.fileUrl = event.fileUrl
	mood.fileName = event.fileName
}
</script>

<style scoped>
.char-accent {
	height: 4px;
}
.char-avatar {
	cursor: pointer;
	box-shadow: inset 0 0 0 2px rgba(0, 0, 0, 0.2);
}
.initial {
	font-family: var(--vn-font-story);
	font-size: 1.6rem;
	font-weight: 600;
	color: rgba(0, 0, 0, 0.7);
}
:deep(.char-name) {
	font-size: 1.15rem;
	font-weight: 600;
}
</style>
