// Check files before Decap handles the picker, drag-and-drop or paste.
function checkUpload(event) {
  const files = event.dataTransfer?.files ?? event.clipboardData?.files ?? event.target.files
  if (!files) return
  const large = Array.from(files).find(file => file.size > 1500000)
  if (!large) return

  event.preventDefault()
  event.stopImmediatePropagation()
  if (event.target.type === 'file') event.target.value = ''
  window.alert(large.name + ' exceeds the 1.5 MB limit. Please resize or compress it before uploading.')
}

for (const type of ['change', 'drop', 'paste']) {
  window.addEventListener(type, checkUpload, true)
}
