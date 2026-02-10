"use client"

import { useEffect } from "react"
import { NotionSidebar } from "@/components/notion-sidebar"
import { PageEditor } from "@/components/page-editor"
import { useNotionStore } from "@/lib/store"

export function NotionApp() {
  const refreshPages = useNotionStore((s) => s.refreshPages)

  useEffect(() => {
    refreshPages()
  }, [refreshPages])

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background">
      <NotionSidebar />
      <PageEditor />
    </div>
  )
}
