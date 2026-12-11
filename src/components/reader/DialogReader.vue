<template>
	<div class="stage" @click="showNextInteraction">
		<div class="top-bar">
			<v-chip v-if="traitsSummary" size="small" variant="flat" class="glass-chip">{{ traitsSummary }}</v-chip>
			<v-spacer />
			<v-btn size="small" variant="flat" class="glass-btn" prepend-icon="mdi-restart" @click.stop="emit('restart')">Restart</v-btn>
		</div>

		<transition name="portrait-left">
			<div v-if="mainCharacter" class="portrait left" :class="{ speaking: lastSpeaker === mainCharacter.name }">
				<img :src="portraitFor(mainCharacter, mainMood, fallbackLeft)" :alt="mainCharacter.name">
				<div class="plate" :style="{ '--char-color': mainCharacter.color }">{{ mainCharacter.name }}</div>
			</div>
		</transition>

		<transition name="portrait-right" mode="out-in">
			<div v-if="otherCharacter" :key="otherCharacter.name" class="portrait right" :class="{ speaking: lastSpeaker === otherCharacter.name }">
				<img :src="portraitFor(otherCharacter, otherMood, fallbackRight)" :alt="otherCharacter.name">
				<div class="plate" :style="{ '--char-color': otherCharacter.color }">{{ otherCharacter.name }}</div>
			</div>
		</transition>

		<div class="dialog-panel">
			<div v-if="!loaded" class="d-flex justify-center pa-8"><v-progress-circular indeterminate color="primary" /></div>

			<template v-else>
				<div ref="historyBox" class="history">
					<transition-group name="line">
						<div v-for="(d, index) in interactionHistory" :key="index" class="bubble-row"
							:class="isMain(d) ? 'main' : 'other'">
							<div class="bubble" :class="{ latest: index === interactionHistory.length - 1 }" :style="{ '--char-color': colorOf(d.character) }">
								<div class="bubble-name">{{ d.character || 'Narrator' }}</div>
								<div class="bubble-text">{{ d.text }}</div>
							</div>
						</div>
					</transition-group>

					<div v-if="!interactionHistory.length && !ended" class="hint-start font-story">Click anywhere to begin</div>
				</div>

				<transition name="choices">
					<div v-if="isChoiceNeeded" class="choices">
						<button v-for="(option, index) in choiceOptions" :key="option.id" type="button" class="choice" @click.stop="makeAChoice(index, option)">
							<v-icon icon="mdi-chevron-right" size="18" /> {{ option.title }}
						</button>
					</div>
				</transition>

				<div v-if="ended" class="the-end">
					<div class="font-story end-title">The end</div>
					<v-btn variant="tonal" color="primary" prepend-icon="mdi-restart" @click.stop="emit('restart')">Read again</v-btn>
				</div>
				<div v-else-if="!isChoiceNeeded && interactionHistory.length" class="continue">
					<v-icon icon="mdi-chevron-double-down" size="18" />
				</div>
			</template>
		</div>
	</div>
</template>

<script setup>
import { computed, nextTick, ref } from 'vue'
import { useStoryData } from '../../composables/useStoryData'
import fallbackLeft from '../../assets/characters/Selaris.jpeg'
import fallbackRight from '../../assets/characters/Lunesis.jpeg'

const emit = defineEmits(['restart'])

const { datas, loaded } = useStoryData(['trees', 'characters', 'traits'])

const interactionCursor = ref(0)
const interactionHistory = ref([])
const ended = ref(false)
const historyBox = ref(null)
const personality = ref({})

const tree = computed(() => datas.value && datas.value[0])
const characters = computed(() => (datas.value && datas.value[1]) || [])
const traits = computed(() => (datas.value && datas.value[2]) || [])

const treeNode = computed(() => tree.value && tree.value.getCurrentNode())
const interactions = computed(() => treeNode.value && treeNode.value.interactions)
const currentInteraction = computed(() => interactions.value && interactions.value[interactionCursor.value])
const isChoiceNeeded = computed(() => !!currentInteraction.value && currentInteraction.value.type === 'choice')
const choiceOptions = computed(() => (isChoiceNeeded.value ? currentInteraction.value.value.options : []))

