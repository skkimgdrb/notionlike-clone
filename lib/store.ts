import { create } from "zustand"
import type { NotionPage, NotionBlock } from "./types"
import * as pageActions from "./actions/pages"
import * as blockActions from "./actions/blocks"

interface NotionStore {
  pages: NotionPage[]
  activePageId: string | null
  searchQuery: string
  sidebarOpen: boolean
  isLoading: boolean

  setActivePageId: (id: string | null) => void
  setSearchQuery: (query: string) => void
  setSidebarOpen: (open: boolean) => void

  refreshPages: () => Promise<void>

  addPage: (parentId?: string) => Promise<string | null>
  deletePage: (id: string) => Promise<void>
  updatePageTitle: (id: string, title: string) => Promise<void>
  updatePageTitleOptimistic: (id: string, title: string) => void
  updatePageIcon: (id: string, icon: string) => Promise<void>
  toggleFavorite: (id: string) => Promise<void>
  updateBlock: (pageId: string, blockId: string, updates: Partial<NotionBlock>) => Promise<void>
  updateBlockOptimistic: (pageId: string, blockId: string, updates: Partial<NotionBlock>) => void
  addBlock: (pageId: string, afterBlockId?: string, type?: NotionBlock["type"]) => Promise<void>
  deleteBlock: (pageId: string, blockId: string) => Promise<void>
  duplicatePage: (id: string) => Promise<string | null>
}

export const useNotionStore = create<NotionStore>((set, get) => ({
  pages: [],
  activePageId: null,
  searchQuery: "",
  sidebarOpen: true,
  isLoading: false,

  setActivePageId: (id) => set({ activePageId: id }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  refreshPages: async () => {
    set({ isLoading: true })
    try {
      const pages = await pageActions.getPages()
      const { activePageId } = get()
      const newActiveId =
        activePageId && pages.some((p) => p.id === activePageId)
          ? activePageId
          : pages[0]?.id ?? null
      set({ pages, activePageId: newActiveId })
    } finally {
      set({ isLoading: false })
    }
  },

  addPage: async (parentId) => {
    const id = await pageActions.addPage(parentId)
    if (id) {
      await get().refreshPages()
      set({ activePageId: id })
    }
    return id
  },

  deletePage: async (id) => {
    await pageActions.deletePage(id)
    await get().refreshPages()
  },

  updatePageTitleOptimistic: (id, title) => {
    set((s) => ({
      pages: s.pages.map((p) =>
        p.id === id ? { ...p, title, updatedAt: new Date().toISOString() } : p
      ),
    }))
  },

  updatePageTitle: async (id, title) => {
    get().updatePageTitleOptimistic(id, title)
    await pageActions.updatePageTitle(id, title)
  },

  updatePageIcon: async (id, icon) => {
    await pageActions.updatePageIcon(id, icon)
    set((s) => ({
      pages: s.pages.map((p) =>
        p.id === id ? { ...p, icon, updatedAt: new Date().toISOString() } : p
      ),
    }))
  },

  toggleFavorite: async (id) => {
    await pageActions.toggleFavorite(id)
    set((s) => ({
      pages: s.pages.map((p) =>
        p.id === id ? { ...p, isFavorite: !p.isFavorite } : p
      ),
    }))
  },

  updateBlockOptimistic: (pageId, blockId, updates) => {
    set((s) => ({
      pages: s.pages.map((p) =>
        p.id === pageId
          ? {
              ...p,
              content: p.content.map((b) =>
                b.id === blockId ? { ...b, ...updates } : b
              ),
              updatedAt: new Date().toISOString(),
            }
          : p
      ),
    }))
  },

  updateBlock: async (pageId, blockId, updates) => {
    get().updateBlockOptimistic(pageId, blockId, updates)
    await blockActions.updateBlock(pageId, blockId, updates)
  },

  addBlock: async (pageId, afterBlockId, type = "text") => {
    await blockActions.addBlock(pageId, afterBlockId, type)
    await get().refreshPages()
  },

  deleteBlock: async (pageId, blockId) => {
    await blockActions.deleteBlock(pageId, blockId)
    await get().refreshPages()
  },

  duplicatePage: async (id) => {
    const newId = await pageActions.duplicatePage(id)
    if (newId) {
      await get().refreshPages()
      set({ activePageId: newId })
    }
    return newId
  },
}))
