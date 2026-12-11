export default class Player {
	constructor(dialogCursor, personality) {
		this.dialogCursor = dialogCursor;
		this.personality = personality;
	}
}

class Personality {
	constructor(personalityTraits) {
		this.personalityTraits = personalityTraits || [];
	}
}

class PersonalityTrait {
	constructor(traitName, stepName, currentValue) {
		this.traitName = traitName;
		this.stepName = stepName;
		this.currentValue = currentValue;
	}
}