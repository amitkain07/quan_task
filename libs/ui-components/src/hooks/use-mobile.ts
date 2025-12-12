"use client"

import { useEffect, useState } from "react"

export function useIsMobile(breakpoint = 768) {
  const [isMobile, setIsMobile] = useState<boolean>(false)

  useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${breakpoint - 1}px)`) // 767px for md

    const onChange = () => {
      setIsMobile(window.innerWidth < breakpoint)
    }

    // Set initial value
    onChange()

    // Listen to changes
    mql.addEventListener("change", onChange)
    window.addEventListener("resize", onChange)

    return () => {
      mql.removeEventListener("change", onChange)
      window.removeEventListener("resize", onChange)
    }
  }, [breakpoint])

  return isMobile
}