export class UI {
  constructor(inventory, shop, avatar = null) {
    this.inventory = inventory
    this.shop = shop
    this.avatar = avatar
    this.inventoryOpen = false
    this.createUI()
    this.updateInventoryDisplay()
  }

  createUI() {
    // Container principal
    const container = document.createElement('div')
    container.id = 'game-ui'
    container.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 1000;
      font-family: 'Arial', sans-serif;
    `
    document.body.appendChild(container)

    // HUD - Informations en jeu
    this.createHUD(container)

    // Inventaire
    this.createInventoryUI(container)

    // Shop
    this.createShopUI(container)

    // Message temporaire
    this.createMessageUI(container)

    // Prompt d'interaction
    this.createInteractionPrompt(container)
  }

  createHUD(container) {
    const hud = document.createElement('div')
    hud.id = 'hud'
    hud.style.cssText = `
      position: absolute;
      top: 20px;
      left: 20px;
      color: white;
      background: rgba(0, 0, 0, 0.7);
      padding: 15px;
      border-radius: 10px;
      pointer-events: auto;
    `

    this.goldDisplay = document.createElement('div')
    this.goldDisplay.style.cssText = `
      font-size: 18px;
      font-weight: bold;
      margin-bottom: 10px;
    `
    this.goldDisplay.textContent = `Or: ${this.inventory.gold}`

    this.weaponDisplay = document.createElement('div')
    this.weaponDisplay.style.cssText = `
      font-size: 14px;
      color: #aaa;
      margin-bottom: 10px;
    `
    this.weaponDisplay.textContent = 'Arme: Aucune'

    const controlsInfo = document.createElement('div')
    controlsInfo.style.cssText = `
      font-size: 11px;
      color: #888;
      margin-top: 15px;
      padding-top: 10px;
      border-top: 1px solid #444;
    `
    controlsInfo.innerHTML = `
      <div>ZQSD/WASD: Déplacer</div>
      <div>Shift: Courir</div>
      <div>Espace: Sauter</div>
      <div>E: Interagir</div>
      <div>I: Inventaire</div>
      <div>B: Boutique (proche)</div>
      <div>F: Suivre avatar</div>
    `

    hud.appendChild(this.goldDisplay)
    hud.appendChild(this.weaponDisplay)
    hud.appendChild(controlsInfo)
    container.appendChild(hud)
  }

  createInventoryUI(container) {
    const inventoryPanel = document.createElement('div')
    inventoryPanel.id = 'inventory-panel'
    inventoryPanel.style.cssText = `
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 600px;
      max-height: 80vh;
      background: linear-gradient(135deg, #2c3e50 0%, #34495e 100%);
      border: 3px solid #1a1a1a;
      border-radius: 15px;
      padding: 20px;
      display: none;
      pointer-events: auto;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.8);
      overflow-y: auto;
    `

    const title = document.createElement('h2')
    title.textContent = 'Inventaire (I pour fermer)'
    title.style.cssText = `
      color: #ecf0f1;
      margin: 0 0 20px 0;
      text-align: center;
      border-bottom: 2px solid #3498db;
      padding-bottom: 10px;
    `
    inventoryPanel.appendChild(title)

    this.inventoryGrid = document.createElement('div')
    this.inventoryGrid.id = 'inventory-grid'
    this.inventoryGrid.style.cssText = `
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 10px;
      margin-bottom: 20px;
    `
    inventoryPanel.appendChild(this.inventoryGrid)

    // Section armes équipées
    const weaponsSection = document.createElement('div')
    weaponsSection.style.cssText = `margin-top: 20px;`

    const weaponsTitle = document.createElement('h3')
    weaponsTitle.textContent = 'Armes'
    weaponsTitle.style.cssText = `color: #ecf0f1; margin-bottom: 10px;`
    weaponsSection.appendChild(weaponsTitle)

    this.weaponsList = document.createElement('div')
    this.weaponsList.id = 'weapons-list'
    weaponsSection.appendChild(this.weaponsList)
    inventoryPanel.appendChild(weaponsSection)

    container.appendChild(inventoryPanel)
    this.inventoryPanel = inventoryPanel
  }

  createShopUI(container) {
    const shopPanel = document.createElement('div')
    shopPanel.id = 'shop-panel'
    shopPanel.style.cssText = `
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 700px;
      max-height: 80vh;
      background: linear-gradient(135deg, #8B4513 0%, #A0522D 100%);
      border: 3px solid #654321;
      border-radius: 15px;
      padding: 20px;
      display: none;
      pointer-events: auto;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.8);
      overflow-y: auto;
    `

    const title = document.createElement('h2')
    title.textContent = 'Boutique (B ou E pour fermer)'
    title.style.cssText = `
      color: #FFD700;
      margin: 0 0 20px 0;
      text-align: center;
      border-bottom: 2px solid #FFD700;
      padding-bottom: 10px;
      text-shadow: 2px 2px 4px rgba(0,0,0,0.5);
    `
    shopPanel.appendChild(title)

    this.shopItemsList = document.createElement('div')
    this.shopItemsList.id = 'shop-items-list'
    this.shopItemsList.style.cssText = `
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 15px;
    `
    shopPanel.appendChild(this.shopItemsList)

    container.appendChild(shopPanel)
    this.shopPanel = shopPanel
  }

