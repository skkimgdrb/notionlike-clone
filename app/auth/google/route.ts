import { createClient } from "@/lib/supabase/server"
import { appUrl } from "@/lib/supabase/env"
import { NextResponse } from "next/server"

/**
 * GET /auth/google - OAuth 시작
 * 링크/폼으로 호출하면 code_verifier가 쿠키에 저장된 뒤 리다이렉트됨 (PKCE 필수)
 */
export async function GET() {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${appUrl}/auth/callback`,
    },
  })

  if (error) {
    return NextResponse.redirect(`${appUrl}/login?error=auth`)
  }
  if (data.url) {
    return NextResponse.redirect(data.url)
  }
  return NextResponse.redirect(`${appUrl}/login?error=auth`)
}
