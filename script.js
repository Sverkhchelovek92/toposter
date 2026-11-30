const addPostersButton = document.getElementById('addPostersButton')
const posterInput = document.getElementById('posterInput')
const posterGrid = document.getElementById('posterGrid')

const columnsInput = document.getElementById('columnsInput')
const gapInput = document.getElementById('gapInput')
const backgroundInput = document.getElementById('backgroundInput')

const titleInput = document.getElementById('titleInput')
const topsterTitle = document.getElementById('topsterTitle')

const saveButton = document.getElementById('saveButton')

const settings = {
  columns: 5,
  posterSize: 180,
  gap: 10,
  background: '#202020',
}

const posters = []

let draggedPoster = null

addPostersButton.addEventListener('click', () => {
  posterInput.click()
})

posterInput.addEventListener('change', () => {
  const files = posterInput.files

  for (const file of files) {
    const poster = {
      id: crypto.randomUUID(),
      file: file,
      url: URL.createObjectURL(file),
    }

    posters.push(poster)
  }

  renderPosters()

  posterInput.value = ''
})

// Settings

columnsInput.addEventListener('input', () => {
  settings.columns = Number(columnsInput.value)
  updateGrid()
})

gapInput.addEventListener('input', () => {
  settings.gap = Number(gapInput.value)
  updateGrid()
})

backgroundInput.addEventListener('input', () => {
  settings.background = backgroundInput.value
  updateGrid()
})

// Render

function renderPosters() {
  posterGrid.innerHTML = ''

  for (const posterData of posters) {
    const poster = document.createElement('div')

    poster.classList.add('poster')
    poster.draggable = true
    poster.dataset.id = posterData.id

    const image = document.createElement('img')
    image.src = posterData.url

    const deleteButton = document.createElement('button')
    deleteButton.classList.add('delete-button')
    deleteButton.textContent = '×'

    deleteButton.addEventListener('click', (event) => {
      event.stopPropagation()

      removePoster(posterData.id)
    })

    poster.append(image)
    posterGrid.append(poster)
    poster.append(deleteButton)

    setupDragAndDrop(poster)
  }

  updateGrid()
}

// Delete poster

function removePoster(id) {
  const index = posters.findIndex((poster) => poster.id === id)

  if (index === -1) {
    return
  }

  const poster = posters[index]

  URL.revokeObjectURL(poster.url)

  posters.splice(index, 1)

  renderPosters()
}

// Drag & drop

function setupDragAndDrop(poster) {
  poster.addEventListener('dragstart', () => {
    draggedPoster = poster
    poster.classList.add('dragging')
  })

  poster.addEventListener('dragend', () => {
    draggedPoster = null
    poster.classList.remove('dragging')

    removeDropIndicator()
  })

  poster.addEventListener('dragover', (event) => {
    event.preventDefault()

    if (poster === draggedPoster) {
      return
    }

    const rect = poster.getBoundingClientRect()
    const mouseX = event.clientX

    const isLeftHalf = mouseX < rect.left + rect.width / 2

    showDropIndicator(poster, isLeftHalf)
  })

  poster.addEventListener('dragleave', (event) => {
    if (!poster.contains(event.relatedTarget)) {
      removeDropIndicator()
    }
  })

  poster.addEventListener('drop', (event) => {
    event.preventDefault()

    if (poster === draggedPoster) {
      return
    }

    const rect = poster.getBoundingClientRect()
    const mouseX = event.clientX

    const isLeftHalf = mouseX < rect.left + rect.width / 2

    movePoster(poster, isLeftHalf)

    removeDropIndicator()
    renderPosters()
  })
}

// Indicator

function showDropIndicator(poster, isLeft) {
  removeDropIndicator()

  const indicator = document.createElement('div')
  indicator.classList.add('drop-indicator')

  const rect = poster.getBoundingClientRect()
  const gridRect = posterGrid.getBoundingClientRect()

  if (isLeft) {
    indicator.style.left = `${rect.left - gridRect.left - 2}px`
  } else {
    indicator.style.left = `${rect.right - gridRect.left - 1}px`
  }

  indicator.style.top = `${rect.top - gridRect.top}px`

  posterGrid.append(indicator)
}

function removeDropIndicator() {
  const indicator = document.querySelector('.drop-indicator')

  if (indicator) {
    indicator.remove()
  }
}

function movePoster(targetPoster, insertBefore) {
  const draggedId = draggedPoster.dataset.id
  const targetId = targetPoster.dataset.id

  const draggedIndex = posters.findIndex((poster) => poster.id === draggedId)

  let targetIndex = posters.findIndex((poster) => poster.id === targetId)

  const draggedData = posters[draggedIndex]

  posters.splice(draggedIndex, 1)

  if (draggedIndex < targetIndex) {
    targetIndex--
  }

  if (!insertBefore) {
    targetIndex++
  }

  posters.splice(targetIndex, 0, draggedData)
}

// Update

function updateGrid() {
  posterGrid.style.gridTemplateColumns = `repeat(${settings.columns}, 180px)`

  posterGrid.style.gap = `${settings.gap}px`

  document.body.style.background = settings.background
}

// Title

titleInput.addEventListener('input', () => {
  topsterTitle.textContent = titleInput.value
})

// Save Pic

saveButton.addEventListener('click', () => {
  saveAsPng()
})

function saveAsPng() {
  if (posters.length === 0) {
    return
  }

  const posterWidth = 180
  const posterHeight = 270
  const titleHeight = titleInput.value.trim() ? 70 : 0
  const padding = 20

  const rows = Math.ceil(posters.length / settings.columns)

  const canvasWidth =
    padding * 2 +
    settings.columns * posterWidth +
    (settings.columns - 1) * settings.gap

  const canvasHeight =
    padding * 2 + titleHeight + rows * posterHeight + (rows - 1) * settings.gap

  const canvas = document.createElement('canvas')

  canvas.width = canvasWidth
  canvas.height = canvasHeight

  const context = canvas.getContext('2d')

  // Bg
  context.fillStyle = settings.background
  context.fillRect(0, 0, canvasWidth, canvasHeight)

  // Title
  if (titleInput.value.trim()) {
    context.fillStyle = '#ffffff'
    context.font = 'bold 32px Arial'
    context.textAlign = 'center'
    context.textBaseline = 'middle'

    context.fillText(
      titleInput.value.trim(),
      canvasWidth / 2,
      padding + titleHeight / 2,
    )
  }

  // Posters
  posters.forEach((posterData, index) => {
    const image = new Image()

    image.onload = () => {
      const column = index % settings.columns
      const row = Math.floor(index / settings.columns)

      const x = padding + column * (posterWidth + settings.gap)

      const y = padding + titleHeight + row * (posterHeight + settings.gap)

      context.drawImage(image, x, y, posterWidth, posterHeight)

      if (index === posters.length - 1) {
        downloadCanvas(canvas)
      }
    }

    image.src = posterData.url
  })
}

function downloadCanvas(canvas) {
  const link = document.createElement('a')

  const title = titleInput.value.trim() || 'topster'

  link.download = `${title}.png`
  link.href = canvas.toDataURL('image/png')

  link.click()
}
