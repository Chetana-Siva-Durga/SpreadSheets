"use client"

import { useContext, useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { doc, onSnapshot } from "firebase/firestore"

import { db } from "@/lib/firebase"
import { AuthContext } from "@/components/AuthProvider"
import SpreadsheetEditor from "@/components/SpreadsheetEditor"
import Collaborators from "@/components/Collaborators"
import { PresenceManager } from "@/lib/presence"

import styles from "@/styles/doc.module.css"

export default function Page() {

  const user = useContext(AuthContext)
  const router = useRouter()
  const params = useParams()

  const sheetId = params?.id as string

  const [sheetName, setSheetName] = useState("Loading...")
  const [loading, setLoading] = useState(true)

  /* ---------- Dynamic Browser Title ---------- */

  useEffect(() => {

    if (sheetName && sheetName !== "Loading...") {
      document.title = `${sheetName} - Spreadsheet`
    } else {
      document.title = "Spreadsheet"
    }

    return () => {
      document.title = "Spreadsheet"
    }

  }, [sheetName])

  /* ---------- Auth Check ---------- */

  useEffect(() => {

    if (user === null) {
      router.push("/")
    }

  }, [user, router])

  /* ---------- Listen to Sheet ---------- */

  useEffect(() => {

    if (!sheetId) return

    const ref = doc(db, "spreadsheets", sheetId)

    const unsub = onSnapshot(ref, (snap) => {

      if (snap.exists()) {

        const data = snap.data()

       setSheetName(
  data?.title ||   // ✅ your actual field in Firestore
  data?.name ||
  data?.sheetName ||
  "Untitled Spreadsheet"
)

      } 

      setLoading(false)

    })

    return () => unsub()

  }, [sheetId])

  /* ---------- Presence ---------- */

  useEffect(() => {

    if (!sheetId || !user) return

    const manager = PresenceManager.getInstance()

    manager.joinSheet(sheetId, user)

    return () => {
      manager.leaveSheet(sheetId)
    }

  }, [sheetId, user])

  /* ---------- UI STATES ---------- */

  if (!user) {

    return (
      <div className={styles.loading}>
        Checking authentication...
      </div>
    )

  }

  if (loading) {

    return (
      <div className={styles.loading}>
        Loading spreadsheet...
      </div>
    )

  }

  if (!sheetId) {

    return (
      <div className={styles.error}>
        Invalid Spreadsheet ID
      </div>
    )

  }

  /* ---------- MAIN UI ---------- */

  return (

    <div className={styles.pageContainer}>

      <div className={styles.headerSection}>

        <div className={styles.header}>

          <button
            onClick={() => router.push("/")}
            className={styles.backBtn}
          >
            ← Back to Dashboard
          </button>

          <h1 className={styles.sheetTitle}>
            {sheetName}
          </h1>

        </div>

        {/* Collaborators */}

        <Collaborators sheetId={sheetId} />

      </div>

      <div className={styles.editorContainer}>

        <SpreadsheetEditor sheetId={sheetId} />

      </div>

    </div>

  )

}