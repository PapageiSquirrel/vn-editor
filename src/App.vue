<template>
	<v-app>
		<v-app-bar flat height="64" class="app-bar">
			<div class="d-flex align-center ga-3 pl-4 brand">
				<div class="brand-mark"><v-icon icon="mdi-feather" size="20" /></div>
				<div class="d-none d-sm-block">
					<div class="brand-title">VN Editor</div>
					<div class="brand-sub">Visual novel studio</div>
				</div>
			</div>

			<v-spacer />

			<div v-if="storyState.current" class="current-story d-none d-md-flex align-center ga-2">
				<span class="vn-section-label">Story</span>
				<span class="font-story story-name">{{ storyState.current.name }}</span>
			</div>

			<v-spacer />

			<v-btn-toggle :model-value="mode" mandatory density="comfortable" rounded="lg" variant="outlined" divided class="mr-4 mode-toggle" color="primary">
				<v-btn value="editor" prepend-icon="mdi-pencil-outline" @click="goEditor">Editor</v-btn>
				<v-btn value="reader" prepend-icon="mdi-book-open-page-variant-outline" :disabled="!storyState.current" @click="goReader">Reader</v-btn>
			</v-btn-toggle>
		</v-app-bar>

		<v-navigation-drawer v-if="mode === 'editor'" v-model:rail="rail" permanent width="248" class="side-nav">
			<v-list nav density="comfortable" class="pt-3">
				<template v-for="group in navGroups" :key="group.id">
					<v-list-subheader v-if="!rail && group.label" class="vn-section-label mt-2">{{ group.label }}</v-list-subheader>
					<v-divider v-else-if="rail && group.label" class="my-2" />
					<v-list-item v-for="route in group.routes" :key="route.name"
						:to="{ name: route.name }"
						:prepend-icon="route.meta.icon"
						:title="route.meta.title"
						:disabled="route.meta.requiresStory && !storyState.current"
						color="primary"
						rounded="lg" />
				</template>
			</v-list>

			<template #append>
				<div v-if="!rail && !storyState.current" class="pa-4">
					<v-alert density="compact" variant="tonal" color="secondary" icon="mdi-information-outline" class="text-caption">
						Open a story to unlock its characters, traits and dialog tree.
					</v-alert>
				</div>
				<div class="pa-2 d-flex" :class="rail ? 'justify-center' : 'justify-end'">
					<v-btn :icon="rail ? 'mdi-chevron-right' : 'mdi-chevron-left'" variant="text" size="small" @click="rail = !rail" />
				</div>
			</template>
		</v-navigation-drawer>

		<v-main>
			<router-view v-slot="{ Component, route }">
				<v-fade-transition mode="out-in">
					<component :is="Component" :key="route.name" />
				</v-fade-transition>
			</router-view>
		</v-main>

		<v-snackbar v-model="notifier.show" :color="notifier.color" timeout="2500" location="bottom right" rounded="lg" variant="tonal" class="snack">
			<div class="d-flex align-center ga-2">
				<v-icon :icon="notifier.icon" />
				{{ notifier.text }}
			</div>
		</v-snackbar>
	</v-app>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { editorRoutes } from './router'
import { notifier, storyState } from './stores/story'

const route = useRoute()
const router = useRouter()
const rail = ref(false)
const lastEditorRoute = ref({ name: 'stories' })

const mode = computed(() => (route.meta.reader ? 'reader' : 'editor'))

const navGroups = [
	{ id: 'story', label: null, routes: editorRoutes.filter(r => r.meta.group === 'story') },
	{ id: 'elements', label: 'Story elements', routes: editorRoutes.filter(r => r.meta.group === 'elements') },
	{ id: 'writing', label: 'Writing', routes: editorRoutes.filter(r => r.meta.group === 'writing') }
]

router.afterEach(to => {
	if (!to.meta.reader) {
		lastEditorRoute.value = { name: to.name }
	}
})

function goEditor() {
	router.push(lastEditorRoute.value)
}

function goReader() {
	router.push({ name: 'reader' })
}
</script>

<style scoped>
.app-bar {
	background: rgba(19, 17, 27, 0.8) !important;
	backdrop-filter: blur(12px);
	border-bottom: 1px solid var(--vn-border);
}

.brand-mark {
	width: 36px;
	height: 36px;
	border-radius: 10px;
	display: grid;
	place-items: center;
	color: rgb(var(--v-theme-on-primary));
	background: linear-gradient(135deg, rgb(var(--v-theme-primary)), rgb(var(--v-theme-decisive)));
}

.brand-title {
	font-weight: 650;
	font-size: 0.95rem;
	line-height: 1.1;
}

.brand-sub {
	font-size: 0.72rem;
	color: rgba(var(--v-theme-on-surface), 0.55);
}

.story-name {
	font-size: 1.45rem;
	font-weight: 600;
}

.side-nav {
	background: rgba(28, 25, 39, 0.6) !important;
	border-right: 1px solid var(--vn-border) !important;
}
</style>
