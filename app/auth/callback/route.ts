import { createClient } from "@/lib/supabase/server"
import { appUrl } from "@/lib/supabase/env"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get("code")
  let next = searchParams.get("next") ?? "/"
  if (!next.startsWith("/")) next = "/"

  const baseUrl =
    request.headers.get("x-forwarded-host") && process.env.NODE_ENV !== "development"
      ? `https://${request.headers.get("x-forwarded-host")}`
      : appUrl

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      return NextResponse.redirect(`${baseUrl}${next}`)
    }
  }

  return NextResponse.redirect(`${baseUrl}/login?error=auth`)
}
