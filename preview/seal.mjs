// Passwords stay off GitHub. Each deployment wraps a fresh archive key.
import { readFileSync, writeFileSync, unlinkSync } from 'node:fs'
import { webcrypto, randomBytes } from 'node:crypto'
const { subtle } = webcrypto
const keyFile = new URL('./editor-key.json', import.meta.url)
const encode = value => Buffer.from(value).toString('base64')
const algorithm = { name: 'RSA-OAEP', hash: 'SHA-256' }

if (process.argv[2] === 'setup') {
  const username = 'nikola'
  const password = randomBytes(21).toString('base64url')
  const pair = await subtle.generateKey({
    ...algorithm, modulusLength: 3072, publicExponent: new Uint8Array([1, 0, 1])
  }, true, ['encrypt', 'decrypt'])
  const salt = randomBytes(16)
  const iv = randomBytes(12)
  const secret = await subtle.importKey('raw', Buffer.from(username + '\n' + password), 'PBKDF2', false, ['deriveKey'])
  const key = await subtle.deriveKey({
    name: 'PBKDF2', hash: 'SHA-256', iterations: 600000, salt
  }, secret, { name: 'AES-GCM', length: 256 }, false, ['encrypt'])
  const privateKey = await subtle.exportKey('pkcs8', pair.privateKey)
  const locked = await subtle.encrypt({ name: 'AES-GCM', iv }, key, privateKey)
  const publicKey = await subtle.exportKey('spki', pair.publicKey)
  writeFileSync(process.argv[3], 'Username: ' + username + '\nPassword: ' + password + '\n', { flag: 'wx', mode: 0o600 })
  writeFileSync(keyFile, JSON.stringify({
    publicKey: encode(publicKey), salt: encode(salt), iv: encode(iv), locked: encode(locked)
  }, null, 2) + '\n')
} else {
  const data = JSON.parse(readFileSync(keyFile))
  const publicKey = await subtle.importKey('spki', Buffer.from(data.publicKey, 'base64'), algorithm, false, ['encrypt'])
  const secret = randomBytes(32)
  const key = await subtle.importKey('raw', secret, 'AES-GCM', false, ['encrypt'])
  const iv = randomBytes(12)
  const payload = await subtle.encrypt({ name: 'AES-GCM', iv }, key, readFileSync('project.zip'))
  const wrapped = await subtle.encrypt('RSA-OAEP', publicKey, secret)
  writeFileSync('project.bin', Buffer.concat([Buffer.from(wrapped), iv, Buffer.from(payload)]))
  unlinkSync('project.zip')
}
