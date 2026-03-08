"use client"

import Cell from "./Cell"

const ROWS = 20
const COLS = 10

export default function Grid({ docId }: { docId: string }) {

  const rows = Array.from({ length: ROWS })
  const cols = Array.from({ length: COLS })

  return (
    <div className="overflow-auto">

      <div className="grid grid-cols-[40px_repeat(10,120px)]">

        <div />

        {cols.map((_, c) => (
          <div
            key={`col-${c}`}
            className="border text-center font-bold"
          >
            {String.fromCharCode(65 + c)}
          </div>
        ))}

        {rows.map((_, r) => (
          <div key={`row-${r}`} className="contents">

            <div className="border text-center">
              {r + 1}
            </div>

            {cols.map((_, c) => (
              <Cell
                key={`cell-${r}-${c}`}
                row={r}
                col={c}
                docId={docId}
              />
            ))}

          </div>
        ))}

      </div>

    </div>
  )
}