import * as THREE from 'three'

const WEAPON_LIBRARY = {
  sword_basic: {
    id: 'sword_basic',
    name: 'Épée Basique',
    type: 'weapon',
    damage: 10,
    description: 'Une épée simple mais efficace'
  },
  sword_iron: {
    id: 'sword_iron',
    name: 'Épée de Fer',
    type: 'weapon',
    damage: 25,
    description: 'Une épée forgée en fer pur'
  },
  sword_steel: {
    id: 'sword_steel',
    name: 'Épée d\'Acier',
    type: 'weapon',
    damage: 45,
    description: 'Une épée en acier trempé'
  },
  axe_wood: {
    id: 'axe_wood',
    name: 'Hache en Bois',
    type: 'weapon',
    damage: 15,
    description: 'Une hache rustique'
  },
  bow_basic: {
    id: 'bow_basic',
    name: 'Arc Simple',
    type: 'weapon',
    damage: 20,
    description: 'Un arc de chasseur'
  },
  staff_magic: {
    id: 'staff_magic',
    name: 'Bâton Magique',
    type: 'weapon',
    damage: 60,
    description: 'Un bâton imprégné de magie'
  }
}

const geometryFactory = {
  box: (...args) => new THREE.BoxGeometry(...args),
  cylinder: (...args) => new THREE.CylinderGeometry(...args),
  sphere: (...args) => new THREE.SphereGeometry(...args),
  torus: (...args) => new THREE.TorusGeometry(...args)
}

const WEAPON_MODELS = {
  sword_basic: [
    { geometry: 'box', args: [0.06, 1.1, 0.08], mat: { color: 0xcccccc, metalness: 0.85, roughness: 0.25 }, position: [0, 0.55, 0] }, // blade
    { geometry: 'box', args: [0.25, 0.08, 0.15], mat: { color: 0x999999 }, position: [0, -0.05, 0] }, // guard
    { geometry: 'cylinder', args: [0.05, 0.05, 0.35, 12], mat: { color: 0x3b2f20, roughness: 0.7 }, position: [0, -0.28, 0], rotation: [Math.PI / 2, 0, 0] }, // handle
    { geometry: 'sphere', args: [0.07, 12, 10], mat: { color: 0x555555 }, position: [0, -0.46, 0] } // pommel
  ],
  sword_iron: [
    { geometry: 'box', args: [0.065, 1.25, 0.08], mat: { color: 0xb0b0b0, metalness: 0.9, roughness: 0.2 }, position: [0, 0.62, 0] },
    { geometry: 'box', args: [0.28, 0.1, 0.15], mat: { color: 0x777777 }, position: [0, -0.05, 0] },
    { geometry: 'cylinder', args: [0.055, 0.055, 0.38, 16], mat: { color: 0x2f1d14 }, position: [0, -0.3, 0], rotation: [Math.PI / 2, 0, 0] },
    { geometry: 'sphere', args: [0.08, 12, 10], mat: { color: 0x444444 }, position: [0, -0.5, 0] }
  ],
  sword_steel: [
    { geometry: 'box', args: [0.07, 1.35, 0.08], mat: { color: 0xdde4ff, metalness: 0.95, roughness: 0.15 }, position: [0, 0.68, 0] },
    { geometry: 'box', args: [0.32, 0.1, 0.16], mat: { color: 0x666666 }, position: [0, -0.04, 0] },
    { geometry: 'cylinder', args: [0.055, 0.055, 0.42, 20], mat: { color: 0x2c1b10 }, position: [0, -0.31, 0], rotation: [Math.PI / 2, 0, 0] },
    { geometry: 'sphere', args: [0.09, 12, 10], mat: { color: 0x333333 }, position: [0, -0.54, 0] }
  ],
  axe_wood: [
    { geometry: 'cylinder', args: [0.04, 0.035, 0.9, 8], mat: { color: 0x7b4a28, roughness: 0.8 }, position: [0, 0, 0], rotation: [Math.PI / 2, 0, 0] },
    { geometry: 'box', args: [0.05, 0.35, 0.25], mat: { color: 0xb9c0c8, metalness: 0.8 }, position: [0, 0.15, 0.25], rotation: [0, 0, Math.PI / 8] },
    { geometry: 'box', args: [0.05, 0.3, 0.2], mat: { color: 0x828892, metalness: 0.7 }, position: [0, 0.05, 0.2], rotation: [0, 0, -Math.PI / 9] }
  ],
  bow_basic: [
    { geometry: 'cylinder', args: [0.015, 0.015, 1.1, 12], mat: { color: 0x8b5a2b, roughness: 0.7 }, position: [0, 0.05, 0.08], rotation: [0, 0, Math.PI / 12] },
    { geometry: 'cylinder', args: [0.015, 0.015, 1.1, 12], mat: { color: 0x8b5a2b, roughness: 0.7 }, position: [0, 0.05, -0.08], rotation: [0, 0, -Math.PI / 12] },
    { geometry: 'cylinder', args: [0.007, 0.007, 1.15, 6], mat: { color: 0xffffff, roughness: 0.4 }, position: [0, 0.05, 0], rotation: [0, Math.PI / 2, 0] }
  ],
  staff_magic: [
    { geometry: 'cylinder', args: [0.035, 0.04, 1.4, 16], mat: { color: 0x4b2c5e }, position: [0, 0.4, 0], rotation: [Math.PI / 2, 0, 0] },
    { geometry: 'sphere', args: [0.12, 16, 16], mat: { color: 0x9b59b6, emissive: 0x522b5b, emissiveIntensity: 0.8 }, position: [0, 1, 0] }
  ]
}
export class Inventory {
  constructor() {
    this.items = []
    this.maxSlots = 20
    this.gold = 500 // Or de départ
    this.selectedWeapon = null
    this._equippedMesh = null
  }

