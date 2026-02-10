"use client"

import React from "react"
import { useNotionStore } from "@/lib/store"
import { PageHeader, PageTitle } from "@/components/page-header"
import { BlockEditor } from "@/components/block-editor"
import { ScrollArea } from "@/components/ui/scroll-area"
import { FileText } from "lucide-react"

export function PageEditor() {
  const { activePageId, pages } = useNotionStore()

  if (!activePageId || !pages.find((p) => p.id === activePageId)) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center bg-background text-muted-foreground">
        <FileText className="mb-4 h-12 w-12 text-muted-foreground/30" />
        <p className="text-lg">페이지를 선택하세요</p>
        <p className="mt-1 text-sm text-muted-foreground/60">
          사이드바에서 페이지를 선택하거나 새 페이지를 만들어 보세요
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-background">
      <PageHeader pageId={activePageId} />
      <ScrollArea className="flex-1">
        <div className="mx-auto w-full max-w-[900px] px-24 pb-32">
          <PageTitle pageId={activePageId} />
          <BlockEditor pageId={activePageId} />
        </div>
      </ScrollArea>
    </div>
  )
}
