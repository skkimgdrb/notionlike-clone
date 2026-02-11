"use server"

import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { appUrl } from "@/lib/supabase/env"

export async function getSession() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null
  return {
    id: user.id,
    email: user.email ?? "",
    name: user.user_metadata?.full_name ?? user.user_metadata?.name ?? undefined,
  }
}

export async function signInWithGoogle(): Promise<{ url?: string; error?: string }> {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${appUrl}/auth/callback`,
    },
  })
  if (error) {
    return { error: error.message }
  }
  if (data.url) {
    return { url: data.url }
  }
  return { error: "로그인 URL을 가져올 수 없습니다" }
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect("/login")
}