const mainCharacter = computed(() => characters.value[0])
const lastSpeaker = computed(() => {
	const last = interactionHistory.value[interactionHistory.value.length - 1]
	return last && last.character
})
const lastLineOf = name => [...interactionHistory.value].reverse().find(d => d.character === name)
const otherCharacter = computed(() => {
	const last = [...interactionHistory.value].reverse().find(d => d.character && !isMain(d))
	return last && characters.value.find(c => c.name === last.character)
})
const mainMood = computed(() => mainCharacter.value && (lastLineOf(mainCharacter.value.name) || {}).mood)
const otherMood = computed(() => otherCharacter.value && (lastLineOf(otherCharacter.value.name) || {}).mood)

const traitsSummary = computed(() => Object.entries(personality.value)
	.map(([name, value]) => `${name} ${value > 0 ? '+' : ''}${value}`)
	.join('  ·  '))

const isMain = d => !!mainCharacter.value && d.character === mainCharacter.value.name

function colorOf(name) {
	const c = characters.value.find(ch => ch.name === name)
	return c ? c.color : '#a396ff'
}

function portraitFor(character, mood, fallback) {
	const m = character.moods && (character.moods.find(x => x.type === mood && x.fileName) || character.moods.find(x => x.fileName))
	return m ? `/assets/characters/${m.fileName}` : fallback
}

function scrollToBottom() {
	nextTick(() => {
		if (historyBox.value) historyBox.value.scrollTop = historyBox.value.scrollHeight
	})
}

function showNextInteraction() {
	if (!loaded.value || !tree.value || ended.value) {
		return
	}

	if (!currentInteraction.value) {
		tree.value.goNext()
		interactionCursor.value = 0
	}

	if (!currentInteraction.value) {
		ended.value = true
		return
	}

	if (currentInteraction.value.type === 'dialog') {
		interactionHistory.value.push(currentInteraction.value.value)
		interactionCursor.value++
		scrollToBottom()
	}
}

function makeAChoice(index, option) {
	interactionHistory.value.push({ character: mainCharacter.value ? mainCharacter.value.name : '', text: option.title })
	if (option.traitChange && option.traitValue) {
		personality.value[option.traitChange] = (personality.value[option.traitChange] || 0) + Number(option.traitValue)
	}
	if (currentInteraction.value.value.isDecisive) {
		tree.value.goTo([currentInteraction.value.value.index, index])
		interactionCursor.value = 0
	} else {
		interactionCursor.value++
	}
	scrollToBottom()
}
</script>

<style scoped>
.stage {
	position: absolute;
	inset: 0;
	cursor: pointer;
	user-select: none;
}

.top-bar {
	position: absolute;
	top: 16px;
	left: 20px;
	right: 20px;
	display: flex;
	align-items: center;
	z-index: 3;
}
.glass-btn,
.glass-chip {
	background: rgba(19, 17, 27, 0.55) !important;
	backdrop-filter: blur(10px);
	border: 1px solid rgba(255, 255, 255, 0.12);
	color: #fff !important;
}

