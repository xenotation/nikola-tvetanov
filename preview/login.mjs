import { unlock } from './unlock.mjs'

const form = document.querySelector('#login')
const button = form.querySelector('button')
const message = form.querySelector('[role=alert]')
button.disabled = false
form.onsubmit = async event => {
  event.preventDefault()
  button.disabled = true
  message.textContent = 'Opening editor…'
  try {
    const keys = await fetch('editor-key.json', { cache: 'no-store' })
    const archive = await fetch('project.bin', { cache: 'no-store' })
    if (!keys.ok || !archive.ok) throw Error()
    const bytes = await unlock(await keys.json(), await archive.arrayBuffer(),
      form.querySelector('#username').value.trim(), form.querySelector('#password').value)
    await window.startEditor(new Uint8Array(bytes))
    form.reset()
    form.remove()
  } catch (error) {
    message.textContent = error.name === 'OperationError'
      ? 'Incorrect username or password.'
      : 'Unable to open the editor. Reload and retry.'
    button.disabled = false
  }
}