  createMessageUI(container) {
    const messageBox = document.createElement('div')
    messageBox.id = 'message-box'
    messageBox.style.cssText = `
      position: absolute;
      top: 100px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(0, 0, 0, 0.9);
      color: white;
      padding: 15px 30px;
      border-radius: 10px;
      display: none;
      pointer-events: none;
      font-size: 16px;
      border: 2px solid #3498db;
      box-shadow: 0 5px 20px rgba(0, 0, 0, 0.5);
    `
    container.appendChild(messageBox)
    this.messageBox = messageBox
  }

  createInteractionPrompt(container) {
    const prompt = document.createElement('div')
    prompt.id = 'interaction-prompt'
    prompt.style.cssText = `
      position: absolute;
      bottom: 100px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(52, 152, 219, 0.9);
      color: white;
      padding: 12px 25px;
      border-radius: 8px;
      display: none;
      pointer-events: none;
      font-size: 16px;
      font-weight: bold;
      border: 2px solid #2980b9;
      box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
    `
    container.appendChild(prompt)
    this.interactionPrompt = prompt
  }

  setAvatar(avatar) {
    this.avatar = avatar
  }

  updateHUD() {
    // Mettre à jour uniquement le HUD (or et arme) - appelé chaque frame
    if (this.goldDisplay) {
      this.goldDisplay.textContent = `Or: ${this.inventory.gold}`
    }

    if (this.weaponDisplay) {
      if (this.inventory.selectedWeapon) {
        this.weaponDisplay.textContent = `Arme: ${this.inventory.selectedWeapon.name} (${this.inventory.selectedWeapon.damage} dmg)`
        this.weaponDisplay.style.color = '#4CAF50'
      } else {
        this.weaponDisplay.textContent = 'Arme: Aucune'
        this.weaponDisplay.style.color = '#aaa'
      }
    }
  }

