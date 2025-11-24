export class Shop {
  constructor() {
    this.items = [
      {
        id: 'sword_basic',
        name: 'Épée Basique',
        type: 'weapon',
        price: 50,
        damage: 10,
        description: 'Une épée simple mais efficace'
      },
      {
        id: 'sword_iron',
        name: 'Épée de Fer',
        type: 'weapon',
        price: 150,
        damage: 25,
        description: 'Une épée forgée en fer pur'
      },
      {
        id: 'sword_steel',
        name: 'Épée d\'Acier',
        type: 'weapon',
        price: 300,
        damage: 45,
        description: 'Une épée en acier trempé'
      },
      {
        id: 'axe_wood',
        name: 'Hache en Bois',
        type: 'weapon',
        price: 80,
        damage: 15,
        description: 'Une hache rustique'
      },
      {
        id: 'bow_basic',
        name: 'Arc Simple',
        type: 'weapon',
        price: 120,
        damage: 20,
        description: 'Un arc de chasseur'
      },
      {
        id: 'staff_magic',
        name: 'Bâton Magique',
        type: 'weapon',
        price: 500,
        damage: 60,
        description: 'Un bâton imprégné de magie'
      }
    ]
  }

  getItem(itemId) {
    return this.items.find(item => item.id === itemId)
  }

  getAllItems() {
    return this.items
  }

  buyItem(itemId, inventory) {
    const shopItem = this.getItem(itemId)
    if (!shopItem) {
      return { success: false, message: 'Item introuvable' }
    }

    if (inventory.hasItem(itemId)) {
      return { success: false, message: 'Vous possédez déjà cet item' }
    }

    if (inventory.gold < shopItem.price) {
      return { success: false, message: 'Pas assez d\'or' }
    }

    if (inventory.removeGold(shopItem.price)) {
      const itemToAdd = { ...shopItem }
      if (inventory.addItem(itemToAdd)) {
        return { success: true, message: `${shopItem.name} acheté!` }
      } else {
        inventory.addGold(shopItem.price) // Rembourser
        return { success: false, message: 'Inventaire plein' }
      }
    }

    return { success: false, message: 'Erreur lors de l\'achat' }
  }
}

