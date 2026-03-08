"use client"

import { createContext, useEffect, useState } from "react"
import { auth } from "@/lib/firebase"
import { onAuthStateChanged, User } from "firebase/auth"

export const AuthContext = createContext<User | null>(null)

export default function AuthProvider({ children }: any) {

  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {

    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u)
    })

    return () => unsub()

  }, [])

  return (
    <AuthContext.Provider value={user}>
      {children}
    </AuthContext.Provider>
  )
}