  updateInventoryDisplay() {
    // Mettre à jour l'or
    if (this.goldDisplay) {
      this.goldDisplay.textContent = `Or: ${this.inventory.gold}`
    }

    // Mettre à jour l'arme équipée
    if (this.weaponDisplay) {
      if (this.inventory.selectedWeapon) {
        this.weaponDisplay.textContent = `Arme: ${this.inventory.selectedWeapon.name} (${this.inventory.selectedWeapon.damage} dmg)`
        this.weaponDisplay.style.color = '#4CAF50'
      } else {
        this.weaponDisplay.textContent = 'Arme: Aucune'
        this.weaponDisplay.style.color = '#aaa'
      }
    }

    // Mettre à jour la grille d'inventaire
    if (this.inventoryGrid) {
      this.inventoryGrid.innerHTML = ''

      // Afficher les items
      this.inventory.items.forEach((item, index) => {
        const slot = document.createElement('div')
        slot.style.cssText = `
          aspect-ratio: 1;
          background: rgba(52, 73, 94, 0.8);
          border: 2px solid #34495e;
          border-radius: 8px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 10px;
          cursor: pointer;
          transition: all 0.2s;
          position: relative;
        `

        if (item.type === 'weapon') {
          slot.style.borderColor = '#e74c3c'
          slot.style.background = 'rgba(231, 76, 60, 0.3)'
        }

        slot.innerHTML = `
          <div style="font-size: 24px; margin-bottom: 5px;">${this.getItemIcon(item)}</div>
          <div style="font-size: 10px; text-align: center; color: #ecf0f1;">${item.name}</div>
        `

        slot.addEventListener('mouseenter', () => {
          slot.style.transform = 'scale(1.1)'
          slot.style.borderColor = '#3498db'
        })
        slot.addEventListener('mouseleave', () => {
          slot.style.transform = 'scale(1)'
          slot.style.borderColor = item.type === 'weapon' ? '#e74c3c' : '#34495e'
        })

        slot.addEventListener('click', () => {
          if (item.type === 'weapon') {
            this.equipWeapon(item.id)
            this.showMessage(`${item.name} équipé!`, 2000)
          }
        })

        this.inventoryGrid.appendChild(slot)
      })

      // Remplir les slots vides
      for (let i = this.inventory.items.length; i < this.inventory.maxSlots; i++) {
        const emptySlot = document.createElement('div')
        emptySlot.style.cssText = `
          aspect-ratio: 1;
          background: rgba(44, 62, 80, 0.5);
          border: 2px dashed #34495e;
          border-radius: 8px;
        `
        this.inventoryGrid.appendChild(emptySlot)
      }
    }

    // Mettre à jour la liste des armes
    if (this.weaponsList) {
      this.weaponsList.innerHTML = ''
      const weapons = this.inventory.getWeapons()

      if (weapons.length === 0) {
        this.weaponsList.innerHTML = '<div style="color: #95a5a6; font-style: italic;">Aucune arme</div>'
      } else {
        weapons.forEach(weapon => {
          const weaponItem = document.createElement('div')
          weaponItem.style.cssText = `
            background: ${weapon.id === this.inventory.selectedWeapon?.id ? 'rgba(46, 204, 113, 0.3)' : 'rgba(52, 73, 94, 0.5)'};
            border: 2px solid ${weapon.id === this.inventory.selectedWeapon?.id ? '#2ecc71' : '#34495e'};
            border-radius: 8px;
            padding: 10px;
            margin-bottom: 10px;
            cursor: pointer;
            transition: all 0.2s;
          `
          weaponItem.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <div>
                <div style="font-weight: bold; color: #ecf0f1;">${weapon.name}</div>
                <div style="font-size: 12px; color: #bdc3c7;">${weapon.description}</div>
                <div style="font-size: 12px; color: #e74c3c; margin-top: 5px;">Dégâts: ${weapon.damage}</div>
              </div>
              ${weapon.id === this.inventory.selectedWeapon?.id ? '<div style="color: #2ecc71;">✓ Équipé</div>' : '<button style="padding: 5px 15px; background: #3498db; border: none; border-radius: 5px; color: white; cursor: pointer;">Équiper</button>'}
            </div>
          `

          const button = weaponItem.querySelector('button')
          if (button) {
            button.addEventListener('click', () => {
              this.equipWeapon(weapon.id)
              this.showMessage(`${weapon.name} équipé!`, 2000)
            })
          }

          this.weaponsList.appendChild(weaponItem)
        })
      }
    }
  }

  updateShopDisplay() {
    if (!this.shopItemsList) return

    this.shopItemsList.innerHTML = ''

    this.shop.getAllItems().forEach(item => {
      const itemCard = document.createElement('div')
      itemCard.style.cssText = `
        background: rgba(139, 69, 19, 0.6);
        border: 2px solid #654321;
        border-radius: 10px;
        padding: 15px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      `

      const alreadyOwned = this.inventory.hasItem(item.id)

      itemCard.innerHTML = `
        <div style="font-size: 20px; font-weight: bold; color: #FFD700;">${item.name}</div>
        <div style="font-size: 12px; color: #f0f0f0;">${item.description}</div>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 10px;">
          <div>
            <div style="color: #e74c3c; font-weight: bold;">Dégâts: ${item.damage}</div>
            <div style="color: #FFD700; font-weight: bold; font-size: 18px;">${item.price} or</div>
          </div>
          <button 
            style="
              padding: 10px 20px; 
              background: ${alreadyOwned ? '#95a5a6' : this.inventory.gold >= item.price ? '#27ae60' : '#e74c3c'}; 
              border: none; 
              border-radius: 5px; 
              color: white; 
              cursor: ${alreadyOwned ? 'not-allowed' : 'pointer'};
              font-weight: bold;
              pointer-events: ${alreadyOwned ? 'none' : 'auto'};
            "
            ${alreadyOwned ? 'disabled' : ''}
          >
            ${alreadyOwned ? 'Possédé' : this.inventory.gold >= item.price ? 'Acheter' : 'Pas assez d\'or'}
          </button>
        </div>
      `

      const button = itemCard.querySelector('button')
      if (button && !alreadyOwned) {
        button.addEventListener('click', () => {
          const result = this.shop.buyItem(item.id, this.inventory)
          this.showMessage(result.message, 3000)
          this.updateInventoryDisplay()
          this.updateShopDisplay()
        })
      }

      this.shopItemsList.appendChild(itemCard)
    })
  }

  getItemIcon(item) {
    const icons = {
      'sword_basic': '⚔️',
      'sword_iron': '🗡️',
      'sword_steel': '⚔️',
      'axe_wood': '🪓',
      'bow_basic': '🏹',
      'staff_magic': '🪄'
    }
    return icons[item.id] || '📦'
  }

  toggleInventory() {
    this.inventoryOpen = !this.inventoryOpen
    this.inventoryPanel.style.display = this.inventoryOpen ? 'block' : 'none'
    if (this.inventoryOpen) {
      this.updateInventoryDisplay()
    }
  }

  equipWeapon(itemId) {
    if (this.inventory.equipWeapon(itemId)) {
      this.avatar?.updateWeaponEquipped()
      this.updateInventoryDisplay()
      this.updateHUD()
    }
  }

  toggleShop() {
    this.shopOpen = !this.shopOpen
    this.shopPanel.style.display = this.shopOpen ? 'block' : 'none'
    if (this.shopOpen) {
      this.updateShopDisplay()
    }
  }

  closeAllMenus() {
    this.inventoryOpen = false
    this.shopOpen = false
    this.inventoryPanel.style.display = 'none'
    this.shopPanel.style.display = 'none'
  }

  showMessage(text, duration = 3000) {
    this.messageBox.textContent = text
    this.messageBox.style.display = 'block'

    setTimeout(() => {
      this.messageBox.style.display = 'none'
    }, duration)
  }

  showInteractionPrompt(text) {
    this.interactionPrompt.textContent = text
    this.interactionPrompt.style.display = 'block'
  }

  hideInteractionPrompt() {
    this.interactionPrompt.style.display = 'none'
  }
}

