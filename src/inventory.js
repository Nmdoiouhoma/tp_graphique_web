export class Inventory {
  constructor() {
    this.items = []
    this.maxSlots = 20
    this.gold = 100 // Or de départ
    this.selectedWeapon = null
  }

  addItem(item) {
    if (this.items.length >= this.maxSlots) {
      return false // Inventaire plein
    }
    this.items.push(item)
    return true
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

  buildWeaponMesh(weaponData) {
    let geometry, material
    switch (weaponData) {
      case 'sword_basic':
      case 'sword_iron':
      case 'sword_steel':
        geometry = new THREE.BoxGeometry(0.12, 1.1, 0.08)
        material = new THREE.MeshStandardMaterial({ color: 0x888888 })
        break
      case 'axe_wood':
        geometry = new THREE.BoxGeometry(0.2, 0.8, 0.1)
        material = new THREE.MeshStandardMaterial({ color: 0x8B4513 })
        break
        
      case 'bow_basic':
        geometry = new THREE.TorusGeometry(0.5, 0.02, 16, 100, Math.PI)
        material = new THREE.MeshStandardMaterial({ color: 0x654321 })
        break
      
      case 'staff_magic':
        geometry = new THREE.CylinderGeometry(0.05, 0.05, 1.2, 32)
        material = new THREE.MeshStandardMaterial({ color: 0x4B0082 })
        break
  
      default:
        geometry = new THREE.BoxGeometry(0.1, 0.5, 0.1)
        material = new THREE.MeshStandardMaterial({ color: 0x555555 })
    }
    const weaponMesh = new THREE.Mesh(geometry, material)
    weaponMesh.userData.weaponId = weaponData
    weaponMesh.castShadow = true
    weaponMesh.receiveShadow = true
    return weaponMesh
  }      

  equipWeapon(weaponId) {
    const weapon = this.items.find(item => item.id === weaponId && item.type === 'weapon')
    if (weapon) {
      this.selectedWeapon = weapon
      return true
    }
    return false
  }

  getWeapons() {
    return this.items.filter(item => item.type === 'weapon')
  }

  hasItem(itemId) {
    return this.items.some(item => item.id === itemId)
  }
}

