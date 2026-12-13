const decode = value => Uint8Array.from(atob(value), c => c.charCodeAt(0))

export async function unlock(data, bytes, username, password) {
  const input = new TextEncoder().encode(username + '\n' + password)
  const secret = await crypto.subtle.importKey('raw', input, 'PBKDF2', false, ['deriveKey'])
  const key = await crypto.subtle.deriveKey({
    name: 'PBKDF2', hash: 'SHA-256', iterations: 600000, salt: decode(data.salt)
  }, secret, { name: 'AES-GCM', length: 256 }, false, ['decrypt'])
  const privateBytes = await crypto.subtle.decrypt({
    name: 'AES-GCM', iv: decode(data.iv)
  }, key, decode(data.locked))
  const privateKey = await crypto.subtle.importKey('pkcs8', privateBytes,
    { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['decrypt'])
  const raw = await crypto.subtle.decrypt('RSA-OAEP', privateKey, bytes.slice(0, 384))
  const archiveKey = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt'])
  return crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(384, 396) }, archiveKey, bytes.slice(396))
}
