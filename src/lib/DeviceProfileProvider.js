import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import {
  LEVELS,
  PROFILE_SETTINGS,
  applyProfileToDom,
  detectDevice,
  measureFps,
  nextLower,
  pickProfile,
  readBattery,
  readStored,
  writeStored
} from './deviceProfile.js'

const Ctx = createContext(null)

export function useDeviceProfile() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useDeviceProfile вызван вне DeviceProfileProvider')
  return v
}

// Мягкий вариант: компонент, который может жить и вне провайдера (превью, тесты),
// не падает, а получает null и берёт безопасный дефолт.
export function useDeviceProfileOptional() {
  return useContext(Ctx)
}

export function DeviceProfileProvider({ children }) {
  const stored = useMemo(() => readStored(), [])
  const [mode, setMode] = useState(stored && stored.mode ? stored.mode : 'auto')
  const [device, setDevice] = useState(() => detectDevice())
  const [autoLevel, setAutoLevel] = useState(() => pickProfile(device))
  const [fps, setFps] = useState(0)
  const [downgraded, setDowngraded] = useState(false)

  const deviceRef = useRef(device)
  deviceRef.current = device

  const level = mode === 'auto' ? autoLevel : mode
  const settings = PROFILE_SETTINGS[level] || PROFILE_SETTINGS.low

  // Батарея: если API есть и заряд низкий без зарядки — переводим в low.
  useEffect(() => {
    let alive = true
    readBattery().then((b) => {
      if (!alive || !b) return
      const next = { ...deviceRef.current, battery: b }
      deviceRef.current = next
      setDevice(next)
      if (mode === 'auto') setAutoLevel(pickProfile(next))
    })
    return () => {
      alive = false
    }
  }, [mode])

  // Применяем уровень к DOM и запоминаем профиль в localStorage.
  useEffect(() => {
    applyProfileToDom(level)
    writeStored({
      mode,
      level,
      autoLevel,
      detected: device,
      at: new Date().toISOString()
    })
  }, [level, mode, autoLevel, device])

  // FPS-watchdog: один замер после старта. Плохо — понижаем уровень на лету.
  useEffect(() => {
    if (mode !== 'auto') return undefined
    let alive = true
    measureFps(1500).then((r) => {
      if (!alive) return
      setFps(r.fps)
      const bad = r.fps > 0 && (r.fps < 38 || r.longFrames > 3)
      if (!bad) return
      setAutoLevel((cur) => {
        const lower = nextLower(cur)
        if (lower !== cur) setDowngraded(true)
        return lower
      })
    })
    return () => {
      alive = false
    }
  }, [mode])

  // Скрытая вкладка — анимации на паузу (экономия батареи и CPU).
  useEffect(() => {
    const onVis = () => {
      try {
        document.documentElement.setAttribute('data-hidden', document.hidden ? '1' : '0')
      } catch (e) {
        // атрибут не критичен
      }
    }
    onVis()
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  const value = useMemo(
    () => ({
      mode,
      setMode,
      level,
      settings,
      device,
      fps,
      autoLevel,
      downgraded,
      levels: LEVELS,
      reset: () => {
        setMode('auto')
        setAutoLevel(pickProfile(deviceRef.current))
        setDowngraded(false)
      }
    }),
    [mode, level, settings, device, fps, autoLevel, downgraded]
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
