import { world } from "@minecraft/server"

const KEY_4NO = "⧉⧉"

export default class QuickDB {
  constructor(name, scope = "local") {
    this.scope = scope
    this.keyacc = "⟡⟡"
    this.cache = {}

    this.identifier = `${KEY_4NO}${name}${KEY_4NO}`

    if (scope === "global") {
      this.obj = world.scoreboard.getObjective(this.identifier) ?? world.scoreboard.addObjective(this.identifier)

      const participants = this.obj.getParticipants()
      let i = participants.length

      while (i--) {
        const p = participants[i]
        const [key, raw] = p.displayName.split(this.keyacc)
        const value = JSON.parse(raw)

        this.cache[key] = value
      }
    } else {
      const ids = world.getDynamicPropertyIds()
      let i = ids.length

      while (i--) {
        const id = ids[i]
        if (!id.startsWith(this.identifier)) continue

        const key = id.slice(this.identifier.length)
        const raw = world.getDynamicProperty(id)
        const value = typeof raw === "string" ? JSON.parse(raw) : raw

        this.cache[key] = value
      }
    }
  }

  set(key, value) {
    if (value == null) return this.delete(key)

    this.cache[key] = value

    if (this.scope === "global") {
      if (key in this.cache) {
        const old = `${key}${this.keyacc}${JSON.stringify(this.cache[key])}`
        this.obj.removeParticipant(old)
      }

      const name = `${key}${this.keyacc}${JSON.stringify(value)}`
      this.obj.setScore(name, 1)
    } else {
      const id = this.identifier + key
      const data = ["string", "number", "boolean"].includes(typeof value) ? value : JSON.stringify(value)
      world.setDynamicProperty(id, data)
    }
  }

  get(key) {
    return this.cache[key]
  }

  has(key) {
    return key in this.cache
  }

  delete(key) {
    if (!(key in this.cache)) return false

    if (this.scope === "global") {
      const name = `${key}${this.keyacc}${JSON.stringify(this.cache[key])}`
      this.obj.removeParticipant(name)
    } else world.setDynamicProperty(this.identifier + key, undefined)

    delete this.cache[key]
    return true
  }

  keys() {
    return Object.keys(this.cache)
  }

  values() {
    return Object.values(this.cache)
  }

  entries() {
    return Object.entries(this.cache)
  }
}
