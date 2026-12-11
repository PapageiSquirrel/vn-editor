<template>
	<div>
		<PageHeader title="Stories" subtitle="Pick the story you want to work on, or start a new one." icon="mdi-bookshelf">
			<Toolbox light addLabel="New story" :dirty="dirty" :saving="saving" @toolAdd="add" @toolSave="save()" />
		</PageHeader>

		<v-container fluid class="px-8 pb-12">
			<div v-if="!loaded" class="d-flex justify-center pa-12">
				<v-progress-circular indeterminate color="primary" />
			</div>

			<v-row v-else>
				<v-col v-for="hist in histories" :key="hist.id" cols="12" lg="6" xxl="4">
					<v-card class="vn-card story-card h-100 d-flex flex-column" :class="{ 'is-selected': isSelectedStory(hist) }">
						<div class="story-banner" :style="bannerStyle(hist)">
							<v-chip v-if="isSelectedStory(hist)" size="small" color="primary" variant="flat" prepend-icon="mdi-check" class="current-chip">Current story</v-chip>
						</div>

						<v-card-item class="pt-4">
							<TitleInput :title="hist.name" titleClass="font-story story-title" @save="hist.name = $event" />
						</v-card-item>

						<v-card-text class="flex-grow-1">
							<v-textarea v-model="hist.description" rows="2" auto-grow variant="plain" hide-details placeholder="What is this story about?" class="description" />

							<div class="stats mt-4">
								<div v-for="stat in stats(hist.id)" :key="stat.label" class="stat">
									<v-icon :icon="stat.icon" size="18" class="stat-icon" />
									<div>
										<div class="stat-value">{{ stat.items.length }}</div>
										<div class="stat-label">{{ stat.label }}</div>
									</div>
								</div>
							</div>

							<div v-if="storyCharacters(hist.id).length" class="d-flex flex-wrap ga-2 mt-4">
								<v-chip v-for="c in storyCharacters(hist.id)" :key="c.id" size="small" variant="tonal">
									<template #prepend>
										<span class="char-dot" :style="{ background: c.color }" />
									</template>
									{{ c.name }}
								</v-chip>
							</div>
						</v-card-text>

						<v-card-actions class="px-4 pb-4">
							<v-btn :variant="isSelectedStory(hist) ? 'tonal' : 'flat'" color="primary" :prepend-icon="isSelectedStory(hist) ? 'mdi-check' : 'mdi-book-open-variant'"
								:disabled="!datasLoaded" @click="select(hist)">
								{{ isSelectedStory(hist) ? 'Selected' : 'Open story' }}
							</v-btn>
							<v-btn v-if="isSelectedStory(hist)" variant="text" append-icon="mdi-arrow-right" :to="{ name: 'tree' }">Dialog tree</v-btn>
							<v-spacer />
							<ConfirmButton title="Delete story" :message="`Delete “${hist.name}”? Save afterwards to make it permanent.`" @confirm="remove(hist)" />
						</v-card-actions>
					</v-card>
				</v-col>

				<v-col v-if="failed" cols="12">
					<div class="vn-empty">
						<v-icon icon="mdi-lan-disconnect" size="40" class="mb-2" color="error" />
						<div>Can't reach the API server. Start it with <code>npm run dev</code> (or <code>npm run serve:api</code>).</div>
					</div>
				</v-col>
				<v-col v-else-if="!histories || !histories.length" cols="12">
					<div class="vn-empty">
						<v-icon icon="mdi-book-plus-outline" size="40" class="mb-2" />
						<div>No story yet. Create your first one with <b>New story</b>.</div>
					</div>
				</v-col>
			</v-row>
		</v-container>
	</div>
</template>

<script setup>
import { computed } from 'vue'
import { cacheService, CACHE_TYPE, CACHE_KEY } from '../services/CacheService.js'
import { PARAMETER } from '../services/DataService.js'
import { setCurrentStory, storyState, notify } from '../stores/story'
import { useCollection } from '../composables/useCollection'
import { useStoryData } from '../composables/useStoryData'

import PageHeader from './generic/PageHeader.vue'
import TitleInput from './generic/TitleInput.vue'
import Toolbox from './generic/Toolbox.vue'
import ConfirmButton from './generic/ConfirmButton.vue'

