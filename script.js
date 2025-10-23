// Exibe o placeholder em campos contenteditable vazios
function updatePlaceholders() {
  const titleWrapper = document.getElementById("title-wrapper")
  const promptTitle = document.getElementById("prompt-title")
  const contentWrapper = document.getElementById("content-wrapper")
  const promptContent = document.getElementById("prompt-content")

  if (promptTitle.innerText.trim() === "" && titleWrapper) {
    titleWrapper.classList.add("is-empty")
  } else if (titleWrapper) {
    titleWrapper.classList.remove("is-empty")
  }

  if (promptContent.innerText.trim() === "" && contentWrapper) {
    contentWrapper.classList.add("is-empty")
  } else if (contentWrapper) {
    contentWrapper.classList.remove("is-empty")
  }
}

document.addEventListener("DOMContentLoaded", () => {
  updatePlaceholders()
  document
    .getElementById("prompt-title")
    .addEventListener("input", updatePlaceholders)
  document
    .getElementById("prompt-content")
    .addEventListener("input", updatePlaceholders)
})

// Chave para identificar os dados salvos pela nossa aplicação no navegador
const STORAGE_KEY = "prompts_storage"

// Estado para carregar os prompts salvos e exibir na interface
const state = {
  prompts: [],
  selectedId: null,
}

// Seleciona elementos por ID
const elements = {
  promptTitle: document.getElementById("prompt-title"),
  promptContent: document.getElementById("prompt-content"),
  titleWrapper: document.getElementById("title-wrapper"),
  contentWrapper: document.getElementById("content-wrapper"),
  btnOpen: document.getElementById("btn-open"),
  btnCollapse: document.getElementById("btn-collapse"),
  sidebar: document.querySelector(".sidebar"),
  btnSave: document.getElementById("btn-save"),
  list: document.getElementById("prompt-list"),
  search: document.getElementById("search-input"),
  btnNew: document.getElementById("btn-new"),
  btnCopy: document.getElementById("btn-copy"),
}

// Atualiza o estado do wrapper conforme o conteúdo do elemento
function updateEditableWrapperState(element, wrapper) {
  const hasText = element.textContent.trim().length > 0

  wrapper.classList.toggle("is-empty", !hasText)
}

// Função para abrir e fechar a sidebar
function openSidebar() {
  if (window.innerWidth <= 950) {
    elements.sidebar.classList.add("open")
    elements.btnOpen.style.display = "none"
  } else {
    elements.sidebar.style.display = "flex"
    elements.btnOpen.style.display = "none"
  }
}

function closeSidebar() {
  if (window.innerWidth <= 950) {
    elements.sidebar.classList.remove("open")
    elements.btnOpen.style.display = "block"
  } else {
    elements.sidebar.style.display = "none"
    elements.btnOpen.style.display = "block"
  }
}

// Atualiza o estado de todos os elementos editáveis
function updateAllEditableStates() {
  updateEditableWrapperState(elements.promptTitle, elements.titleWrapper)
  updateEditableWrapperState(elements.promptContent, elements.contentWrapper)
}

// Adiciona ouvintes de evento para atualizar wrappers em tempo real
function attachAllEditableHandlers() {
  elements.promptTitle.addEventListener("input", function () {
    updateEditableWrapperState(elements.promptTitle, elements.titleWrapper)
  })
  elements.promptContent.addEventListener("input", function () {
    updateEditableWrapperState(elements.promptContent, elements.contentWrapper)
  })
  // Atualiza o estado inicial
  updateAllEditableStates()
}

function save() {
  const title = elements.promptTitle.textContent.trim()
  const content = elements.promptContent.textContent.trim()

  if (!title || !content) {
    alert("Título e conteúdo são obrigatórios!")
    return
  }

  // Editando o prompt selecionado existente
  if (state.selectedId) {
    // Editando um prompt existente
    const existingPrompt = state.prompts.find((p) => p.id === state.selectedId)

    if (existingPrompt) {
      existingPrompt.title = title || "Sem título"
      existingPrompt.content = content || "Sem conteúdo"
    }
  } else {
    // Criando um novo prompt
    const newPrompt = {
      id: Date.now().toString(36),
      title,
      content,
    }
    // Adiciona o novo prompt ao estado no começo da lista
    state.prompts.unshift(newPrompt)
    state.selectedId = newPrompt.id
  }
  renderList(elements.search.value)
  persist()
  alert("Prompt salvo com sucesso!")
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.prompts))
  } catch (error) {
    console.error("Erro ao salvar no localStorage:", error)
  }
}

