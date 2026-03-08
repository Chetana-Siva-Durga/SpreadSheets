"use client"

export default function ProfileIcon() {

  const name = localStorage.getItem("guestName") || "U"
  const color = localStorage.getItem("guestColor") || "#999"

  return (

    <div
      style={{ background: color }}
      className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
    >
      {name.charAt(0).toUpperCase()}
    </div>

  )
}