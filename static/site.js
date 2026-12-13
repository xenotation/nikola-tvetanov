import PhotoSwipeLightbox from './vendor/photoswipe-lightbox.esm.min.js'

if (/^#(invite|recovery|confirmation)_token=/.test(location.hash)) {
  location.replace(new URL('./admin/' + location.hash, import.meta.url))
}

const root = document.documentElement
const {design, home} = root.dataset
if (design !== root.dataset.default && ['archive', 'wall', 'diptych', 'register'].includes(design)) {
  for (const link of document.querySelectorAll('a[href]')) {
    if (link.closest('.designs') || link.getAttribute('href').startsWith('#')) continue
    const toHome = link.origin === location.origin && link.pathname === home
    const translation = link.closest('.languages') && document.querySelector('.designs, .wall, .register, .diptych, .archive')
    if (toHome && design === 'diptych' && link.hash.startsWith('#y')) continue
    if (toHome || translation) link.pathname += design + '/'
  }
}

const theme = document.querySelector('#theme')
theme.setAttribute('aria-pressed', root.classList.contains('dark'))
theme.onclick = () => {
  const dark = root.classList.toggle('dark')
  theme.setAttribute('aria-pressed', dark)
  try { localStorage['ntDark-' + root.dataset.design] = dark } catch {}
}

const catalog = document.querySelector('.catalog')
if (catalog) {
  const views = catalog.querySelectorAll('.views button')
  const years = [...document.querySelectorAll('.years a')]
  const sections = years.map(a => document.querySelector(a.hash))
  const connector = document.querySelector('.connector')
  const rail = connector.parentElement
  let active = 0

  function trackYear() {
    if (!years.length) return
    const bounds = sections.map(section => section.getBoundingClientRect())
    const target = years.findIndex(link => link.hash === location.hash)
    const atEnd = scrollY > 0 && scrollY + innerHeight >= root.scrollHeight - 2
    let index = Math.max(0, bounds.findLastIndex(r => r.top <= Math.min(150, innerHeight / 4)))
    if (atEnd) index = target >= 0 && bounds[target].top >= 0 ? target : years.length - 1
    if (index !== active) {
      years[active].removeAttribute('aria-current')
      years[index].setAttribute('aria-current', 'location')
      active = index
    }
    const label = years[active].firstElementChild.getBoundingClientRect()
    const railBox = rail.getBoundingClientRect()
    const top = Math.round(label.top + label.height / 2)
    const dest = Math.round(bounds[active].top + years[active].offsetHeight / 2)
    connector.style.cssText = `top:${top - railBox.top + .5}px;left:${label.right - railBox.left + 12}px;width:${Math.max(0,railBox.right - label.right - 26)}px`
    connector.firstElementChild.setAttribute('y2', Math.max(-top, dest - top))
  }

  function layout(list) {
    catalog.classList.toggle('list', list)
    views[0].setAttribute('aria-pressed', !list)
    views[1].setAttribute('aria-pressed', list)
    trackYear()
  }
  views.forEach((button, i) => button.onclick = () => {
    layout(i === 1)
    try { sessionStorage.ntLayout = i } catch {}
  })
  let list = catalog.dataset.view === 'list'
  try { if (sessionStorage.ntLayout) list = sessionStorage.ntLayout === '1' } catch {}
  layout(list)
  document.fonts.ready.then(trackYear)
  addEventListener('scroll', trackYear, {passive: true})
  addEventListener('resize', trackYear)
  addEventListener('load', trackYear)
  addEventListener('hashchange', trackYear)
}

const gallery = document.querySelector('.show-gallery')
const figures = [...document.querySelectorAll('figure[data-name]')]
const thumbs = [...document.querySelectorAll('.strip a')]
const switcher = gallery?.querySelector('.gallery-controls button')
const opening = Number(gallery?.dataset.opening || 0)
let current = opening

