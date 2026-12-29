export function getConfigFields() {
	return [
		{
			type: 'textinput',
			id: 'host',
			label: 'Address of the DXP',
			width: 6,
			default: '192.168.254.254',
			minLength: 1,
		},
		{
			type: 'secret-text',
			id: 'password',
			label: 'Admin or user password',
			description: 'Leave empty if the switcher has no password',
			width: 6,
		},
	]
}
