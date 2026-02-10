import { redirect } from "next/navigation"
import { getSession } from "@/lib/actions/auth"
import { NotionApp } from "@/components/notion-app"

export default async function Page() {
  const session = await getSession()
  if (!session) {
    redirect("/login")
  }

  return <NotionApp />
}