function load() {
  try {
    const storage = localStorage.getItem(STORAGE_KEY)
    state.prompts = storage ? JSON.parse(storage) : []
    state.selectedId = null
  } catch (error) {
    console.error("Erro ao carregar do localStorage:", error)
  }
}

function createPromptItem(prompt) {
  return `
    <li class="prompt-item" data-id="${prompt.id}" data-action="select">
      <div class="prompt-item-content">
        <span class="prompt-item-title">${prompt.title}</span>
        <span class="prompt-item-description">${prompt.content}</span>
      </div>
      <button class="btn-icon" title="Remover" data-action="remove">
        <img src="/assets/remove.svg" alt="Remover" class="icon icon-trash" />
      </button>
    </li>
  `
}

function renderList(filterText = "") {
  const filteredPrompts = state.prompts
    .filter((prompt) =>
      prompt.title.toLowerCase().includes(filterText.toLowerCase().trim())
    )
    .map((p) => createPromptItem(p))
    .join("")

  elements.list.innerHTML = filteredPrompts
}

function newPrompt() {
  // Limpa os campos para adicionar um novo prompt
  state.selectedId = null
  elements.promptTitle.textContent = ""
  elements.promptContent.textContent = ""
  updateAllEditableStates()
  elements.promptTitle.focus()
}

function copySelected() {
  try {
    const content = elements.promptContent
    navigator.clipboard.writeText(content.innerHTML)
    return alert("Conteúdo copiado para a área de transferência!")
  } catch (error) {
    console.error("Erro ao copiar para a área de transferência:", error)
  }
}

// Eventos
elements.btnSave.addEventListener("click", save)
elements.btnNew.addEventListener("click", newPrompt)
elements.btnCopy.addEventListener("click", copySelected)
// evento de busca
elements.search.addEventListener("input", function (event) {
  renderList(event.target.value)
})

// evento de clique na lista
elements.list.addEventListener("click", function (event) {
  const removeBtn = event.target.closest('button[data-action="remove"]')
  const item = event.target.closest("[data-id]")

  if (!item) return

  // Retorna o ID do prompt clicado
  const id = item.getAttribute("data-id")
  // Apos pegar o id ele joga no estado
  state.selectedId = id

  if (removeBtn) {
    // Remover prompt
    state.prompts = state.prompts.filter((p) => p.id !== id)
    renderList(elements.search.value)
    persist()
    return
  }

  if (event.target.closest('[data-action="select"]')) {
    // Selecionar prompt
    const prompt = state.prompts.find((p) => p.id === id)
    if (prompt) {
      elements.promptTitle.textContent = prompt.title
      elements.promptContent.textContent = prompt.content
      state.selectedId = prompt.id
      updateAllEditableStates()
    }
  }
})

// Função de inicialização
function init() {
  load()
  renderList("")
  attachAllEditableHandlers()
  updateAllEditableStates()

  // Estado inicial: sidebar aberta, botão de abrir escondido
  if (window.innerWidth <= 950) {
    elements.sidebar.classList.remove("open")
    elements.sidebar.style.display = ""
    elements.btnOpen.style.display = "block"
  } else {
    elements.sidebar.style.display = ""
    elements.btnOpen.style.display = "none"
  }

  // Responsivo: fecha sidebar ao redimensionar para mobile
  window.addEventListener("resize", () => {
    if (window.innerWidth <= 950) {
      elements.sidebar.classList.remove("open")
      elements.sidebar.style.display = ""
      elements.btnOpen.style.display = "block"
    } else {
      elements.sidebar.classList.remove("open")
      elements.sidebar.style.display = ""
      elements.btnOpen.style.display = "none"
    }
  })

  // Eventos para abrir/fechar sidebar
  elements.btnOpen.addEventListener("click", openSidebar)
  elements.btnCollapse.addEventListener("click", closeSidebar)
}

// Executa a inicialização ao carregar o script
init()
