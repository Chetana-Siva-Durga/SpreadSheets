"use client"

import { useState } from "react"
import { db } from "@/lib/firebase"
import { doc, setDoc } from "firebase/firestore"

type Props = {
  row: number
  col: number
  docId: string
}

export default function Cell({
  row,
  col,
  docId,
}: Props) {

  const [value, setValue] = useState("")

  const cellId =
    `${String.fromCharCode(65 + col)}${row + 1}`

  async function save() {

    if (!docId) return

    const ref = doc(db, "documents", docId)

    await setDoc(
      ref,
      {
        [`cells.${cellId}`]: { value },
      },
      { merge: true }
    )

  }

  return (
    <input
      className="border p-1 outline-none"
      value={value}
      onChange={(e) =>
        setValue(e.target.value)
      }
      onBlur={save}
    />
  )
}