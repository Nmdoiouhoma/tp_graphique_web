import * as THREE from 'three'

if (!window.keyStates) window.keyStates = {}
const keyStates = window.keyStates

export class InteractionSystem {
  constructor(avatar, village, inventory, shop, ui) {
    this.avatar = avatar
    this.village = village
    this.inventory = inventory
    this.shop = shop
    this.ui = ui
    
    this.currentZone = null
    this.interactionCooldown = 0
    this.cooldownTime = 0.3 // 300ms entre les interactions
    
    this.setupKeyBindings()
  }

  setupKeyBindings() {
    // Touche E pour interagir
    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyE' && this.interactionCooldown <= 0) {
        this.handleInteraction()
        this.interactionCooldown = this.cooldownTime
      }
      
      // Touche I pour ouvrir/fermer l'inventaire
      if (e.code === 'KeyI') {
        this.ui.toggleInventory()
      }
      
      // Touche B pour ouvrir/fermer le shop (si proche)
      if (e.code === 'KeyB') {
        const zone = this.getCurrentZone()
        if (zone && zone.type === 'shop') {
          this.ui.toggleShop()
        }
      }
      
      // Touche Escape pour fermer les menus
      if (e.code === 'Escape') {
        this.ui.closeAllMenus()
      }
    })
  }

  getCurrentZone() {
    if (!this.avatar || !this.village) return null
    
    const avatarPos = new THREE.Vector3()
    this.avatar.getWorldPosition(avatarPos)
    avatarPos.y = 0 // Ignorer la hauteur
    
    return this.village.getNearestInteractiveZone(avatarPos)
  }

  handleInteraction() {
    const zone = this.getCurrentZone()
    
    if (!zone) {
      this.ui.showMessage('Aucune interaction disponible ici', 2000)
      return
    }

    switch (zone.type) {
      case 'shop':
        this.ui.toggleShop()
        break
      case 'well':
        this.interactWithWell()
        break
      default:
        this.ui.showMessage(`Interaction avec ${zone.name}`, 2000)
    }
  }

  interactWithWell() {
    // Le puit peut donner de l'or aléatoirement
    const goldAmount = Math.floor(Math.random() * 20) + 5
    this.inventory.addGold(goldAmount)
    this.ui.showMessage(`Vous avez trouvé ${goldAmount} pièces d'or!`, 3000)
  }

  update(delta) {
    if (this.interactionCooldown > 0) {
      this.interactionCooldown -= delta
    }

    // Mettre à jour la zone actuelle pour l'affichage UI
    const zone = this.getCurrentZone()
    if (zone !== this.currentZone) {
      this.currentZone = zone
      if (zone) {
        this.ui.showInteractionPrompt(`Appuyez sur E pour interagir avec ${zone.name}`)
      } else {
        this.ui.hideInteractionPrompt()
      }
    }
  }
}

