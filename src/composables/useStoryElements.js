import { ref } from 'vue'
import { dataService } from '../services/DataService'

/**
 * Characters, traits and events of the current story (from the session cache when possible).
 */
export function useStoryElements() {
	const characters = ref([])
	const traits = ref([])
	const triggers = ref([])

	const load = (collection, target) =>
		dataService.get(collection, null, true)
			.then(res => { target.value = res || [] })
			.catch(() => { target.value = [] })

	load('characters', characters)
	load('traits', traits)
	load('triggers', triggers)

	function characterByName(name) {
		return characters.value.find(c => c.name === name)
	}

	return { characters, traits, triggers, characterByName }
}
