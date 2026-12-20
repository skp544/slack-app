interface JwtPayload {
  id?: string
  exp?: number
}

/** Reads the (unverified) payload of a JWT. The server stays the source of truth. */
export function decodeJwt(token: string): JwtPayload | null {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")
    return JSON.parse(atob(base64)) as JwtPayload
  } catch {
    return null
  }
}

export function isTokenExpired(token: string): boolean {
  const exp = decodeJwt(token)?.exp
  return exp !== undefined && exp * 1000 <= Date.now()
}
