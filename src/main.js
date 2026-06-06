import './style.css'
import flatpickr from 'flatpickr'
import spriteRaw from './assets/icons/sprite.svg?raw'
import logoUrl from './assets/logo.png'
import { posts } from './data/posts.js'

document.body.insertAdjacentHTML('afterbegin', spriteRaw)
document.getElementById('logo').src = logoUrl

const PAGE_SIZE = 8 // multiple of 4 — even rows in Tiles (2x4)

const viewFromUrl = new URLSearchParams(location.search).get('view')
const initialView = ['tiles', 'rows'].includes(viewFromUrl)
  ? viewFromUrl
  : localStorage.getItem('view') || 'tiles'

const state = {
  view: initialView, // 'tiles' | 'rows'
  from: null,
  to: null,
  visibleCount: PAGE_SIZE,
}

const feed = document.getElementById('feed')
const emptyMessage = document.getElementById('empty')
const loadMoreButton = document.getElementById('load-more')
const postsCount = document.getElementById('posts-count')
const followersCount = document.getElementById('followers-count')
const followingCount = document.getElementById('following-count')

const padZero = (value) => String(value).padStart(2, '0')
const formatNumber = (value) => value.toLocaleString('en-US') // 11787 -> "11,787"
const formatDate = (date) =>
  `${date.getDate()}-${padZero(date.getMonth() + 1)}-${date.getFullYear()}`
const toIsoDate = (date) =>
  `${date.getFullYear()}-${padZero(date.getMonth() + 1)}-${padZero(date.getDate())}`

function getFilteredPosts() {
  return posts.filter((post) => {
    if (state.from && post.date < state.from) return false
    if (state.to && post.date > state.to) return false
    return true
  })
}

function renderStats(likes, comments) {
  return `
    <span class="flex items-center gap-1.5" aria-label="${likes} likes">
      <svg class="icon text-[18px] text-ink" aria-hidden="true"><use href="#icon-heart-fill"></use></svg>${likes}
    </span>
    <span class="flex items-center gap-1.5" aria-label="${comments} comments">
      <svg class="icon text-[18px] text-ink" aria-hidden="true"><use href="#icon-comment"></use></svg>${comments}
    </span>`
}

function renderRowCard(post) {
  return `
    <li>
      <article class="flex items-center gap-4 overflow-hidden bg-white p-3 desk:h-[86px] desk:items-stretch desk:gap-0 desk:p-0">
        <img src="${post.image}" alt="" loading="lazy"
          class="h-16 w-16 shrink-0 object-cover sm:h-20 sm:w-20 desk:h-[86px] desk:w-[86px]" />
        <div class="flex min-w-0 flex-1 flex-col gap-2 desk:grid desk:grid-cols-[270px_273px_1fr] desk:items-start desk:gap-0 desk:pl-[30px] desk:pt-4">
          <div class="flex items-center justify-between gap-3 desk:block">
            <p class="text-base font-medium text-ink">Today</p>
            <div class="flex items-center gap-4 text-sm text-ink desk:mt-2">${renderStats(post.todayLikes, post.todayComments)}</div>
          </div>
          <div class="flex items-center justify-between gap-3 desk:block">
            <time datetime="${toIsoDate(post.date)}" class="text-base font-medium text-ink">${formatDate(post.date)}</time>
            <div class="flex items-center gap-4 text-sm text-ink desk:mt-2">${renderStats(post.likes, post.comments)}</div>
          </div>
          <div class="flex items-center justify-between gap-3 desk:block">
            <p class="text-base font-medium text-ink">Image upload</p>
            <time datetime="${toIsoDate(post.uploadDate)}" class="text-sm text-ink desk:mt-2 desk:block">${formatDate(post.uploadDate)}</time>
          </div>
        </div>
      </article>
    </li>`
}

