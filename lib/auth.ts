import { auth } from "./firebase"
import {
  GoogleAuthProvider,
  signInWithPopup,
  signInAnonymously,
  signOut
} from "firebase/auth"

const provider = new GoogleAuthProvider()

// This forces Google account selection
provider.setCustomParameters({
  prompt: "select_account"
})

export const loginWithGoogle = async () => {
  return signInWithPopup(auth, provider)
}

export const loginAsGuest = () => signInAnonymously(auth)

export const logout = () => signOut(auth)