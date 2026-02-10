"use client"

import React, { useState } from "react"
import {
  Search,
  Plus,
  ChevronRight,
  ChevronDown,
  MoreHorizontal,
  Star,
  Trash2,
  Copy,
  Clock,
  Settings,
  FileText,
  Home,
  LogOut,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useNotionStore } from "@/lib/store"
import { signOut } from "@/lib/actions/auth"
import type { NotionPage } from "@/lib/types"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

function PageTreeItem({
  page,
  depth = 0,
}: {
  page: NotionPage
  depth?: number
}) {
  const {
    pages,
    activePageId,
    setActivePageId,
    addPage,
    deletePage,
    toggleFavorite,
    duplicatePage,
  } = useNotionStore()
  const [expanded, setExpanded] = useState(false)
  const [hovered, setHovered] = useState(false)

  const childPages = pages.filter((p) => p.parentId === page.id)
  const hasChildren = childPages.length > 0
  const isActive = activePageId === page.id

  return (
    <div>
      <div
        className={cn(
          "group flex items-center h-[30px] w-full cursor-pointer select-none text-sm transition-colors",
          isActive
            ? "bg-sidebar-accent text-sidebar-accent-foreground"
            : "text-sidebar-foreground hover:bg-sidebar-accent/60"
        )}
        style={{ paddingLeft: `${12 + depth * 16}px` }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={() => setActivePageId(page.id)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter") setActivePageId(page.id)
        }}
      >
        <button
          className={cn(
            "mr-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-sm transition-colors hover:bg-sidebar-accent",
            !hasChildren && "invisible"
          )}
          onClick={(e) => {
            e.stopPropagation()
            setExpanded(!expanded)
          }}
          aria-label={expanded ? "접기" : "펼치기"}
        >
          {expanded ? (
            <ChevronDown className="h-3.5 w-3.5 text-sidebar-foreground/60" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 text-sidebar-foreground/60" />
          )}
        </button>

        <span className="mr-1.5 flex-shrink-0 text-sm leading-none">
          {page.icon || "📄"}
        </span>

        <span className="flex-1 truncate text-[14px] leading-tight">
          {page.title || "제목 없음"}
        </span>

        <div
          className={cn(
            "flex items-center gap-0.5 pr-2 transition-opacity",
            hovered ? "opacity-100" : "opacity-0"
          )}
        >
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className="flex h-5 w-5 items-center justify-center rounded-sm hover:bg-sidebar-accent"
                onClick={(e) => e.stopPropagation()}
                aria-label="더보기"
              >
                <MoreHorizontal className="h-3.5 w-3.5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              side="right"
              className="w-[220px]"
            >
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation()
                  toggleFavorite(page.id)
                }}
              >
                <Star
                  className={cn(
                    "mr-2 h-4 w-4",
                    page.isFavorite && "fill-yellow-400 text-yellow-400"
                  )}
                />
                {page.isFavorite ? "즐겨찾기 해제" : "즐겨찾기에 추가"}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation()
                  duplicatePage(page.id)
                }}
              >
                <Copy className="mr-2 h-4 w-4" />
                복제
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation()
                  deletePage(page.id)
                }}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                삭제
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <button
            className="flex h-5 w-5 items-center justify-center rounded-sm hover:bg-sidebar-accent"
            onClick={(e) => {
              e.stopPropagation()
              addPage(page.id)
              setExpanded(true)
            }}
            aria-label="하위 페이지 추가"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {expanded && hasChildren && (
        <div>
          {childPages.map((child) => (
            <PageTreeItem key={child.id} page={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  )
}

export function NotionSidebar() {
  const {
    pages,
    searchQuery,
    setSearchQuery,
    addPage,
    sidebarOpen,
    setSidebarOpen,
  } = useNotionStore()
  const [searchOpen, setSearchOpen] = useState(false)

  const rootPages = pages.filter((p) => !p.parentId)
  const favoritePages = pages.filter((p) => p.isFavorite)

  const filteredPages = searchQuery
    ? pages.filter(
        (p) =>
          p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.content.some((b) =>
            b.content.toLowerCase().includes(searchQuery.toLowerCase())
          )
      )
    : []

  if (!sidebarOpen) {
    return (
      <div className="fixed left-0 top-0 z-20 flex h-screen w-[40px] flex-col items-center border-r border-sidebar-border bg-sidebar pt-3">
        <button
          className="flex h-7 w-7 items-center justify-center rounded-sm text-sidebar-foreground/60 transition-colors hover:bg-sidebar-accent"
          onClick={() => setSidebarOpen(true)}
          aria-label="사이드바 열기"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    )
  }

  return (
    <aside className="flex h-screen w-[240px] flex-shrink-0 flex-col border-r border-sidebar-border bg-sidebar">
      {/* Workspace header */}
      <div className="flex h-[45px] items-center justify-between px-3">
        <div className="flex items-center gap-2">
          <div className="flex h-5 w-5 items-center justify-center rounded-sm bg-foreground text-[10px] font-semibold text-background">
            N
          </div>
          <span className="text-[14px] font-semibold text-sidebar-foreground">
            {"내 워크스페이스"}
          </span>
        </div>
        <div className="flex items-center gap-0.5">
          <button
            className="flex h-7 w-7 items-center justify-center rounded-sm text-sidebar-foreground/60 transition-colors hover:bg-sidebar-accent"
            onClick={() => setSidebarOpen(false)}
            aria-label="사이드바 닫기"
          >
            <ChevronRight className="h-4 w-4 rotate-180" />
          </button>
        </div>
      </div>

      {/* Quick actions */}
      <div className="flex flex-col gap-0.5 px-1 pb-1">
        <button
          className="flex h-[30px] items-center gap-2 rounded-sm px-3 text-[14px] text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent/60"
          onClick={() => setSearchOpen(!searchOpen)}
        >
          <Search className="h-4 w-4" />
          <span>검색</span>
        </button>
        <button className="flex h-[30px] items-center gap-2 rounded-sm px-3 text-[14px] text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent/60">
          <Home className="h-4 w-4" />
          <span>홈</span>
        </button>
        <button className="flex h-[30px] items-center gap-2 rounded-sm px-3 text-[14px] text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent/60">
          <Clock className="h-4 w-4" />
          <span>최근 페이지</span>
        </button>
        <button className="flex h-[30px] items-center gap-2 rounded-sm px-3 text-[14px] text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent/60">
          <Settings className="h-4 w-4" />
          <span>설정</span>
        </button>
      </div>

      {/* Search input */}
      {searchOpen && (
        <div className="px-2 pb-2">
          <div className="flex items-center gap-2 rounded-md border border-sidebar-border bg-background px-2 py-1.5">
            <Search className="h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="검색..."
              className="flex-1 bg-transparent text-[13px] text-foreground placeholder:text-muted-foreground focus:outline-none"
              autoFocus
            />
          </div>
          {searchQuery && (
            <div className="mt-1 rounded-md border border-sidebar-border bg-background py-1">
              {filteredPages.length > 0 ? (
                filteredPages.map((page) => (
                  <SearchResultItem key={page.id} page={page} />
                ))
              ) : (
                <div className="px-3 py-2 text-[13px] text-muted-foreground">
                  결과 없음
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <ScrollArea className="flex-1">
        {/* Favorites section */}
        {favoritePages.length > 0 && (
          <div className="px-1 pb-2">
            <div className="flex h-[30px] items-center px-3">
              <span className="text-[12px] font-medium text-sidebar-foreground/50">
                즐겨찾기
              </span>
            </div>
            {favoritePages.map((page) => (
              <PageTreeItem key={`fav-${page.id}`} page={page} />
            ))}
          </div>
        )}

        {/* Private section */}
        <div className="px-1 pb-2">
          <div className="group flex h-[30px] items-center justify-between px-3">
            <span className="text-[12px] font-medium text-sidebar-foreground/50">
              개인 페이지
            </span>
            <button
              className="flex h-5 w-5 items-center justify-center rounded-sm text-sidebar-foreground/50 opacity-0 transition-opacity hover:bg-sidebar-accent group-hover:opacity-100"
              onClick={() => addPage()}
              aria-label="새 페이지 추가"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
          {rootPages.map((page) => (
            <PageTreeItem key={page.id} page={page} />
          ))}
        </div>
      </ScrollArea>

      {/* New page button */}
      <div className="border-t border-sidebar-border px-1 py-1">
        <button
          className="flex h-[30px] w-full items-center gap-2 rounded-sm px-3 text-[14px] text-sidebar-foreground/60 transition-colors hover:bg-sidebar-accent/60"
          onClick={() => addPage()}
        >
          <Plus className="h-4 w-4" />
          <span>새 페이지</span>
        </button>
        <button className="flex h-[30px] w-full items-center gap-2 rounded-sm px-3 text-[14px] text-sidebar-foreground/60 transition-colors hover:bg-sidebar-accent/60">
          <FileText className="h-4 w-4" />
          <span>템플릿</span>
        </button>
        <form action={signOut} className="w-full">
          <button
            type="submit"
            className="flex h-[30px] w-full items-center gap-2 rounded-sm px-3 text-[14px] text-sidebar-foreground/60 transition-colors hover:bg-sidebar-accent/60"
          >
            <LogOut className="h-4 w-4" />
            <span>로그아웃</span>
          </button>
        </form>
      </div>
    </aside>
  )
}

function SearchResultItem({ page }: { page: NotionPage }) {
  const { setActivePageId, setSearchQuery } = useNotionStore()

  return (
    <button
      className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[13px] text-foreground transition-colors hover:bg-accent"
      onClick={() => {
        setActivePageId(page.id)
        setSearchQuery("")
      }}
    >
      <span className="flex-shrink-0">{page.icon || "📄"}</span>
      <span className="truncate">{page.title || "제목 없음"}</span>
    </button>
  )
}