function renderTileCard(post) {
  return `
    <li>
      <article class="overflow-hidden bg-white">
        <img src="${post.image}" alt="" loading="lazy" class="aspect-square w-full object-cover" />
        <div class="px-3 pb-4 pt-3">
          <div class="grid grid-cols-2 gap-x-2">
            <div>
              <p class="text-base font-medium text-ink">Today</p>
              <div class="mt-2 flex flex-col gap-1.5 text-sm text-ink">${renderStats(post.todayLikes, post.todayComments)}</div>
            </div>
            <div>
              <time datetime="${toIsoDate(post.date)}" class="text-base font-medium text-ink">${formatDate(post.date)}</time>
              <div class="mt-2 flex flex-col gap-1.5 text-sm text-ink">${renderStats(post.likes, post.comments)}</div>
            </div>
          </div>
          <div class="mt-6 flex items-baseline justify-between gap-2">
            <p class="text-sm font-medium text-ink">Image upload</p>
            <time datetime="${toIsoDate(post.uploadDate)}" class="text-xs font-medium text-ink">${formatDate(post.uploadDate)}</time>
          </div>
        </div>
      </article>
    </li>`
}

function render() {
  const filteredPosts = getFilteredPosts()
  const visiblePosts = filteredPosts.slice(0, state.visibleCount)

  postsCount.textContent = formatNumber(filteredPosts.length)
  followersCount.textContent = formatNumber(
    filteredPosts.reduce((sum, post) => sum + post.todayLikes + post.likes, 0)
  )
  followingCount.textContent = formatNumber(
    filteredPosts.reduce((sum, post) => sum + post.todayComments + post.comments, 0)
  )

  emptyMessage.hidden = filteredPosts.length > 0
  loadMoreButton.hidden = state.visibleCount >= filteredPosts.length

  if (state.view === 'tiles') {
    feed.className = 'grid grid-cols-2 gap-x-2 gap-y-4 sm:grid-cols-3 desk:grid-cols-4'
    feed.innerHTML = visiblePosts.map(renderTileCard).join('')
  } else {
    feed.className = 'flex flex-col gap-2'
    feed.innerHTML = visiblePosts.map(renderRowCard).join('')
  }

  document.querySelectorAll('.view-btn').forEach((button) => {
    const isActive = button.dataset.view === state.view
    button.setAttribute('aria-pressed', String(isActive))
    button.classList.toggle('text-active', isActive)
    button.classList.toggle('text-muted', !isActive)
  })
}

document.querySelectorAll('.view-btn').forEach((button) => {
  button.addEventListener('click', () => {
    state.view = button.dataset.view
    localStorage.setItem('view', state.view)
    render()
  })
})

loadMoreButton.addEventListener('click', () => {
  const filteredPosts = getFilteredPosts()
  const renderCard = state.view === 'tiles' ? renderTileCard : renderRowCard
  const nextPosts = filteredPosts.slice(state.visibleCount, state.visibleCount + PAGE_SIZE)
  feed.insertAdjacentHTML('beforeend', nextPosts.map(renderCard).join(''))
  state.visibleCount += PAGE_SIZE
  loadMoreButton.hidden = state.visibleCount >= filteredPosts.length
})

document.getElementById('reset').addEventListener('click', () => {
  fromPicker.clear()
  toPicker.clear()
})

document.querySelectorAll('[data-clear]').forEach((button) => {
  button.addEventListener('click', () => {
    ;(button.dataset.clear === 'date-from' ? fromPicker : toPicker).clear()
  })
})

document.querySelectorAll('[data-open]').forEach((button) => {
  button.addEventListener('click', () => {
    ;(button.dataset.open === 'date-from' ? fromPicker : toPicker).open()
  })
})

const prevArrow = '<svg class="icon text-[14px]" aria-hidden="true"><use href="#icon-rows-left"></use></svg>'
const nextArrow = '<svg class="icon text-[14px]" aria-hidden="true"><use href="#icon-rows-right"></use></svg>'

const fromPicker = flatpickr('#date-from', {
  dateFormat: 'd.m.Y',
  disableMobile: true,
  prevArrow,
  nextArrow,
  onChange: ([selectedDate]) => {
    state.from = selectedDate || null
    state.visibleCount = PAGE_SIZE
    toPicker.set('minDate', selectedDate || null)
    render()
  },
})

const toPicker = flatpickr('#date-to', {
  dateFormat: 'd.m.Y',
  disableMobile: true,
  prevArrow,
  nextArrow,
  onChange: ([selectedDate]) => {
    let endOfDay = null
    if (selectedDate) {
      endOfDay = new Date(selectedDate)
      endOfDay.setHours(23, 59, 59, 999) // include the whole "to" day
    }
    state.to = endOfDay
    state.visibleCount = PAGE_SIZE
    fromPicker.set('maxDate', selectedDate || null)
    render()
  },
})

render()
