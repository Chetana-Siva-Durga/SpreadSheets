"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  collection,
  getDocs,
  deleteDoc,
  doc,
  addDoc,
  setDoc
} from "firebase/firestore"

import { db } from "@/lib/firebase"
import { FaTrash, FaEdit, FaPlus, FaTimes, FaCheck } from "react-icons/fa"
import styles from "@/styles/SpreadsheetList.module.css"

type Sheet = {
  id: string
  name: string
}

type Message = {
  text: string
  type: 'success' | 'error' | 'info'
}

type ModalState = {
  show: boolean
  type: 'delete' | 'edit' | null
  sheetId?: string
  sheetName?: string
}

export default function SpreadsheetList() {
  const [sheets, setSheets] = useState<Sheet[]>([])
  const [showInput, setShowInput] = useState(false)
  const [newName, setNewName] = useState("")
  const [message, setMessage] = useState<Message | null>(null)
  const [modal, setModal] = useState<ModalState>({ show: false, type: null })

  useEffect(() => {
    loadSheets()
  }, [])

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(null), 3000)
      return () => clearTimeout(timer)
    }
  }, [message])

  async function loadSheets() {
    const snapshot = await getDocs(collection(db, "documents"))
    const list: Sheet[] = snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      name: docSnap.data().name || "Untitled Spreadsheet"
    }))
    setSheets(list)
  }

  async function createSheet() {
    if (!newName.trim()) {
      setMessage({ text: "Please enter a spreadsheet name", type: 'error' })
      return
    }

    try {
      await addDoc(collection(db, "documents"), { name: newName.trim() })
      setNewName("")
      setShowInput(false)
      setMessage({ text: `"${newName.trim()}" created successfully!`, type: 'success' })
      loadSheets()
    } catch (error) {
      setMessage({ text: "Failed to create spreadsheet", type: 'error' })
    }
  }

  async function deleteSheet(id: string) {
    await deleteDoc(doc(db, "documents", id))
    setMessage({ text: "Spreadsheet deleted successfully", type: 'success' })
    setModal({ show: false, type: null })
    loadSheets()
  }

  async function editSheet(id: string, newName: string) {
    try {
      const ref = doc(db, "documents", id)
      await setDoc(ref, { name: newName.trim() }, { merge: true })
      setMessage({ text: `Name updated successfully`, type: 'success' })
      setModal({ show: false, type: null })
      loadSheets()
    } catch (error) {
      setMessage({ text: "Failed to update name", type: 'error' })
    }
  }

  function closeInput() {
    setNewName("")
    setShowInput(false)
  }

  return (
    <div className={styles.container}>
      {/* MESSAGE */}
      {message && (
        <div className={`${styles.message} ${styles[message.type]}`}>
          {message.text}
          <button onClick={() => setMessage(null)} className={styles.closeBtn}>
            <FaTimes />
          </button>
        </div>
      )}

      {/* MODAL OVERLAY */}
      {modal.show && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            {modal.type === 'delete' && (
              <div>
                <div className={styles.modalIcon}>
                  <FaTrash />
                </div>
                <h3>Delete Spreadsheet?</h3>
                <p>
                  Are you sure you want to delete <strong>"{modal.sheetName}"</strong>? 
                  This action cannot be undone.
                </p>
                <div className={styles.modalButtons}>
                  <button 
                    className={styles.dangerBtn}
                    onClick={() => modal.sheetId && deleteSheet(modal.sheetId)}
                  >
                    Delete
                  </button>
                  <button 
                    className={styles.cancelBtn}
                    onClick={() => setModal({ show: false, type: null })}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {modal.type === 'edit' && (
              <div>
                <div className={styles.modalIcon}>
                  <FaEdit />
                </div>
                <h3>Edit Spreadsheet Name</h3>
                <input
                  type="text"
                  defaultValue={modal.sheetName}
                  className={styles.modalInput}
                  autoFocus
                />
                <div className={styles.modalButtons}>
                  <button 
                    className={styles.primaryBtn}
                    onClick={(e) => {
                      const input = e.currentTarget.parentElement?.querySelector('input')
                      if (input && modal.sheetId) {
                        editSheet(modal.sheetId, (input as HTMLInputElement).value)
                      }
                    }}
                  >
                    Save
                  </button>
                  <button 
                    className={styles.cancelBtn}
                    onClick={() => setModal({ show: false, type: null })}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* NEW BUTTON */}
      <button className={styles.createButton} onClick={() => setShowInput(true)}>
        <FaPlus /> New Spreadsheet
      </button>

      {/* NAME INPUT */}
      {showInput && (
        <div className={styles.inputBox}>
          <input
  type="text"
  placeholder="Enter spreadsheet name"
  value={newName}
  onChange={(e) => setNewName(e.target.value)}
  onKeyDown={(e) => {
    if (e.key === 'Enter') {
      createSheet()
    }
  }}
  className={styles.input}
  autoFocus
/>
          <button onClick={createSheet} className={styles.createBtn}>Create</button>
          <button onClick={closeInput} className={styles.cancelBtn}>Cancel</button>
        </div>
      )}

      {/* GRID */}
      <div className={styles.grid}>
        {sheets.map((sheet) => (
          <div key={sheet.id} className={styles.card}>
            <Link href={`/doc/${sheet.id}`}>
              <div className={styles.previewGrid}>
                {Array.from({ length: 16 }).map((_, i) => (
                  <div key={i} className={styles.cellPreview} />
                ))}
              </div>
            </Link>

            <div className={styles.footer}>
              <div className={styles.icons}>
                <FaTrash
                  className={styles.deleteIcon}
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    setModal({ 
                      show: true, 
                      type: 'delete', 
                      sheetId: sheet.id, 
                      sheetName: sheet.name 
                    })
                  }}
                />
                <FaEdit
                  className={styles.editIcon}
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    setModal({ 
                      show: true, 
                      type: 'edit', 
                      sheetId: sheet.id, 
                      sheetName: sheet.name 
                    })
                  }}
                />
              </div>
              <span className={styles.name}>{sheet.name}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
