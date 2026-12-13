// In preview builds, use Decap's in-memory repository and export the edited Hugo source.
async function startEditor() {
  const zip = new Uint8Array(await (await fetch('project.zip')).arrayBuffer())
  const files = fflate.unzipSync(zip)
  // The hosted demo may run under a GitHub Pages project path.
  const media = new URL('../images/', location.href).pathname
  const content = {paintings: {}, exhibitions: {}}
  const images = {}, data = {}
  window.repoFiles = {content, data, static: {images},
    'content/paintings': content.paintings, 'content/exhibitions': content.exhibitions}

  for (const [path, bytes] of Object.entries(files)) {
    if (path.endsWith('/')) continue
    const name = path.split('/').pop()
    if (path.startsWith('content/') || path.startsWith('data/')) {
      const folder = window.repoFiles[path.slice(0, path.lastIndexOf('/'))]
      folder[name] = {path, content: fflate.strFromU8(bytes).replace(/(^|[\s'"(])\/images\//gm, '$1' + media)}
    } else if (path.startsWith('static/images/')) {
      const fileObj = new File([bytes], name, {type: 'image/' + name.split('.').pop().replace(/^jpg$/, 'jpeg')})
      images[name] = {path, content: {path, fileObj, toString: () => new URL('../images/' + name, location.href).href}}
    } else continue
    delete files[path]
  }

  const bar = document.createElement('div')
  bar.style.cssText = 'position:fixed;bottom:0;left:50%;transform:translateX(-50%);z-index:10000;background:#131313;color:white;padding:8px 14px;font:14px Arial;max-width:100%;text-align:center'
  bar.textContent = 'Demo · Login without a password. “Publish now” saves in this tab. Export before reloading. '
  const button = document.createElement('button')
  button.textContent = 'Download edited Hugo ZIP'
  button.style.cssText = 'cursor:pointer;background:white;border:none;color:black;padding:6px 10px'
  button.onclick = async () => {
    const output = {...files}
    for (const folder of [content, content.paintings, content.exhibitions, data]) {
      for (const entry of Object.values(folder)) {
        if (entry.path) output[entry.path] = fflate.strToU8(entry.content.replaceAll(media, '/images/'))
      }
    }
    for (const {path, content: asset} of Object.values(images)) {
      output[path] = new Uint8Array(await asset.fileObj.arrayBuffer())
    }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([fflate.zipSync(output)], {type:'application/zip'}))
    a.download = 'Nikola-Tvetanov-Hugo.zip'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 5000)
  }
  bar.append(button)
  document.body.append(bar)
  window.CMS_MANUAL_INIT = true
  const script = document.createElement('script')
  script.onload = () => {
    // The test backend's ten-file pages can split a translation pair.
    const Demo = CMS.getBackend('test-repo').BackendClass
    CMS.registerBackend('preview', class extends Demo {
      async entriesByFolder(folder, ext) {
        return Object.values(window.repoFiles[folder])
          .filter(entry => entry.path.endsWith('.' + ext))
          .map(({content, path}) => ({data: content, file: {path, id: path}}))
      }
    })
    CMS.init({config: {public_folder: media.slice(0, -1), load_config_file: true}})
  }
  script.src = 'decap.js'
  document.head.append(script)
}
startEditor().catch(() => document.body.append('The editor could not open this project. Reload to try again.'))
