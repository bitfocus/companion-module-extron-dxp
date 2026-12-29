const MAX_NUMBER = 128

const number = (id, label, min = 1) => ({ type: 'number', id, label, default: 1, min, max: MAX_NUMBER })
const input = { ...number('input', 'Input', 0), description: '0 disconnects the output' }
const output = number('output', 'Output')
const preset = number('preset', 'Preset')
const type = {
	type: 'dropdown',
	id: 'type',
	label: 'Type',
	default: '!',
	choices: [
		{ id: '!', label: 'Audio & Video' },
		{ id: '%', label: 'Video only' },
		{ id: '$', label: 'Audio only' },
	],
	disableAutoExpression: true,
}

export function getActions(instance) {
	return {
		route: {
			name: 'Route input to output',
			options: [input, output, type],
			callback: ({ options }) => instance.device?.route(options.input, options.output, options.type),
		},
		inputToAll: {
			name: 'Route input to all outputs',
			options: [{ ...input, description: '0 disconnects all outputs' }, type],
			callback: ({ options }) => instance.device?.routeToAll(options.input, options.type),
		},
		recall: {
			name: 'Recall preset',
			options: [preset],
			callback: ({ options }) => instance.device?.recallPreset(options.preset),
		},
		saveGlobalP: {
			name: 'Save preset',
			options: [preset],
			callback: ({ options }) => instance.device?.savePreset(options.preset),
		},
	}
}