function selectWork() {
  document.querySelectorAll('.languages a').forEach(a => a.hash = location.hash)
  if (!gallery) return
  const index = figures.findIndex(f => encodeURIComponent(f.dataset.name) === location.hash.slice(1))
  if (index >= 0) current = index
  else if (!location.hash) current = opening
  const all = gallery.classList.contains('overview')
  figures.forEach((f,i) => f.hidden = !all && i !== current)
  thumbs.forEach((a,i) => i === current ? a.setAttribute('aria-current','true') : a.removeAttribute('aria-current'))
  if (thumbs.length) gallery.querySelector('.position span').textContent = current + 1
}
function moveTo(index) {
  history.replaceState(null, '', thumbs[index].hash)
  selectWork()
}
function stepBy(step) {
  moveTo((current + step + thumbs.length) % thumbs.length)
}
for (const button of document.querySelectorAll('.pager button')) {
  button.onclick = () => stepBy(Number(button.dataset.step))
}
if (switcher) switcher.onclick = () => {
  const all = gallery.classList.toggle('overview')
  switcher.setAttribute('aria-pressed', all)
  switcher.textContent = all ? switcher.dataset.single : switcher.dataset.all
  selectWork()
  if (gallery.getBoundingClientRect().top < 0) gallery.scrollIntoView({block:'start'})
}
selectWork()
addEventListener('hashchange', selectWork)
addEventListener('keydown', e => {
  if (!thumbs.length || document.querySelector('.pswp, .overview') || e.altKey || e.ctrlKey || e.metaKey) return
  const step = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0
  if (step) {
    stepBy(step)
    if (thumbs.includes(document.activeElement)) thumbs[current].focus()
  }
})

// The second half of a diptych can be inspected as a moving detail.
for (const panel of document.querySelectorAll('.study')) {
  panel.onclick = () => panel.setAttribute('aria-pressed', panel.getAttribute('aria-pressed') !== 'true')
  panel.onpointermove = event => {
    const box = panel.getBoundingClientRect()
    panel.style.setProperty('--x', 100 * (event.clientX - box.left) / box.width + '%')
    panel.style.setProperty('--y', 100 * (event.clientY - box.top) / box.height + '%')
  }
}

const register = document.querySelector('.register')
let previewWork
if (register) {
  const rows = [...register.querySelectorAll('.entry')]
  const search = register.querySelector('input')
  const proof = register.querySelector('.proof')
  const picture = proof.querySelector('img')
  let selected

  previewWork = row => {
    selected?.classList.remove('selected')
    selected = row
    proof.hidden = !row
    register.querySelector('[role=status]').hidden = !!row
    if (!row) return
    row.classList.add('selected')
    const zoom = row.querySelector('.zoom')
    if (picture.src !== zoom.href) picture.src = zoom.href
    picture.alt = zoom.dataset.alt
    proof.querySelector('figcaption').textContent = zoom.dataset.caption
    proof.querySelector('button').onclick = () => zoom.click()
  }

  for (const row of rows) {
    row.onpointerenter = () => previewWork(row)
    row.addEventListener('focusin', () => previewWork(row))
  }
  search.oninput = () => {
    const term = search.value.toLowerCase().trim()
    for (const row of rows) {
      row.hidden = !row.querySelector('.zoom').dataset.caption.toLowerCase().includes(term)
    }
    for (const section of register.querySelectorAll('section')) {
      section.hidden = !section.querySelector('.entry:not([hidden])')
    }
    previewWork(rows.find(row => !row.hidden))
  }
  search.oninput()
}

if (document.querySelector('.zoom')) {
  const ui = document.body.dataset
  const lightbox = new PhotoSwipeLightbox({
    gallery: '.lightbox', children: register ? '.entry:not([hidden]) a.zoom' : 'a.zoom',
    pswpModule: () => import('./vendor/photoswipe.esm.min.js'),
    closeTitle: ui.close, zoomTitle: ui.zoom, arrowPrevTitle: ui.prev, arrowNextTitle: ui.next,
    errorMsg: ui.error, bgOpacity: .96, showHideAnimationType: 'fade',
    paddingFn: ({x}) => ({top: 54, bottom: x < 640 ? 94 : 64, left: 12, right: 12}),
    secondaryZoomLevel: 2, maxZoomLevel: 4
  })
  lightbox.addFilter('domItemData', (data, el) => ({...data, alt: el.dataset.alt}))
  lightbox.on('uiRegister', () => lightbox.pswp.ui.registerElement({
    name: 'nt-caption', isButton: false, appendTo: 'root',
    onInit(el, pswp) {
      el.setAttribute('aria-live', 'polite')
      pswp.on('change', () => {
        el.textContent = pswp.currSlide.data.element.dataset.caption
        if (thumbs.length && current !== pswp.currIndex) moveTo(pswp.currIndex)
        if (register) previewWork(pswp.currSlide.data.element.closest('.entry'))
      })
    }
  }))
  lightbox.init()
}

const backTop = document.querySelector('#back-top')
const wordmark = document.querySelector('.mast .name')
new IntersectionObserver(([entry]) => {
  backTop.hidden = entry.isIntersecting || entry.boundingClientRect.bottom > 0
}).observe(wordmark)
