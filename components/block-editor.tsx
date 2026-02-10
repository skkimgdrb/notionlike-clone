"use client"

import React, { useRef, useEffect, useState, useCallback } from "react"

function useDebouncedCallback<T extends (...args: Parameters<T>) => void>(
  callback: T,
  delay: number
) {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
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
  GripVertical,
  Plus,
  Trash2,
  Type,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  CheckSquare,
  ChevronRight,
  Quote,
  Minus,
  MessageSquare,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useNotionStore } from "@/lib/store"
import * as blockActions from "@/lib/actions/blocks"
import type { NotionBlock, BlockType } from "@/lib/types"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const BLOCK_TYPES: { type: BlockType; label: string; icon: React.ReactNode }[] =
  [
    { type: "text", label: "텍스트", icon: <Type className="h-4 w-4" /> },
    {
      type: "heading1",
      label: "제목 1",
      icon: <Heading1 className="h-4 w-4" />,
    },
    {
      type: "heading2",
      label: "제목 2",
      icon: <Heading2 className="h-4 w-4" />,
    },
    {
      type: "heading3",
      label: "제목 3",
      icon: <Heading3 className="h-4 w-4" />,
    },
    {
      type: "bulleted-list",
      label: "글머리 기호 목록",
      icon: <List className="h-4 w-4" />,
    },
    {
      type: "numbered-list",
      label: "번호 매기기 목록",
      icon: <ListOrdered className="h-4 w-4" />,
    },
    {
      type: "to-do",
      label: "할 일 목록",
      icon: <CheckSquare className="h-4 w-4" />,
    },
    {
      type: "toggle",
      label: "토글",
      icon: <ChevronRight className="h-4 w-4" />,
    },
    { type: "quote", label: "인용", icon: <Quote className="h-4 w-4" /> },
    {
      type: "divider",
      label: "구분선",
      icon: <Minus className="h-4 w-4" />,
    },
    {
      type: "callout",
      label: "콜아웃",
      icon: <MessageSquare className="h-4 w-4" />,
    },
  ]

