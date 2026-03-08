"use client"

import { useEffect, useState } from "react"
import {
  onAuthStateChanged,
  User,
  setPersistence,
  browserSessionPersistence
} from "firebase/auth"

import { auth } from "@/lib/firebase"
import { loginWithGoogle, loginAsGuest, logout } from "@/lib/auth"

import SpreadsheetList from "@/components/SpreadsheetList"

import styles from "@/styles/page.module.css"

export default function Home() {

  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const [name, setName] = useState("")
  const [color, setColor] = useState("#ff0000")
  const [loggingIn, setLoggingIn] = useState(false)

  const [error, setError] = useState("")
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)

  /* ---------------- AUTH CHECK ---------------- */

  useEffect(() => {

    setPersistence(auth, browserSessionPersistence)

    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u)
      setLoading(false)
    })

    return () => unsub()

  }, [])

  if (loading) return null


  /* ---------------- LOGIN HANDLERS ---------------- */

  const handleGoogle = async () => {

    if (loggingIn) return

    setLoggingIn(true)

    try {
      await loginWithGoogle()
    } catch (err) {
      console.error(err)
    }

    setLoggingIn(false)
  }


  const handleGuest = async () => {

    if (!name) {
      setError("Please enter your name and choose your profile color")
      return
    }

    setError("")

    await loginAsGuest()

    localStorage.setItem("guestName", name)
    localStorage.setItem("guestColor", color)
  }


  const handleLogout = async () => {
    await logout()
    setShowLogoutConfirm(false)
  }


  /* ---------------- LOGIN PAGE ---------------- */

  if (!user) {

    return (

      <div className={styles.loginContainer}>

        <div className={styles.loginCard}>

          <div className={styles.loginTitle}>
            Spreadsheet Login
          </div>

          {error && (
            <p className={styles.errorMsg}>
              {error}
            </p>
          )}

          <button
            onClick={handleGoogle}
            className={styles.googleBtn}
            disabled={loggingIn}
          >
            {loggingIn ? "Opening..." : "Login with Google"}
          </button>

          <div className={styles.guestBox}>

            <input
              placeholder="Your Name"
              value={name}
              onChange={(e)=>setName(e.target.value)}
              className={styles.input}
            />

            <input
              type="color"
              value={color}
              onChange={(e)=>setColor(e.target.value)}
            />

            <button
              onClick={handleGuest}
              className={styles.guestBtn}
            >
              Continue as Guest
            </button>

          </div>

        </div>

      </div>

    )
  }


  /* ---------------- DASHBOARD ---------------- */

  return (

    <div className="p-8">

      <div className={styles.dashboardHeader}>

        <h1 className="text-3xl font-bold">
          Spreadsheet Dashboard
        </h1>

        <div className={styles.headerRight}>

          {/* Profile Icon */}

          {user?.photoURL ? (

            <img
              src={user.photoURL}
              alt="profile"
              className={styles.profileIcon}
            />

          ) : (

            <div
              className={styles.guestAvatar}
              style={{
                backgroundColor:
                  localStorage.getItem("guestColor") || "#666"
              }}
            >
              {(localStorage.getItem("guestName") || "G")[0].toUpperCase()}
            </div>

          )}

          <button
            onClick={()=>setShowLogoutConfirm(true)}
            className={styles.logoutBtn}
          >
            Logout
          </button>

        </div>

      </div>


      {/* Logout Confirmation Popup */}

      {showLogoutConfirm && (

        <div className={styles.logoutPopup}>

          <div className={styles.popupBox}>

            <p>Are you sure you want to logout?</p>

            <div className={styles.popupButtons}>

              <button
                onClick={handleLogout}
                className={styles.confirmBtn}
              >
                Yes
              </button>

              <button
                onClick={()=>setShowLogoutConfirm(false)}
                className={styles.cancelBtn}
              >
                Cancel
              </button>

            </div>

          </div>

        </div>

      )}


      <SpreadsheetList />

    </div>

  )
}
