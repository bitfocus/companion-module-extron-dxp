// Companion counts how many of these have run, so only ever append to this list
export const UpgradeScripts = [
	// 2.0.0: the password moved to the secrets store, and inputs, outputs and presets were text
	(_context, { config, secrets, actions }) => {
		const result = { updatedConfig: null, updatedSecrets: null, updatedActions: [], updatedFeedbacks: [] }
		if (config?.password !== undefined) {
			result.updatedSecrets = { ...secrets, password: secrets?.password || config.password }
			delete config.password
			result.updatedConfig = config
		}
		for (const action of actions) {
			let changed = false
			for (const id of ['input', 'output', 'preset']) {
				const option = action.options[id]
				if (typeof option?.value !== 'string' || option.isExpression || !/^\s*\d+\s*$/.test(option.value)) continue
				option.value = Number(option.value)
				changed = true
			}
			if (changed) result.updatedActions.push(action)
		}
		return result
	},
]
