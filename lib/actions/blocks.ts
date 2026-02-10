"use server"

import type { BlockType } from "@/lib/types"
import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

export async function updateBlock(
  pageId: string,
  blockId: string,
  updates: { content?: string; type?: BlockType; checked?: boolean }
) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return

  const { data: page } = await supabase
    .from("pages")
    .select("id")
    .eq("id", pageId)
    .eq("user_id", user.id)
    .single()

  if (!page) return

  const data: Record<string, unknown> = { updated_at: new Date().toISOString() }
  if (updates.content !== undefined) data.content = updates.content
  if (updates.type !== undefined) data.type = updates.type
  if (updates.checked !== undefined) data.checked = updates.checked

  await supabase.from("blocks").update(data).eq("id", blockId).eq("page_id", pageId)
  revalidatePath("/")
}

export async function addBlock(
  pageId: string,
  afterBlockId?: string,
  type: BlockType = "text"
) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return

  const { data: page } = await supabase
    .from("pages")
    .select("id")
    .eq("id", pageId)
    .eq("user_id", user.id)
    .single()

  if (!page) return

  const { data: blocks } = await supabase
    .from("blocks")
    .select("id, order")
    .eq("page_id", pageId)
    .is("parent_id", null)
    .order("order", { ascending: true })
    .order("id", { ascending: true })

  const blockList = blocks ?? []
  const insertIndex = afterBlockId
    ? blockList.findIndex((b) => b.id === afterBlockId) + 1
    : blockList.length

  await supabase.from("blocks").insert({
    page_id: pageId,
    type,
    content: "",
    order: insertIndex,
  })

  for (let i = insertIndex; i < blockList.length; i++) {
    await supabase
      .from("blocks")
      .update({ order: i + 1 })
      .eq("id", blockList[i].id)
  }

  revalidatePath("/")
}

export async function deleteBlock(pageId: string, blockId: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return

  const { data: page } = await supabase
    .from("pages")
    .select("id")
    .eq("id", pageId)
    .eq("user_id", user.id)
    .single()

  if (!page) return

  const { data: block } = await supabase
    .from("blocks")
    .select("id")
    .eq("id", blockId)
    .eq("page_id", pageId)
    .single()

  if (!block) return

  await supabase.from("blocks").delete().eq("id", blockId)
  await supabase.from("blocks").delete().eq("parent_id", blockId)

  const { data: remaining } = await supabase
    .from("blocks")
    .select("id")
    .eq("page_id", pageId)
    .is("parent_id", null)

  if (!remaining || remaining.length === 0) {
    await supabase.from("blocks").insert({
      page_id: pageId,
      type: "text",
      content: "",
      order: 0,
    })
  }

  revalidatePath("/")
}
