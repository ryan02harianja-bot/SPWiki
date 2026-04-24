import { cookies } from 'next/headers'

const COOKIE = 'sp_admin_auth'

export function isAdmin(): boolean {
  try {
    const c = cookies().get(COOKIE)
    return c?.value === process.env.ADMIN_PASSWORD
  } catch { return false }
}

export const COOKIE_NAME = COOKIE
