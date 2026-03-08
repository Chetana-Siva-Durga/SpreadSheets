// lib/presence.ts
import { db } from "./firebase"
import { doc, setDoc, deleteDoc, serverTimestamp } from "firebase/firestore"
import { auth } from "./firebase"
import { User } from "firebase/auth"

export class PresenceManager {
  private static instance: PresenceManager

  static getInstance() {
    if (!PresenceManager.instance) {
      PresenceManager.instance = new PresenceManager()
    }
    return PresenceManager.instance
  }

  async joinSheet(sheetId: string, user: User | null) {
    if (!sheetId || !auth.currentUser) return

    // ✅ CORRECT: spreadsheets/{id}/presence/{userId} (even segments = document)
    const userDoc = doc(db, `spreadsheets/${sheetId}/presence`, auth.currentUser.uid)
    
    await setDoc(userDoc, {
      uid: auth.currentUser.uid,
      name: user?.displayName || localStorage.getItem("guestName") || "Guest",
      email: user?.email || null,
      photoURL: user?.photoURL || null,
      color: localStorage.getItem("guestColor") || "#4285f4",
      cursor: null,
      lastActive: serverTimestamp(),
      joinedAt: serverTimestamp()
    }, { merge: true })
  }

  async updateCursor(sheetId: string, cursorPos: { row: number; col: number }) {
    if (!sheetId || !auth.currentUser) return

    const userDoc = doc(db, `spreadsheets/${sheetId}/presence`, auth.currentUser.uid)
    await setDoc(userDoc, {
      cursor: cursorPos,
      lastActive: serverTimestamp()
    }, { merge: true })
  }

  async leaveSheet(sheetId: string) {
    if (!sheetId || !auth.currentUser) return

    const userDoc = doc(db, `spreadsheets/${sheetId}/presence`, auth.currentUser.uid)
    await deleteDoc(userDoc)
  }
}

export default PresenceManager