function EditableContent({
  value,
  onChange,
  className,
  placeholder,
  onKeyDown,
}: {
  value: string
  onChange: (value: string) => void
  className?: string
  placeholder?: string
  onKeyDown?: (e: React.KeyboardEvent<HTMLDivElement>) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const isComposing = useRef(false)

  useEffect(() => {
    if (!ref.current) return
    if (document.activeElement === ref.current) return
    if (ref.current.textContent !== value) {
      ref.current.textContent = value
    }
  }, [value])

  return (
    <div
      ref={ref}
      contentEditable
      suppressContentEditableWarning
      className={cn(
        "min-h-[1.5em] w-full focus:outline-none",
        !value && "empty:before:text-muted-foreground/50 empty:before:content-[attr(data-placeholder)]",
        className
      )}
      data-placeholder={placeholder}
      onCompositionStart={() => {
        isComposing.current = true
      }}
      onCompositionEnd={(e) => {
        isComposing.current = false
        onChange((e.target as HTMLDivElement).textContent || "")
      }}
      onInput={(e) => {
        if (!isComposing.current) {
          onChange((e.target as HTMLDivElement).textContent || "")
        }
      }}
      onKeyDown={(e) => {
        if (isComposing.current) return
        onKeyDown?.(e)
      }}
      role="textbox"
      tabIndex={0}
      aria-label="블록 콘텐츠"
    />
  )
}

function BlockItem({
  block,
  pageId,
  index,
}: {
  block: NotionBlock
  pageId: string
  index: number
}) {
  const { updateBlock, updateBlockOptimistic, addBlock, deleteBlock } = useNotionStore()
  const [hovered, setHovered] = useState(false)
  const [toggleOpen, setToggleOpen] = useState(false)

  const debouncedSaveContent = useDebouncedCallback(
    (bid: string, content: string) => {
      blockActions.updateBlock(pageId, bid, { content })
    },
    400
  )

  const handleContentChange = useCallback(
    (content: string) => {
      updateBlockOptimistic(pageId, block.id, { content })
      debouncedSaveContent(block.id, content)
    },
    [pageId, block.id, updateBlockOptimistic, debouncedSaveContent]
  )

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault()
        addBlock(pageId, block.id, "text")
      }
      if (e.key === "Backspace" && block.content === "") {
        e.preventDefault()
        deleteBlock(pageId, block.id)
      }
    },
    [addBlock, deleteBlock, pageId, block.id, block.content]
  )

  if (block.type === "divider") {
    return (
      <div
        className="group flex items-center py-1"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div
          className={cn(
            "mr-1 flex items-center gap-0.5 transition-opacity",
            hovered ? "opacity-100" : "opacity-0"
          )}
        >
          <BlockActions pageId={pageId} block={block} />
        </div>
        <hr className="flex-1 border-border" />
      </div>
    )
  }

  const renderBlock = () => {
    switch (block.type) {
      case "heading1":
        return (
          <EditableContent
            value={block.content}
            onChange={handleContentChange}
            onKeyDown={handleKeyDown}
            className="text-[30px] font-bold leading-tight text-foreground"
            placeholder="제목 1"
          />
        )
      case "heading2":
        return (
          <EditableContent
            value={block.content}
            onChange={handleContentChange}
            onKeyDown={handleKeyDown}
            className="text-[24px] font-semibold leading-tight text-foreground"
            placeholder="제목 2"
          />
        )
      case "heading3":
        return (
          <EditableContent
            value={block.content}
            onChange={handleContentChange}
            onKeyDown={handleKeyDown}
            className="text-[20px] font-semibold leading-tight text-foreground"
            placeholder="제목 3"
          />
        )
      case "bulleted-list":
        return (
          <div className="flex items-start gap-2">
            <span className="mt-[3px] h-1.5 w-1.5 flex-shrink-0 rounded-full bg-foreground" />
            <EditableContent
              value={block.content}
              onChange={handleContentChange}
              onKeyDown={handleKeyDown}
              className="text-foreground"
              placeholder="목록"
            />
          </div>
        )
      case "numbered-list":
        return (
          <div className="flex items-start gap-2">
            <span className="mt-px min-w-[20px] flex-shrink-0 text-foreground">
              {index + 1}.
            </span>
            <EditableContent
              value={block.content}
              onChange={handleContentChange}
              onKeyDown={handleKeyDown}
              className="text-foreground"
              placeholder="목록"
            />
          </div>
        )
      case "to-do":
        return (
          <div className="flex items-start gap-2">
            <button
              className={cn(
                "mt-[3px] flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-sm border transition-colors",
                block.checked
                  ? "border-blue-500 bg-blue-500"
                  : "border-foreground/30 bg-transparent"
              )}
              onClick={() =>
                updateBlock(pageId, block.id, { checked: !block.checked })
              }
              aria-label={block.checked ? "완료 취소" : "완료 표시"}
            >
              {block.checked && (
                <svg
                  className="h-3 w-3 text-background"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={3}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              )}
            </button>
            <EditableContent
              value={block.content}
              onChange={handleContentChange}
              onKeyDown={handleKeyDown}
              className={cn(
                "text-foreground",
                block.checked && "text-muted-foreground line-through"
              )}
              placeholder="할 일"
            />
          </div>
        )
      case "toggle":
        return (
          <div>
            <div className="flex items-start gap-1">
              <button
                className="mt-[3px] flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-sm transition-colors hover:bg-accent"
                onClick={() => setToggleOpen(!toggleOpen)}
                aria-label={toggleOpen ? "토글 닫기" : "토글 열기"}
              >
                <ChevronRight
                  className={cn(
                    "h-3.5 w-3.5 text-foreground/60 transition-transform",
                    toggleOpen && "rotate-90"
                  )}
                />
              </button>
              <EditableContent
                value={block.content}
                onChange={(content) =>
                  updateBlock(pageId, block.id, { content })
                }
                onKeyDown={handleKeyDown}
                className="text-foreground"
                placeholder="토글"
              />
            </div>
            {toggleOpen && block.children && (
              <div className="ml-6 mt-1 border-l border-border pl-3">
                {block.children.map((child) => (
                  <div
                    key={child.id}
                    className="py-0.5 text-foreground"
                  >
                    {child.content}
                  </div>
                ))}
              </div>
            )}
          </div>
        )
      case "quote":
        return (
          <div className="border-l-[3px] border-foreground py-0.5 pl-4">
            <EditableContent
              value={block.content}
              onChange={handleContentChange}
              onKeyDown={handleKeyDown}
              className="text-foreground"
              placeholder="인용"
            />
          </div>
        )
      case "callout":
        return (
          <div className="flex items-start gap-3 rounded-md bg-accent p-4">
            <span className="flex-shrink-0 text-lg leading-none">💡</span>
            <EditableContent
              value={block.content}
              onChange={handleContentChange}
              onKeyDown={handleKeyDown}
              className="text-foreground"
              placeholder="콜아웃"
            />
          </div>
        )
      default:
        return (
          <EditableContent
            value={block.content}
            onChange={handleContentChange}
            onKeyDown={handleKeyDown}
            className="text-foreground"
            placeholder="'/'를 입력하면 명령어를 사용할 수 있습니다"
          />
        )
    }
  }

  return (
    <div
      className="group flex items-start"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div
        className={cn(
          "mr-1 flex flex-shrink-0 items-center gap-0.5 pt-[3px] transition-opacity",
          hovered ? "opacity-100" : "opacity-0"
        )}
      >
        <BlockActions pageId={pageId} block={block} />
      </div>
      <div className="min-w-0 flex-1">{renderBlock()}</div>
    </div>
  )
}

