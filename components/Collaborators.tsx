"use client"

import { useEffect, useState } from "react"
import { collection, onSnapshot, query, orderBy } from "firebase/firestore"
import { db } from "@/lib/firebase"
import styles from "@/styles/collaboration.module.css"

interface Collaborator {
  id: string
  uid?: string
  name?: string | null
  photoURL?: string | null
  color?: string
  cursor?: { row: number; col: number } | null
  lastActive?: any
  joinedAt?: any
}

export default function Collaborators({ sheetId }: { sheetId: string }) {
  const [collaborators, setCollaborators] = useState<Collaborator[]>([])

  useEffect(() => {
    if (!sheetId) return

    // ✅ CORRECT: spreadsheets/{id}/presence (3 segments = collection)
    const presenceCollection = collection(db, `spreadsheets/${sheetId}/presence`)
    const q = query(presenceCollection, orderBy("joinedAt", "desc"))

    const unsub = onSnapshot(q, (snap) => {
      const users: Collaborator[] = []
      
      snap.forEach((doc) => {
        const data = doc.data()
        users.push({
          id: doc.id,
          ...data
        } as Collaborator)
      })

      const now = Date.now()
      const activeUsers = users.filter((user: Collaborator) => {
        if (!user.lastActive?.toDate) return false
        return now - user.lastActive.toDate().getTime() < 30000
      })

      const sortedActive = activeUsers
        .sort((a: Collaborator, b: Collaborator) => {
          const aTime = a.joinedAt?.toDate?.getTime() || 0
          const bTime = b.joinedAt?.toDate?.getTime() || 0
          return bTime - aTime
        })
        .slice(0, 8)

      setCollaborators(sortedActive)
    }, (error) => {
      console.log("Presence error:", error)
    })

    return () => unsub()
  }, [sheetId])

  // Rest of component unchanged...
  const CursorIndicator = ({ collaborator }: { collaborator: Collaborator }) => {
    if (!collaborator.cursor) return null
    
    const colLetter = String.fromCharCode(65 + collaborator.cursor.col!)
    return (
      <div className={styles.cursorIndicator}>
        <div className={styles.cursorAvatar} style={{ backgroundColor: collaborator.color || '#4285f4' }}>
          {collaborator.name?.[0]?.toUpperCase() || '?'}
        </div>
        <span className={styles.cursorCell}>{colLetter}{collaborator.cursor!.row + 1}</span>
      </div>
    )
  }

  return (
    <div className={styles.collaboratorsBar}>
      <div className={styles.avatars}>
        {collaborators.map((collab, i) => (
          <div key={collab.id} className={styles.avatarWrapper}>
            <div 
              className={styles.collaboratorAvatar}
              style={{ 
                backgroundColor: collab.color || '#4285f4',
                zIndex: collaborators.length - i
              }}
              title={`${collab.name || 'Guest'} ${collab.cursor ? `@ ${String.fromCharCode(65 + collab.cursor.col!)}${collab.cursor!.row + 1}` : ''}`}
            >
              {collab.photoURL ? (
                <img src={collab.photoURL} alt="" />
              ) : (
                collab.name?.[0]?.toUpperCase() || '?'
              )}
            </div>
            <CursorIndicator collaborator={collab} />
          </div>
        ))}
      </div>
      
      {collaborators.length > 1 && (
        <div className={styles.presenceCount}>
          {collaborators.length === 2 ? "1 other" : `${collaborators.length - 1} others`}
        </div>
      )}
    </div>
  )
}
