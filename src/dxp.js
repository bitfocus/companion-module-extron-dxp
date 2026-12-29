import { InstanceStatus, TelnetHelper } from '@companion-module/base'

const HEARTBEAT = 60_000
const LOGIN_TIMEOUT = 5000

const WONT = 252
const DONT = 254

/** Uses Extron's Simple Instruction Set (SIS) */
export class Dxp {
	#telnet
	#events
	#password
	#tail = ''
	#locked = false
	#passwordSent = false
	#heartbeat
	#loginTimer
	#answered = true

	/**
	 * @param {{ host: string, password?: string }} options
	 * @param {{ onStatus: Function, onLog: Function }} events
	 */
	constructor({ host, password }, events) {
		this.#events = events
		this.#password = password
		if (!host) {
			events.onStatus(InstanceStatus.BadConfig, 'Enter the address of the DXP')
			return
		}
		events.onStatus(InstanceStatus.Connecting)
		this.#telnet = new TelnetHelper(host, 23)
		this.#telnet.on('status_change', (status, message) => {
			// The switcher may still ask for a password after connecting
			if (status !== InstanceStatus.Ok) events.onStatus(status, message)
		})
		this.#telnet.on('error', (err) => {
			this.#stopTimers()
			events.onStatus(InstanceStatus.ConnectionFailure, err.message)
		})
		this.#telnet.on('end', () => this.#stopTimers())
		this.#telnet.on('connect', () => this.#connected())
		this.#telnet.on('data', (data) => this.#receive(data.toString()))
		this.#telnet.on('iac', (command, option) => {
			if (command === 'DO') this.#write(Buffer.from([255, WONT, option]))
			if (command === 'WILL') this.#write(Buffer.from([255, DONT, option]))
		})
	}

	destroy() {
		this.#stopTimers()
		this.#telnet?.destroy()
	}

	/** @param {'!' | '%' | '$'} type */
	route(input, output, type) {
		this.#command(`${input}*${output}${type}`)
	}

	routeToAll(input, type) {
		this.#command(`${input}*${type}`)
	}

	recallPreset(preset) {
		this.#command(`${preset}.`)
	}

	savePreset(preset) {
		this.#command(`${preset},`)
	}

	#connected() {
		this.#stopTimers()
		this.#tail = ''
		this.#locked = false
		this.#passwordSent = false
		this.#answered = true
		this.#events.onStatus(InstanceStatus.Connecting, 'Logging in')
		// The switcher closes connections that are idle for 5 minutes
		this.#heartbeat = setInterval(() => this.#checkConnection(), HEARTBEAT)
	}

	#checkConnection() {
		if (this.#locked) return
		if (!this.#answered) this.#events.onStatus(InstanceStatus.ConnectionFailure, 'The switcher does not answer')
		this.#answered = false
		this.#write('N\n')
	}

	#receive(text) {
		this.#answered = true
		const lines = (this.#tail + text).split(/[\r\n]+/)
		this.#tail = lines.pop()
		for (const line of lines) this.#handleLine(line)
		// The prompt doesn't end with a new line
		if (/Password:/.test(this.#tail)) {
			this.#tail = ''
			this.#handleLine('Password:')
		}
	}

	#handleLine(line) {
		if (!line) return
		this.#events.onLog('debug', `Received: ${line}`)
		if (/Extron Electronics/.test(line)) {
			this.#write('I\n')
		} else if (/Password:/.test(line)) {
			this.#logIn()
		} else if (/Login (Administrator|User)/.test(line)) {
			clearTimeout(this.#loginTimer)
			this.#locked = false
			this.#events.onStatus(InstanceStatus.Ok)
		} else if (/^E\d\d$/.test(line)) {
			this.#events.onLog('warn', `The switcher refused a command (${line})`)
		} else if (!this.#locked && /V\d|60-\d/.test(line)) {
			this.#events.onStatus(InstanceStatus.Ok)
		}
	}

	#logIn() {
		this.#locked = true
		if (!this.#password) {
			this.#events.onStatus(InstanceStatus.AuthenticationFailure, 'The switcher asks for a password')
			return
		}
		// The empty line sent first can bring up another prompt, so a repeated prompt doesn't mean the password is wrong
		if (this.#passwordSent) return
		this.#passwordSent = true
		this.#write(`\r${this.#password}\r`)
		this.#loginTimer = setTimeout(
			() => this.#events.onStatus(InstanceStatus.AuthenticationFailure, 'The switcher did not accept the password'),
			LOGIN_TIMEOUT,
		)
	}

	#command(command) {
		if (!this.#telnet?.isConnected || this.#locked) {
			this.#events.onLog('warn', `Not ${this.#locked ? 'logged in' : 'connected'}, so the command was not sent`)
			return
		}
		this.#write(`${command}\n`)
	}

	#write(data) {
		if (!this.#telnet.isConnected) return
		this.#telnet.sendAsync(data).catch((err) => this.#events.onLog('warn', `Command failed: ${err.message}`))
	}

	#stopTimers() {
		clearInterval(this.#heartbeat)
		clearTimeout(this.#loginTimer)
	}
}
