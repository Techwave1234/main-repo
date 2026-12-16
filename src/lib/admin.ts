const ADMIN_UNLOCK_KEY = 'ea_admin_unlocked'

export function unlockAdmin() {
  try {
    window.sessionStorage.setItem(ADMIN_UNLOCK_KEY, '1')
  } catch {
    // Storage can be blocked by browser privacy settings.
  }
}

export function isAdminUnlocked() {
  try {
    return window.sessionStorage.getItem(ADMIN_UNLOCK_KEY) === '1'
  } catch {
    return false
  }
}

export function lockAdmin() {
  try {
    window.sessionStorage.removeItem(ADMIN_UNLOCK_KEY)
  } catch {
    // Storage can be blocked by browser privacy settings.
  }
}
