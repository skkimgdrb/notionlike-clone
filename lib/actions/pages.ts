"use server"

import type { BlockType } from "@/lib/types"
import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

function mapBlock(b: {
  id: string
  type: string
  content: string
  order: number
  checked: boolean | null
  children: { id: string; type: string; content: string; checked: boolean | null }[]
}) {
  return {
    id: b.id,
    type: b.type as BlockType,
    content: b.content,
    checked: b.checked ?? undefined,
    children: b.children.map((c) => ({
      id: c.id,
      type: c.type as BlockType,
      content: c.content,
      checked: c.checked ?? undefined,
    })),
  }
}

export async function getPages() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return []

  const { data: pages } = await supabase
    .from("pages")
    .select("id, title, icon, cover_image, parent_id, is_favorite, created_at, updated_at")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false })

  if (!pages || pages.length === 0) return []

  const { data: allBlocks } = await supabase
    .from("blocks")
    .select("id, page_id, parent_id, type, content, order, checked")
    .in("page_id", pages.map((p) => p.id))
    .order("order", { ascending: true })

  const blocksByPage = new Map<string, typeof allBlocks>()
  allBlocks?.forEach((b) => {
    const arr = blocksByPage.get(b.page_id) ?? []
    arr.push(b)
    blocksByPage.set(b.page_id, arr)
  })

  const childMap = new Map<string, string[]>()
  pages.forEach((p) => {
    if (p.parent_id) {
      const arr = childMap.get(p.parent_id) ?? []
      arr.push(p.id)
      childMap.set(p.parent_id, arr)
    }
  })

  return pages.map((p) => {
    const pageBlocks = blocksByPage.get(p.id) ?? []
    const topBlocks = pageBlocks.filter((b) => !b.parent_id)
    const childrenMap = new Map<string, typeof pageBlocks>()
    pageBlocks.forEach((b) => {
      if (b.parent_id) {
        const arr = childrenMap.get(b.parent_id) ?? []
        arr.push(b)
        childrenMap.set(b.parent_id, arr)
      }
    })
    return {
      id: p.id,
      title: p.title ?? "",
      icon: p.icon ?? undefined,
      coverImage: p.cover_image ?? undefined,
      content: topBlocks
        .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id))
        .map((b) =>
          mapBlock({
            ...b,
            children: (childrenMap.get(b.id) ?? []).sort(
              (a, b) => a.order - b.order || a.id.localeCompare(b.id)
            ),
          })
        ),
      parentId: p.parent_id ?? undefined,
      children: childMap.get(p.id) ?? [],
      createdAt: p.created_at ?? new Date().toISOString(),
      updatedAt: p.updated_at ?? new Date().toISOString(),
      isFavorite: p.is_favorite ?? false,
    }
  })
}

export async function addPage(parentId?: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const { data: newPage, error } = await supabase
    .from("pages")
    .insert({
      user_id: user.id,
      parent_id: parentId ?? null,
      title: "",
      icon: "📄",
    })
    .select("id")
    .single()

  if (error || !newPage) return null

  await supabase.from("blocks").insert({
    page_id: newPage.id,
    type: "text",
    content: "",
    order: 0,
  })

  revalidatePath("/")
  return newPage.id
}

export async function deletePage(id: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return

  const { data: page } = await supabase
    .from("pages")
    .select("id")
    .eq("id", id)
    .eq("user_id", user.id)
    .single()

  if (!page) return

  await supabase.from("pages").delete().eq("id", id)
  revalidatePath("/")
}

export async function updatePageTitle(id: string, title: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return

  await supabase
    .from("pages")
    .update({ title, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id)
  revalidatePath("/")
}

export async function updatePageIcon(id: string, icon: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return

  await supabase
    .from("pages")
    .update({ icon, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id)
  revalidatePath("/")
}

export async function toggleFavorite(id: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return

  const { data: page } = await supabase
    .from("pages")
    .select("is_favorite")
    .eq("id", id)
    .eq("user_id", user.id)
    .single()

  if (!page) return

  await supabase
    .from("pages")
    .update({
      is_favorite: !page.is_favorite,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
  revalidatePath("/")
}

export async function duplicatePage(id: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const { data: page } = await supabase
    .from("pages")
    .select("id, parent_id, title, icon")
    .eq("id", id)
    .eq("user_id", user.id)
    .single()

  if (!page) return null

  const { data: blocks } = await supabase
    .from("blocks")
    .select("id, type, content, order, checked")
    .eq("page_id", id)
    .is("parent_id", null)
    .order("order", { ascending: true })
    .order("id", { ascending: true })

  const blockList = blocks ?? []

  const { data: newPage, error } = await supabase
    .from("pages")
    .insert({
      user_id: user.id,
      parent_id: page.parent_id,
      title: `${page.title} (복사본)`,
      icon: page.icon,
      is_favorite: false,
    })
    .select("id")
    .single()

  if (error || !newPage) return null

  for (let i = 0; i < blockList.length; i++) {
    await supabase.from("blocks").insert({
      page_id: newPage.id,
      type: blockList[i].type,
      content: blockList[i].content ?? "",
      order: i,
      checked: blockList[i].checked,
    })
  }

  revalidatePath("/")
  return newPage.id
}
