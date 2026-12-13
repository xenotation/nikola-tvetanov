import PhotoSwipeLightbox from './vendor/photoswipe-lightbox.esm.min.js'

if (/^#(invite|recovery|confirmation)_token=/.test(location.hash)) {
  location.replace(new URL('./admin/' + location.hash, import.meta.url))
}

const root = document.documentElement
const theme = document.querySelector('#theme')
theme.setAttribute('aria-pressed', root.classList.contains('dark'))
theme.onclick = () => {
  const dark = root.classList.toggle('dark')
  theme.setAttribute('aria-pressed', dark)
  try { localStorage.ntDark = dark } catch {}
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
let current = 0

function selectWork() {
  document.querySelectorAll('.languages a').forEach(a => a.hash = location.hash)
  if (!gallery) return
  const index = figures.findIndex(f => encodeURIComponent(f.dataset.name) === location.hash.slice(1))
  if (index >= 0 || !location.hash) current = Math.max(0, index)
  const all = gallery.classList.contains('overview')
  figures.forEach((f,i) => f.hidden = !all && i !== current)
  thumbs.forEach((a,i) => i === current ? a.setAttribute('aria-current','true') : a.removeAttribute('aria-current'))
  if (switcher) gallery.querySelector('.position span').textContent = current + 1
}
function moveTo(index) {
  history.replaceState(null, '', thumbs[index].hash)
  selectWork()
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
    moveTo((current + step + thumbs.length) % thumbs.length)
    if (thumbs.includes(document.activeElement)) thumbs[current].focus()
  }
})

if (document.querySelector('.zoom')) {
  const ui = document.body.dataset
  const lightbox = new PhotoSwipeLightbox({
    gallery: '.lightbox', children: 'a.zoom',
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
      })
    }
  }))
  lightbox.init()
}