/* Portraits */
.portrait {
	position: absolute;
	bottom: 0;
	width: min(26vw, 380px);
	z-index: 1;
	transition: filter 0.35s ease, transform 0.35s ease;
	filter: brightness(0.6) saturate(0.8);
}
.portrait.speaking {
	filter: none;
	transform: translateY(-6px);
}
.portrait.left {
	left: 3vw;
}
.portrait.right {
	right: 3vw;
}
.portrait img {
	display: block;
	width: 100%;
	max-height: 72vh;
	object-fit: cover;
	object-position: top;
	border-radius: 24px 24px 0 0;
	-webkit-mask-image: linear-gradient(to bottom, #000 70%, transparent);
	mask-image: linear-gradient(to bottom, #000 70%, transparent);
}
.plate {
	position: absolute;
	top: 16px;
	left: 50%;
	transform: translateX(-50%);
	padding: 4px 16px;
	border-radius: 999px;
	font-family: var(--vn-font-story);
	font-size: 1.15rem;
	font-weight: 600;
	color: #fff;
	background: rgba(19, 17, 27, 0.6);
	border: 1px solid var(--char-color);
	backdrop-filter: blur(8px);
	white-space: nowrap;
}

/* Dialog panel */
.dialog-panel {
	position: absolute;
	left: 50%;
	bottom: 24px;
	transform: translateX(-50%);
	width: min(760px, calc(100% - 48px));
	z-index: 2;
	padding: 18px 20px 14px;
	border-radius: 24px;
	background: rgba(19, 17, 27, 0.72);
	backdrop-filter: blur(16px);
	border: 1px solid rgba(255, 255, 255, 0.1);
	box-shadow: 0 30px 80px -20px rgba(0, 0, 0, 0.7);
}

.history {
	max-height: 34vh;
	overflow-y: auto;
	display: flex;
	flex-direction: column;
	gap: 10px;
	scrollbar-width: none;
	-webkit-mask-image: linear-gradient(to bottom, transparent, #000 40px);
	mask-image: linear-gradient(to bottom, transparent, #000 40px);
	padding-top: 24px;
}
.history::-webkit-scrollbar {
	display: none;
}

.bubble-row {
	display: flex;
}
.bubble-row.main {
	justify-content: flex-start;
}
.bubble-row.other {
	justify-content: flex-end;
}
.bubble {
	max-width: 80%;
	padding: 10px 14px;
	border-radius: 16px;
	background: rgba(255, 255, 255, 0.06);
	border: 1px solid rgba(255, 255, 255, 0.08);
	opacity: 0.6;
	transition: opacity 0.3s ease;
}
.bubble.latest {
	opacity: 1;
	border-color: color-mix(in srgb, var(--char-color) 60%, transparent);
	background: color-mix(in srgb, var(--char-color) 14%, rgba(19, 17, 27, 0.6));
}
.main .bubble {
	border-bottom-left-radius: 4px;
}
.other .bubble {
	border-bottom-right-radius: 4px;
	text-align: right;
}
.bubble-name {
	font-size: 0.72rem;
	font-weight: 700;
	letter-spacing: 0.08em;
	text-transform: uppercase;
	color: var(--char-color);
}
.bubble-text {
	font-family: var(--vn-font-story);
	font-size: 1.3rem;
	line-height: 1.35;
	color: #f4f1fb;
}

.hint-start {
	text-align: center;
	font-size: 1.4rem;
	font-style: italic;
	color: rgba(255, 255, 255, 0.7);
	padding: 12px 0 18px;
}

.choices {
	display: flex;
	flex-direction: column;
	gap: 8px;
	margin-top: 14px;
}
.choice {
	display: flex;
	align-items: center;
	gap: 6px;
	padding: 12px 16px;
	border-radius: 14px;
	text-align: left;
	font-family: var(--vn-font-story);
	font-size: 1.2rem;
	color: #fff;
	background: rgba(240, 168, 117, 0.08);
	border: 1px solid rgba(240, 168, 117, 0.35);
	transition: all 0.15s ease;
}
.choice:hover {
	background: rgba(240, 168, 117, 0.2);
	border-color: rgb(var(--v-theme-primary));
	transform: translateX(4px);
}

.continue {
	display: flex;
	justify-content: center;
	color: rgba(255, 255, 255, 0.5);
	animation: bob 1.4s ease-in-out infinite;
}
@keyframes bob {
	0%, 100% { transform: translateY(0); }
	50% { transform: translateY(4px); }
}

.the-end {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 10px;
	padding: 12px 0 4px;
}
.end-title {
	font-size: 2rem;
	font-style: italic;
}

/* Transitions */
.line-enter-active {
	transition: all 0.35s ease;
}
.line-enter-from {
	opacity: 0;
	transform: translateY(10px);
}
.choices-enter-active {
	transition: all 0.4s ease;
}
.choices-enter-from {
	opacity: 0;
	transform: translateY(8px);
}
.portrait-left-enter-active,
.portrait-right-enter-active,
.portrait-right-leave-active {
	transition: all 0.4s ease;
}
.portrait-left-enter-from {
	opacity: 0;
	transform: translateX(-30px);
}
.portrait-right-enter-from,
.portrait-right-leave-to {
	opacity: 0;
	transform: translateX(30px);
}
</style>
