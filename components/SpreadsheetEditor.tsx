"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { HotTable } from "@handsontable/react"
import Handsontable from "handsontable"
import { registerAllModules } from "handsontable/registry"
import "handsontable/dist/handsontable.full.min.css"

registerAllModules()

import { db } from "@/lib/firebase"
import { doc, getDoc, setDoc, serverTimestamp, onSnapshot } from "firebase/firestore"
import { auth } from "@/lib/firebase"
import { PresenceManager } from "@/lib/presence"
import styles from "@/styles/grid.module.css"

type Props = {
  sheetId: string
}

export default function SpreadsheetEditor({ sheetId }: Props) {
  const hotRef = useRef<any>(null)

  const rows = 100
  const cols = 26

  const createData = () =>
    Array.from({ length: rows }, () =>
      Array.from({ length: cols }, () => "")
    )

  const [data, setData] = useState<string[][]>(createData())
  const [formula, setFormula] = useState("")
  const [cellName, setCellName] = useState("A1")
  
  // FIXED: Proper initial state
  const [creatorName, setCreatorName] = useState("Unknown")
  const [modifierName, setModifierName] = useState("Unknown")
  const [createdAt, setCreatedAt] = useState("Never")
  const [updatedAt, setUpdatedAt] = useState("Never")

  const getColumnLetter = (col: number) =>
    String.fromCharCode(65 + col)

  /* ---------------- LOAD SHEET DATA + METADATA (IMMEDIATE) ---------------- */
  useEffect(() => {
    if (!sheetId) return

    console.log("🔍 Loading sheet:", sheetId)

    const loadSheet = async () => {
      try {
        const ref = doc(db, "spreadsheets", sheetId)
        const snapshot = await getDoc(ref)
        console.log("📄 Snapshot exists:", snapshot.exists())

        if (snapshot.exists()) {
          const saved = snapshot.data()
          console.log("✅ FULL DATA:", saved)

          // Load spreadsheet data
          if (saved?.data) {
            const parsed = JSON.parse(saved.data)
            setData(parsed || createData())
          }

          // IMMEDIATELY set metadata - NO LOADING STATE
          setCreatorName(saved.ownerName || "Unknown")
          setModifierName(saved.updatedByName || saved.ownerName || "Unknown")
          
          if (saved.createdAt?.toDate) {
            setCreatedAt(new Intl.DateTimeFormat('en-US', { 
              month: 'short', day: 'numeric', year: 'numeric', 
              hour: '2-digit', minute: '2-digit' 
            }).format(saved.createdAt.toDate()))
          }
          
          if (saved.updatedAt?.toDate) {
            setUpdatedAt(new Intl.DateTimeFormat('en-US', { 
              month: 'short', day: 'numeric', year: 'numeric', 
              hour: '2-digit', minute: '2-digit' 
            }).format(saved.updatedAt.toDate()))
          }
        } else {
          console.log("❌ Document doesn't exist")
          setCreatorName("No sheet")
          setModifierName("No sheet")
        }
      } catch (error) {
        console.error("Load error:", error)
        setCreatorName("Error")
        setModifierName("Error")
      }
    }

    loadSheet()
  }, [sheetId])

  /* ---------------- LIVE METADATA UPDATES ---------------- */
  useEffect(() => {
    if (!sheetId) return

    const ref = doc(db, "spreadsheets", sheetId)
    const unsub = onSnapshot(ref, (snap) => {
      if (snap.exists()) {
        const data = snap.data()
        console.log("🔄 Live update:", data?.updatedByName)
        
        setModifierName(data?.updatedByName || "Unknown")
        if (data?.updatedAt?.toDate) {
          setUpdatedAt(new Intl.DateTimeFormat('en-US', { 
            month: 'short', day: 'numeric', year: 'numeric', 
            hour: '2-digit', minute: '2-digit' 
          }).format(data.updatedAt.toDate()))
        }
      }
    })

    return () => unsub()
  }, [sheetId])

  /* ---------------- SAVE DATA WITH USER TRACKING ---------------- */
  const saveSheet = async (newData: string[][]) => {
    if (!sheetId) return

    const ref = doc(db, "spreadsheets", sheetId)
    const userName = auth.currentUser?.displayName || 
                    localStorage.getItem("guestName") || "Guest"

    console.log("💾 Saving as:", userName)

    await setDoc(ref, {
      data: JSON.stringify(newData),
      updatedAt: serverTimestamp(),
      updatedById: auth.currentUser?.uid || "guest",
      updatedByName: userName
    }, { merge: true })
  }

  /* ---------------- FORMULA BAR EDIT ---------------- */
  const handleFormulaChange = (value: string) => {
    setFormula(value)

    const hot = hotRef.current?.hotInstance
    if (!hot) return

    const selected = hot.getSelectedLast()
    if (!selected) return

    const [row, col] = selected

    const newData = data.map(r => [...r])
    newData[row][col] = value

    setData(newData)
    hot.setDataAtCell(row, col, value)
    saveSheet(newData)
  }

  /* ---------------- CELL SELECTION WITH CURSOR TRACKING ---------------- */
  const handleSelection = useCallback((row: number, col: number) => {
    setCellName(`${getColumnLetter(col)}${row + 1}`)
    const value = data[row]?.[col] || ""
    setFormula(value)

    if (sheetId) {
      try {
        const presence = PresenceManager.getInstance()
        presence.updateCursor(sheetId, { row, col })
      } catch (error) {
        console.log("Cursor tracking unavailable:", error)
      }
    }
  }, [data, sheetId, getColumnLetter])

  /* ---------------- CELL CHANGE ---------------- */
  const handleCellChange = (changes: any, source: any) => {
    if (!changes || source === "loadData") return

    const newData = data.map(r => [...r])

    changes.forEach(([row, col, oldVal, newVal]: any) => {
      newData[row][col] = newVal
    })

    setData(newData)
    saveSheet(newData)
  }

  return (
    <div className={styles.wrapper}>
      {/* -------- SHEET INFO HEADER (SHOWS REAL NAMES) ---------- */}
      <div className={styles.sheetHeader || "p-4 bg-gray-50 border-b flex justify-between items-center text-sm"}>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <span className="font-semibold text-gray-700">👤 Created:</span>
            <span className="font-medium text-gray-900">{creatorName}</span>
          </div>
          <div className="text-xs text-gray-600">
            📅 {createdAt}
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <span className="font-semibold text-blue-600">✏️ Modified:</span>
            <span className="font-semibold text-blue-700">{modifierName}</span>
          </div>
          <div className="text-xs text-blue-600">
            🕒 {updatedAt}
          </div>
        </div>
      </div>

      {/* -------- TOP FORMULA BAR -------- */}
      <div className={styles.toolbar}>
        <div className={styles.cellIndicator}>
          {cellName}
        </div>
        <input
          value={formula}
          onChange={(e) => handleFormulaChange(e.target.value)}
          className={styles.formulaInput}
          placeholder="Enter value or formula"
        />
      </div>

      {/* -------- SPREADSHEET GRID -------- */}
      <HotTable
        ref={hotRef}
        data={data}
        rowHeaders={true}
        colHeaders={true}
        width="100%"
        height="calc(100vh - 220px)"
        licenseKey="non-commercial-and-evaluation"
        manualColumnResize={true}
        manualRowResize={true}
        contextMenu={true}
        stretchH="all"
        afterSelection={handleSelection}
        afterChange={handleCellChange}
      />
    </div>
  )
}
