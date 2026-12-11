import { ref } from 'vue'
import { dataService } from '../services/DataService'
import { notify } from '../stores/story'

/**
 * Loads several collections at once (read only). Replaces the old DataLoader mixin.
 */
export function useStoryData(collections, params = null) {
	const datas = ref(null)
	const loaded = ref(false)

	function load() {
		loaded.value = false
		return Promise.all(collections.map(col => dataService.get(col, params, false)))
			.then(results => {
				datas.value = results
				loaded.value = true
				return results
			})
			.catch(() => {
				notify('Could not load the story data. Is the API server running?', 'error')
			})
	}

	load()

	return { datas, loaded, reload: load }
}
