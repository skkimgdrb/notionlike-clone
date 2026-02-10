"use client"

import React, { useState, useRef, useEffect, useCallback } from "react"
import {
  MoreHorizontal,
  Star,
  MessageSquare,
  Clock,
  ChevronRight,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useNotionStore } from "@/lib/store"
import * as pageActions from "@/lib/actions/pages"

function useDebouncedCallback<T extends (...args: Parameters<T>) => void>(
  callback: T,
  delay: number
) {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const callbackRef = useRef(callback)
  callbackRef.current = callback

  const debounced = useCallback(
    (...args: Parameters<T>) => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
      timeoutRef.current = setTimeout(
        () => callbackRef.current(...args),
        delay
      )
    },
    [delay]
  )

  useEffect(() => () => { if (timeoutRef.current) clearTimeout(timeoutRef.current) }, [])
  return debounced
}
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const PAGE_ICONS = [
  "📄", "📝", "📋", "📌", "📎", "📁", "🗂️", "📚",
  "📖", "✏️", "🖊️", "💡", "🎯", "🚀", "⭐", "🏠",
  "🔥", "💎", "🎨", "🎵", "🌍", "🌟", "💻", "📊",
  "📈", "🔔", "⚡", "🛠️", "🔧", "💬", "📱", "🎮",
]

export function PageHeader({ pageId }: { pageId: string }) {
  const {
    pages,
    sidebarOpen,
    setSidebarOpen,
    toggleFavorite,
    updatePageIcon,
    deletePage,
    duplicatePage,
  } = useNotionStore()
  const page = pages.find((p) => p.id === pageId)

  if (!page) return null

  // Build breadcrumb
  const breadcrumb: { id: string; title: string; icon?: string }[] = []
  let current = page
  while (current) {
    breadcrumb.unshift({
      id: current.id,
      title: current.title || "제목 없음",
      icon: current.icon,
    })
    const parent = pages.find((p) => p.id === current?.parentId)
    current = parent || (null as unknown as typeof current)
  }

  return (
    <header className="flex h-[45px] flex-shrink-0 items-center justify-between border-b border-border bg-background px-3">
      <div className="flex items-center gap-1 overflow-hidden">
        {!sidebarOpen && (
          <button
            className="mr-1 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent"
            onClick={() => setSidebarOpen(true)}
            aria-label="사이드바 열기"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        )}

        {/* Breadcrumb */}
        <nav className="flex items-center gap-1 overflow-hidden" aria-label="경로">
          {breadcrumb.map((item, idx) => (
            <React.Fragment key={item.id}>
              {idx > 0 && (
                <ChevronRight className="h-3 w-3 flex-shrink-0 text-muted-foreground" />
              )}
              <button
                className="flex items-center gap-1 truncate rounded-sm px-1.5 py-1 text-[14px] text-foreground/80 transition-colors hover:bg-accent"
                onClick={() => useNotionStore.getState().setActivePageId(item.id)}
              >
                <span className="flex-shrink-0 text-sm">{item.icon}</span>
                <span className="truncate">{item.title}</span>
              </button>
            </React.Fragment>
          ))}
        </nav>
      </div>

      <div className="flex items-center gap-0.5">
        <button
          className="flex h-7 w-7 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent"
          onClick={() => toggleFavorite(pageId)}
          aria-label={page.isFavorite ? "즐겨찾기 해제" : "즐겨찾기에 추가"}
        >
          <Star
            className={cn(
              "h-4 w-4",
              page.isFavorite && "fill-yellow-400 text-yellow-400"
            )}
          />
        </button>
        <button className="flex h-7 w-7 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent" aria-label="댓글">
          <MessageSquare className="h-4 w-4" />
        </button>
        <button className="flex h-7 w-7 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent" aria-label="기록">
          <Clock className="h-4 w-4" />
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className="flex h-7 w-7 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent"
              aria-label="페이지 옵션"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[220px]">
            <DropdownMenuItem onClick={() => duplicatePage(pageId)}>
              복제
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => deletePage(pageId)}
              className="text-destructive focus:text-destructive"
            >
              삭제
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}

export function PageTitle({ pageId }: { pageId: string }) {
  const { pages, updatePageTitleOptimistic, updatePageIcon } = useNotionStore()
  const page = pages.find((p) => p.id === pageId)
  const titleRef = useRef<HTMLDivElement>(null)
  const [showIconPicker, setShowIconPicker] = useState(false)
  const isComposing = useRef(false)

  const debouncedSaveTitle = useDebouncedCallback(
    (id: string, title: string) => {
      pageActions.updatePageTitle(id, title)
    },
    400
  )

  const handleTitleChange = useCallback(
    (title: string) => {
      updatePageTitleOptimistic(pageId, title)
      debouncedSaveTitle(pageId, title)
    },
    [pageId, updatePageTitleOptimistic, debouncedSaveTitle]
  )

  useEffect(() => {
    if (!titleRef.current) return
    if (document.activeElement === titleRef.current) return
    if (titleRef.current.textContent !== (page?.title || "")) {
      titleRef.current.textContent = page?.title || ""
    }
  }, [page?.title, pageId])

  if (!page) return null

  return (
    <div className="mb-4 mt-12">
      {/* Icon */}
      <div className="relative mb-2">
        <button
          className="flex h-[78px] w-[78px] items-center justify-center rounded-md text-[60px] leading-none transition-colors hover:bg-accent"
          onClick={() => setShowIconPicker(!showIconPicker)}
          aria-label="아이콘 변경"
        >
          {page.icon || "📄"}
        </button>

        {showIconPicker && (
          <div className="absolute left-0 top-full z-50 mt-1 grid w-[320px] grid-cols-8 gap-0.5 rounded-lg border border-border bg-popover p-3 shadow-lg">
            {PAGE_ICONS.map((icon) => (
              <button
                key={icon}
                className="flex h-9 w-9 items-center justify-center rounded-md text-xl transition-colors hover:bg-accent"
                onClick={() => {
                  updatePageIcon(pageId, icon)
                  setShowIconPicker(false)
                }}
              >
                {icon}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Title */}
      <div
        ref={titleRef}
        contentEditable
        suppressContentEditableWarning
        className="min-h-[1.2em] w-full text-[40px] font-bold leading-tight text-foreground placeholder:text-muted-foreground/30 focus:outline-none empty:before:text-muted-foreground/30 empty:before:content-['제목_없음']"
        onCompositionStart={() => {
          isComposing.current = true
        }}
        onCompositionEnd={(e) => {
          isComposing.current = false
          handleTitleChange((e.target as HTMLDivElement).textContent || "")
        }}
        onInput={(e) => {
          if (!isComposing.current) {
            handleTitleChange((e.target as HTMLDivElement).textContent || "")
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault()
          }
        }}
        role="textbox"
        tabIndex={0}
        aria-label="페이지 제목"
      />
    </div>
  )
}