  addItem(item) {
    if (this.items.length >= this.maxSlots) {
      return false // Inventaire plein
    }
    this.items.push(this.enrichItem(item))
    return true
  }

  enrichItem(item) {
    if (!item?.id) return item
    if (item.type !== 'weapon') return item
    const libraryEntry = WEAPON_LIBRARY[item.id]
    return libraryEntry ? { ...libraryEntry, ...item } : item
  }

  removeItem(itemId) {
    const index = this.items.findIndex(item => item.id === itemId)
    if (index !== -1) {
      const item = this.items[index]
      this.items.splice(index, 1)
      if (this.selectedWeapon?.id === itemId) {
        this.selectedWeapon = null
      }
      return item
    }
    return null
  }

  addGold(amount) {
    this.gold += amount
  }

  removeGold(amount) {
    if (this.gold >= amount) {
      this.gold -= amount
      return true
    }
    return false
  }

  buildWeaponMesh(weaponId) {
    const group = new THREE.Group()
    group.userData.weaponId = weaponId
    const parts = WEAPON_MODELS[weaponId] || [
      { geometry: 'box', args: [0.2, 0.6, 0.2], mat: { color: 0x555555 }, position: [0, 0.3, 0] }
    ]

    parts.forEach(part => {
      const builder = geometryFactory[part.geometry] || geometryFactory.box
      const geometry = builder(...part.args)
      const material = new THREE.MeshStandardMaterial(part.mat || { color: 0x555555 })
      const mesh = new THREE.Mesh(geometry, material)
      if (part.position) mesh.position.set(...part.position)
      if (part.rotation) mesh.rotation.set(...part.rotation)
      mesh.castShadow = true
      mesh.receiveShadow = true
      group.add(mesh)
    })

    return group
  }

  disposeEquippedMesh() {
    if (!this._equippedMesh) return
    this._equippedMesh.traverse(child => {
      if (child.isMesh) {
        child.geometry?.dispose?.()
        child.material?.dispose?.()
      }
    })
    this._equippedMesh = null
  }

  equipWeapon(weaponId) {
    const item = this.items.find(i => i.id === weaponId && i.type === 'weapon')
    if (!item) return false
    if (this.selectedWeapon?.id === weaponId) {
      this.unequipWeapon()
      return true
    }
    this.selectedWeapon = item
    this.disposeEquippedMesh()
    window.dispatchEvent(new CustomEvent('weaponChange', { detail: { weapon: this.selectedWeapon } }))
    console.log('Arme équipée:', this.selectedWeapon.id)
    return true
  }

  unequipWeapon() {
    if (!this.selectedWeapon) return false
    this.selectedWeapon = null
    this.disposeEquippedMesh()
    window.dispatchEvent(new CustomEvent('weaponChange', { detail: { weapon: null } }))
    console.log('Arme déséquipée')
    return true
  }

  cycleWeapon(direction = 1) {
    const weapons = this.getWeapons()
    if (weapons.length === 0) {
      console.log('Aucune arme à cycler')
      return null
    }
    if (!this.selectedWeapon) {
      this.equipWeapon(weapons[0].id)
      return this.selectedWeapon
    }
    const idx = weapons.findIndex(w => w.id === this.selectedWeapon.id)
    const nextIdx = (idx + direction + weapons.length) % weapons.length
    this.equipWeapon(weapons[nextIdx].id)
    return this.selectedWeapon
  }

  getWeapons() {
    return this.items.filter(item => item.type === 'weapon')
  }

  getEquippedWeaponMesh() {
    if (!this.selectedWeapon) return null
    if (this._equippedMesh) return this._equippedMesh
    this._equippedMesh = this.buildWeaponMesh(this.selectedWeapon.id)
    return this._equippedMesh
  }

  hasItem(itemId) {
    return this.items.some(item => item.id === itemId)
  }
}

