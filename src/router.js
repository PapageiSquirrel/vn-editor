import { createRouter, createWebHashHistory } from 'vue-router'
import { storyState } from './stores/story'

export const editorRoutes = [
	{ path: '/stories', name: 'stories', component: () => import('./components/NavHistory.vue'),
		meta: { title: 'Stories', icon: 'mdi-bookshelf', group: 'story' } },
	{ path: '/characters', name: 'characters', component: () => import('./components/storyElements/NavCharacter.vue'),
		meta: { title: 'Characters', icon: 'mdi-account-multiple-outline', group: 'elements', requiresStory: true } },
	{ path: '/traits', name: 'traits', component: () => import('./components/storyElements/NavTrait.vue'),
		meta: { title: 'Traits', icon: 'mdi-brain', group: 'elements', requiresStory: true } },
	{ path: '/locations', name: 'locations', component: () => import('./components/storyElements/NavLocation.vue'),
		meta: { title: 'Locations', icon: 'mdi-map-outline', group: 'elements', requiresStory: true } },
	{ path: '/events', name: 'events', component: () => import('./components/storyElements/NavTrigger.vue'),
		meta: { title: 'Events', icon: 'mdi-calendar-star', group: 'elements', requiresStory: true } },
	{ path: '/tree', name: 'tree', component: () => import('./components/NavTree.vue'),
		meta: { title: 'Dialog tree', icon: 'mdi-source-branch', group: 'writing', requiresStory: true } }
]

const router = createRouter({
	history: createWebHashHistory(),
	routes: [
		{ path: '/', redirect: '/stories' },
		...editorRoutes,
		{ path: '/reader', name: 'reader', component: () => import('./components/reader/StoryCanvas.vue'),
			meta: { title: 'Reader', reader: true, requiresStory: true } },
		{ path: '/:pathMatch(.*)*', redirect: '/stories' }
	]
})

router.beforeEach(to => {
	if (to.meta.requiresStory && !storyState.current) {
		return { name: 'stories' }
	}
})

export default router