function BlockActions({
  pageId,
  block,
}: {
  pageId: string
  block: NotionBlock
}) {
  const { addBlock, deleteBlock, updateBlock } = useNotionStore()

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            className="flex h-6 w-6 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent"
            aria-label="블록 추가"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-[220px]">
          {BLOCK_TYPES.map((bt) => (
            <DropdownMenuItem
              key={bt.type}
              onClick={() => addBlock(pageId, block.id, bt.type)}
            >
              <span className="mr-2">{bt.icon}</span>
              {bt.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            className="flex h-6 w-6 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent"
            aria-label="블록 옵션"
          >
            <GripVertical className="h-3.5 w-3.5" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-[200px]">
          <DropdownMenuItem
            onClick={() => deleteBlock(pageId, block.id)}
            className="text-destructive focus:text-destructive"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            삭제
          </DropdownMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <DropdownMenuItem>
                <Type className="mr-2 h-4 w-4" />
                전환
                <ChevronRight className="ml-auto h-4 w-4" />
              </DropdownMenuItem>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="right" className="w-[200px]">
              {BLOCK_TYPES.filter((bt) => bt.type !== "divider").map((bt) => (
                <DropdownMenuItem
                  key={bt.type}
                  onClick={() =>
                    updateBlock(pageId, block.id, { type: bt.type })
                  }
                >
                  <span className="mr-2">{bt.icon}</span>
                  {bt.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}

export function BlockEditor({ pageId }: { pageId: string }) {
  const { pages, addBlock } = useNotionStore()
  const page = pages.find((p) => p.id === pageId)

  if (!page) return null

  return (
    <div className="flex flex-col gap-1 py-1">
      {page.content.map((block, index) => (
        <BlockItem
          key={block.id}
          block={block}
          pageId={pageId}
          index={index}
        />
      ))}
      <button
        className="mt-2 flex h-[30px] items-center gap-2 rounded-sm px-[30px] text-[14px] text-muted-foreground/50 transition-colors hover:bg-accent hover:text-muted-foreground"
        onClick={() => addBlock(pageId, undefined, "text")}
      >
        <Plus className="h-4 w-4" />
        <span>클릭하여 아래에 블록을 추가하세요</span>
      </button>
    </div>
  )
}
