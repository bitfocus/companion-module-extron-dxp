import assert from 'node:assert/strict'
import { test } from 'node:test'
import { UpgradeScripts } from '../src/upgrades.js'

const value = (v) => ({ isExpression: false, value: v })
const upgrade = (props) =>
	UpgradeScripts[0]({ currentConfig: {} }, { config: null, secrets: null, actions: [], ...props })

test('the password moves to the secrets', () => {
	const result = upgrade({ config: { host: '10.0.0.1', password: 'pw' } })
	assert.deepEqual(result.updatedConfig, { host: '10.0.0.1' })
	assert.deepEqual(result.updatedSecrets, { password: 'pw' })
	assert.equal(upgrade({ config: { host: '10.0.0.1' } }).updatedConfig, null)
})

test('text numbers become numbers', () => {
	const actions = [
		{ options: { input: value('3'), output: value('04'), type: value('!') } },
		{ options: { preset: value('') } },
		{ options: { preset: { isExpression: true, value: '1' } } },
	]
	const { updatedActions } = upgrade({ actions })
	assert.equal(updatedActions.length, 1)
	assert.deepEqual(updatedActions[0].options, { input: value(3), output: value(4), type: value('!') })
})
