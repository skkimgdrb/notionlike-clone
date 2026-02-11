/**
 * Supabase 환경 변수 - 빌드/런타임에 반드시 필요
 * Vercel 배포 시 Settings > Environment Variables에서 설정 확인
 */
function getEnv(key: string): string {
  const value = process.env[key]
  if (value === undefined || value === null || String(value).trim() === "") {
    throw new Error(
      `[Supabase] 환경 변수 "${key}"가 설정되지 않았습니다. ` +
        `Vercel: Settings > Environment Variables에서 추가 후 재배포해주세요.`
    )
  }
  return String(value).trim()
}

export const supabaseUrl = getEnv("NEXT_PUBLIC_SUPABASE_URL")
export const supabaseAnonKey = getEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY")
/** 항상 절대 URL (프로토콜 포함) - Supabase가 상대 경로로 해석하는 것 방지 */
function normalizeAppUrl(raw: string | undefined): string {
  const value = raw?.trim()
  if (!value) return "http://localhost:3000"
  if (value.startsWith("http://") || value.startsWith("https://")) {
    return value
  }
  return `https://${value}`
}

const raw = process.env.NEXT_PUBLIC_APP_URL?.trim() || process.env.VERCEL_URL
export const appUrl = raw ? normalizeAppUrl(raw) : "http://localhost:3000"