const { data, loaded, failed, dirty, saving, add, remove, save } = useCollection('histories', { label: 'stories' })
const { datas, loaded: datasLoaded } = useStoryData(['characters', 'locations', 'traits', 'triggers'], PARAMETER.ALL)

const histories = computed(() => data.value)
const byStory = (i, storyId) => (datas.value && datas.value[i] && datas.value[i][storyId]) || []

const storyCharacters = id => byStory(0, id)
const storyLocations = id => byStory(1, id)
const storyTraits = id => byStory(2, id)
const storyTriggers = id => byStory(3, id)

function stats(id) {
	return [
		{ label: 'Characters', icon: 'mdi-account-multiple-outline', items: storyCharacters(id) },
		{ label: 'Traits', icon: 'mdi-brain', items: storyTraits(id) },
		{ label: 'Locations', icon: 'mdi-map-outline', items: storyLocations(id) },
		{ label: 'Events', icon: 'mdi-calendar-star', items: storyTriggers(id) }
	]
}

const isSelectedStory = hist => !!storyState.current && storyState.current.id === hist.id

function bannerStyle(hist) {
	const hue = (hist.id * 67) % 360
	return {
		background: `linear-gradient(120deg, hsla(${hue}, 60%, 55%, 0.35), hsla(${(hue + 50) % 360}, 70%, 60%, 0.15) 60%, transparent), rgba(255,255,255,0.02)`
	}
}

function select(hist) {
	try {
		cacheService.clearCache(CACHE_TYPE.APP)
		cacheService.addToMultipleCache([CACHE_TYPE.APP, CACHE_TYPE.SESSION], CACHE_KEY.HISTORY_IDENTIFIER, parseInt(hist.id, 10))
		cacheService.addToCache(CACHE_TYPE.SESSION, CACHE_KEY.STORY, JSON.stringify(hist))
		cacheService.addToCache(CACHE_TYPE.SESSION, CACHE_KEY.STORY_CHARACTERS, JSON.stringify(storyCharacters(hist.id)))
		cacheService.addToCache(CACHE_TYPE.SESSION, CACHE_KEY.STORY_LOCATIONS, JSON.stringify(storyLocations(hist.id)))
		cacheService.addToCache(CACHE_TYPE.SESSION, CACHE_KEY.STORY_TRAITS, JSON.stringify(storyTraits(hist.id)))
		cacheService.addToCache(CACHE_TYPE.SESSION, CACHE_KEY.STORY_TRIGGERS, JSON.stringify(storyTriggers(hist.id)))
	} catch (e) {
		console.error(e)
	}
	setCurrentStory(hist)
	notify(`“${hist.name}” is now the current story`, 'info')
}
</script>

<style scoped>
.story-card {
	overflow: hidden;
}
.story-banner {
	height: 72px;
	position: relative;
	border-bottom: 1px solid var(--vn-border);
}
.current-chip {
	position: absolute;
	top: 14px;
	right: 14px;
}
:deep(.story-title) {
	font-size: 1.7rem;
	font-weight: 600;
}
.description :deep(textarea) {
	color: rgba(var(--v-theme-on-surface), 0.75);
	line-height: 1.5;
}
.stats {
	display: grid;
	grid-template-columns: repeat(4, 1fr);
	gap: 8px;
}
.stat {
	display: flex;
	align-items: center;
	gap: 10px;
	padding: 10px 12px;
	border-radius: 12px;
	background: rgba(var(--v-theme-on-surface), 0.04);
	border: 1px solid var(--vn-border);
}
.stat-icon {
	color: rgb(var(--v-theme-secondary));
}
.stat-value {
	font-weight: 650;
	font-size: 1.05rem;
	line-height: 1;
}
.stat-label {
	font-size: 0.72rem;
	color: rgba(var(--v-theme-on-surface), 0.55);
}
.char-dot {
	display: inline-block;
	width: 8px;
	height: 8px;
	border-radius: 50%;
	margin-right: 6px;
}
@media (max-width: 700px) {
	.stats {
		grid-template-columns: repeat(2, 1fr);
	}
}
</style>
