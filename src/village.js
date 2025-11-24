import * as THREE from 'three'
import { loadGltf } from './tools.js'

export class Village extends THREE.Group {
  constructor() {
    super()
    this.name = 'Village'
    this.buildings = []
    this.interactiveZones = []
  }

  async createVillage() {
    // Créer des bâtiments améliorés
    await this.createShop()
    await this.createHouses()
    await this.createWell()
    await this.createDecorations()
    await this.createForest()

    // Créer des zones interactives
    this.createInteractiveZones()
  }

  createPaths() {
    // Créer des chemins de terre entre les maisons (style Pokémon)
    const pathMaterial = new THREE.MeshStandardMaterial({
      color: 0x8B7355,
      roughness: 0.9,
      metalness: 0.1
    })

    // Chemins horizontaux
    const horizontalPaths = [
      { x: -22.5, z: -10, width: 50, depth: 2 },
      { x: -22.5, z: -20, width: 50, depth: 2 },
      { x: -22.5, z: -30, width: 50, depth: 2 },
      { x: -22.5, z: -40, width: 50, depth: 2 }
    ]

    for (const path of horizontalPaths) {
      const pathGeometry = new THREE.PlaneGeometry(path.width, path.depth)
      const pathMesh = new THREE.Mesh(pathGeometry, pathMaterial)
      pathMesh.rotation.x = -Math.PI / 2
      pathMesh.position.set(path.x, 0.01, path.z)
      pathMesh.receiveShadow = true
      this.add(pathMesh)
    }

    // Chemins verticaux
    const verticalPaths = [
      { x: -40, z: -25, width: 2, depth: 35 },
      { x: -25, z: -25, width: 2, depth: 35 },
      { x: -10, z: -25, width: 2, depth: 35 },
      { x: 5, z: -25, width: 2, depth: 35 }
    ]

    for (const path of verticalPaths) {
      const pathGeometry = new THREE.PlaneGeometry(path.width, path.depth)
      const pathMesh = new THREE.Mesh(pathGeometry, pathMaterial)
      pathMesh.rotation.x = -Math.PI / 2
      pathMesh.position.set(path.x, 0.01, path.z)
      pathMesh.receiveShadow = true
      this.add(pathMesh)
    }

    // Chemin principal vers le shop
    const mainPathGeometry = new THREE.PlaneGeometry(4, 30)
    const mainPathMesh = new THREE.Mesh(mainPathGeometry, pathMaterial)
    mainPathMesh.rotation.x = -Math.PI / 2
    mainPathMesh.position.set(-20, 0.01, -5)
    mainPathMesh.receiveShadow = true
    this.add(mainPathMesh)
  }

  async createShop() {
    // Boutique principale avec plus de détails
    const shopGeometry = new THREE.BoxGeometry(8, 6, 8)
    const shopMaterial = new THREE.MeshStandardMaterial({
      color: 0x8B4513,
      roughness: 0.8,
      metalness: 0.1
    })
    const shop = new THREE.Mesh(shopGeometry, shopMaterial)
    shop.position.set(-20, 3, -5) // Position centrale du village
    shop.castShadow = true
    shop.receiveShadow = true
    this.add(shop)

    // Fenêtres
    const windowGeometry = new THREE.PlaneGeometry(1.5, 1.5)
    const windowMaterial = new THREE.MeshStandardMaterial({
      color: 0x4a90e2,
      emissive: 0x1a3a5a,
      emissiveIntensity: 0.3,
      transparent: true,
      opacity: 0.7
    })

    const window1 = new THREE.Mesh(windowGeometry, windowMaterial)
    window1.position.set(-20, 4, -5.01) // Position centrale du village
    this.add(window1)

    const window2 = new THREE.Mesh(windowGeometry, windowMaterial)
    window2.position.set(-20.01, 4, -5) // Position centrale du village
    window2.rotation.y = Math.PI / 2
    this.add(window2)

    // Porte
    const doorGeometry = new THREE.PlaneGeometry(1.5, 2.5)
    const doorMaterial = new THREE.MeshStandardMaterial({
      color: 0x654321,
      roughness: 0.9
    })
    const door = new THREE.Mesh(doorGeometry, doorMaterial)
    door.position.set(-20, 1.5, -5.01) // Position centrale du village
    this.add(door)

    // Toit avec tuiles
    const roofGeometry = new THREE.ConeGeometry(6, 3, 4)
    const roofMaterial = new THREE.MeshStandardMaterial({
      color: 0x8B0000,
      roughness: 0.7
    })
    const roof = new THREE.Mesh(roofGeometry, roofMaterial)
    roof.position.set(-20, 7.5, -5) // Position centrale du village
    roof.rotation.y = Math.PI / 4
    roof.castShadow = true
    this.add(roof)

    // Cheminée
    const chimneyGeometry = new THREE.BoxGeometry(0.8, 2, 0.8)
    const chimneyMaterial = new THREE.MeshStandardMaterial({ color: 0x555555 })
    const chimney = new THREE.Mesh(chimneyGeometry, chimneyMaterial)
    chimney.position.set(-18, 8.5, -18)
    chimney.castShadow = true
    this.add(chimney)

    // Panneau "SHOP" amélioré
    const signGeometry = new THREE.PlaneGeometry(3, 1.2)
    const signMaterial = new THREE.MeshStandardMaterial({
      color: 0xFFD700,
      emissive: 0x664400,
      emissiveIntensity: 0.5
    })
    const sign = new THREE.Mesh(signGeometry, signMaterial)
    sign.position.set(-20, 5.5, -5.1) // Position centrale du village
    sign.rotation.x = -Math.PI / 2
    this.add(sign)

    // Support du panneau
    const signSupport = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.1, 1, 8),
      new THREE.MeshStandardMaterial({ color: 0x654321 })
    )
    signSupport.position.set(-20, 0.5, -5.1) // Position centrale du village
    signSupport.rotation.x = Math.PI / 2
    this.add(signSupport)

    this.buildings.push({
      mesh: shop,
      type: 'shop',
      position: new THREE.Vector3(-20, 0, -5), // Position centrale du village
      size: 8
    })
  }

  async createHouses() {
    // Village style Pokémon avec grille et espacement
    // Espacement de 12 unités entre chaque maison (6 pour la maison + 6 d'espace)
    const housePositions = [
      // Ligne 1 (nord)
      { x: -40, z: -10, color: 0xD2691E },
      { x: -25, z: -10, color: 0xCD853F },
      { x: -10, z: -10, color: 0xB8860B },
      { x: 5, z: -10, color: 0xDEB887 },

      // Ligne 2
      { x: -40, z: -20, color: 0xD2691E },
      { x: -25, z: -20, color: 0xCD853F },
      { x: -10, z: -20, color: 0xB8860B },
      { x: 5, z: -20, color: 0xDEB887 },

      // Ligne 3
      { x: -40, z: -30, color: 0xD2691E },
      { x: -25, z: -30, color: 0xCD853F },
      { x: -10, z: -30, color: 0xB8860B },
      { x: 5, z: -30, color: 0xDEB887 },

      // Ligne 4 (sud)
      { x: -40, z: -40, color: 0xD2691E },
      { x: -25, z: -40, color: 0xCD853F },
      { x: -10, z: -40, color: 0xB8860B },
      { x: 5, z: -40, color: 0xDEB887 }
    ]

    // Créer des chemins entre les maisons
    this.createPaths()

    for (const pos of housePositions) {
      const houseGeometry = new THREE.BoxGeometry(6, 5, 6)
      const houseMaterial = new THREE.MeshStandardMaterial({
        color: pos.color,
        roughness: 0.8
      })
      const house = new THREE.Mesh(houseGeometry, houseMaterial)
      house.position.set(pos.x, 2.5, pos.z)
      house.castShadow = true
      house.receiveShadow = true
      this.add(house)

      // Fenêtres pour chaque maison
      const windowGeometry = new THREE.PlaneGeometry(1, 1)
      const windowMaterial = new THREE.MeshStandardMaterial({
        color: 0x4a90e2,
        emissive: 0x1a3a5a,
        emissiveIntensity: 0.2,
        transparent: true,
        opacity: 0.6
      })

      // Fenêtre avant
      const window1 = new THREE.Mesh(windowGeometry, windowMaterial)
      window1.position.set(pos.x, 3.5, pos.z + 3.01)
      this.add(window1)

      // Fenêtre côté
      const window2 = new THREE.Mesh(windowGeometry, windowMaterial)
      window2.position.set(pos.x + 3.01, 3.5, pos.z)
      window2.rotation.y = Math.PI / 2
      this.add(window2)

      // Porte
      const doorGeometry = new THREE.PlaneGeometry(1, 2)
      const doorMaterial = new THREE.MeshStandardMaterial({
        color: 0x654321,
        roughness: 0.9
      })
      const door = new THREE.Mesh(doorGeometry, doorMaterial)
      door.position.set(pos.x, 1.5, pos.z + 3.01)
      this.add(door)

      // Toit
      const roofGeometry = new THREE.ConeGeometry(4.5, 2.5, 4)
      const roofMaterial = new THREE.MeshStandardMaterial({
        color: 0x654321,
        roughness: 0.7
      })
      const roof = new THREE.Mesh(roofGeometry, roofMaterial)
      roof.position.set(pos.x, 5.75, pos.z)
      roof.rotation.y = Math.PI / 4
      roof.castShadow = true
      this.add(roof)

      // Cheminée aléatoire
      if (Math.random() > 0.5) {
        const chimneyGeometry = new THREE.BoxGeometry(0.6, 1.5, 0.6)
        const chimneyMaterial = new THREE.MeshStandardMaterial({ color: 0x555555 })
        const chimney = new THREE.Mesh(chimneyGeometry, chimneyMaterial)
        chimney.position.set(pos.x + 1, 6.5, pos.z - 1)
        chimney.castShadow = true
        this.add(chimney)
      }

      this.buildings.push({
        mesh: house,
        type: 'house',
        position: new THREE.Vector3(pos.x, 0, pos.z),
        size: 6
      })
    }
  }

  async createWell() {
    // Puit au centre du village (près du shop)
    const wellBase = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 1.5, 0.5, 16),
      new THREE.MeshStandardMaterial({ color: 0x696969 })
    )
    wellBase.position.set(-20, 0.25, -15) // Position ajustée
    this.add(wellBase)

    const wellTop = new THREE.Mesh(
      new THREE.CylinderGeometry(1.2, 1.2, 0.3, 16),
      new THREE.MeshStandardMaterial({ color: 0x808080 })
    )
    wellTop.position.set(-20, 0.65, -15) // Position ajustée
    this.add(wellTop)

    // Support pour la corde
    const supportGeometry = new THREE.BoxGeometry(0.2, 1.5, 0.2)
    const supportMaterial = new THREE.MeshStandardMaterial({ color: 0x654321 })
    const support1 = new THREE.Mesh(supportGeometry, supportMaterial)
    support1.position.set(-20.5, 1.5, -15) // Position ajustée
    this.add(support1)
    const support2 = new THREE.Mesh(supportGeometry, supportMaterial)
    support2.position.set(-19.5, 1.5, -15) // Position ajustée
    this.add(support2)

    const crossbar = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.15, 0.15),
      supportMaterial
    )
    crossbar.position.set(-20, 1.8, -15) // Position ajustée
    this.add(crossbar)
  }

  createInteractiveZones() {
    // Zone interactive pour le shop
    const shopZone = {
      position: new THREE.Vector3(-20, 0, -5), // Position centrale du village
      radius: 5,
      type: 'shop',
      name: 'Boutique'
    }
    this.interactiveZones.push(shopZone)

    // Zone interactive pour le puit (pourrait donner de l'or ou des items)
    const wellZone = {
      position: new THREE.Vector3(-20, 0, -15), // Position ajustée
      radius: 2,
      type: 'well',
      name: 'Puit'
    }
    this.interactiveZones.push(wellZone)
  }

  getNearestInteractiveZone(position) {
    let nearest = null
    let minDistance = Infinity

    for (const zone of this.interactiveZones) {
      const distance = position.distanceTo(zone.position)
      if (distance <= zone.radius && distance < minDistance) {
        minDistance = distance
        nearest = zone
      }
    }

    return nearest
  }

  async createDecorations() {
    // Ajouter des buissons autour du village (éviter les chemins)
    const bushPositions = [
      { x: -32, z: -15 }, { x: -18, z: -25 }, { x: -3, z: -15 },
      { x: -32, z: -35 }, { x: -18, z: -5 }, { x: 8, z: -25 },
      { x: -32, z: -25 }, { x: -3, z: -35 }, { x: 8, z: -15 },
      { x: -32, z: -5 }, { x: 8, z: -35 }
    ]

    for (const pos of bushPositions) {
      try {
        const bush = await loadGltf(Math.random() > 0.5 ? 'bush1' : 'bush2')
        bush.scale.set(0.5, 0.5, 0.5)
        bush.position.set(pos.x, 0, pos.z)
        this.add(bush)
      } catch (e) {
        // Fallback si le modèle n'existe pas
        const bushGeometry = new THREE.SphereGeometry(0.8, 8, 8)
        const bushMaterial = new THREE.MeshStandardMaterial({ color: 0x228B22 })
        const bush = new THREE.Mesh(bushGeometry, bushMaterial)
        bush.position.set(pos.x, 0.8, pos.z)
        bush.castShadow = true
        this.add(bush)
      }
    }

    // Ajouter des fleurs
    const flowerPositions = [
      { x: -22, z: -18 }, { x: -18, z: -22 }, { x: -12, z: -18 },
      { x: -28, z: -22 }, { x: -8, z: -22 }
    ]

    for (const pos of flowerPositions) {
      try {
        const flower = await loadGltf('flowers1')
        flower.scale.set(0.3, 0.3, 0.3)
        flower.position.set(pos.x, 0, pos.z)
        this.add(flower)
      } catch (e) {
        // Fallback
        const flowerGeometry = new THREE.ConeGeometry(0.2, 0.3, 6)
        const flowerMaterial = new THREE.MeshStandardMaterial({ color: 0xFF69B4 })
        const flower = new THREE.Mesh(flowerGeometry, flowerMaterial)
        flower.position.set(pos.x, 0.15, pos.z)
        this.add(flower)
      }
    }

    // Ajouter des pierres
    const stonePositions = [
      { x: -28, z: -12 }, { x: -12, z: -28 }, { x: 2, z: -20 }
    ]

    for (const pos of stonePositions) {
      try {
        const stone = await loadGltf(Math.random() > 0.5 ? 'stone1' : 'stone2')
        stone.scale.set(0.4, 0.4, 0.4)
        stone.position.set(pos.x, 0, pos.z)
        this.add(stone)
      } catch (e) {
        // Fallback
        const stoneGeometry = new THREE.DodecahedronGeometry(0.5, 0)
        const stoneMaterial = new THREE.MeshStandardMaterial({ color: 0x808080 })
        const stone = new THREE.Mesh(stoneGeometry, stoneMaterial)
        stone.position.set(pos.x, 0.5, pos.z)
        stone.castShadow = true
        this.add(stone)
      }
    }

    // Ajouter de l'herbe
    const grassPositions = [
      { x: -24, z: -16 }, { x: -16, z: -24 }, { x: -14, z: -16 },
      { x: -26, z: -24 }, { x: -6, z: -24 }, { x: -4, z: -16 }
    ]

    for (const pos of grassPositions) {
      try {
        const grass = await loadGltf('grass1')
        grass.scale.set(0.2, 0.2, 0.2)
        grass.position.set(pos.x, 0, pos.z)
        this.add(grass)
      } catch (e) {
        // Fallback
        const grassGeometry = new THREE.ConeGeometry(0.15, 0.2, 6)
        const grassMaterial = new THREE.MeshStandardMaterial({ color: 0x32CD32 })
        const grass = new THREE.Mesh(grassGeometry, grassMaterial)
        grass.position.set(pos.x, 0.1, pos.z)
        this.add(grass)
      }
    }
  }

  async createForest() {
    // Créer une forêt autour du village (encore plus éloignée avec espacement)
    const treeTypes = ['oak1', 'oak2', 'oak3', 'pine1', 'spruce1', 'birch1']
    const minTreeDistance = 8 // Distance minimale entre les arbres
    const forestZones = [
      // Zone nord - très loin
      { minX: -150, maxX: -100, minZ: -50, maxZ: 50, count: 25 },
      // Zone sud - très loin
      { minX: -100, maxX: 50, minZ: -150, maxZ: -100, count: 30 },
      // Zone est - très loin
      { minX: 50, maxX: 150, minZ: -150, maxZ: 50, count: 35 },
      // Zone ouest - très loin
      { minX: -180, maxX: -120, minZ: -150, maxZ: 50, count: 30 }
    ]

    // Fonction pour créer un arbre simple (fallback)
    const createSimpleTree = (x, z) => {
      const treeGroup = new THREE.Group()

      // Tronc
      const trunkGeometry = new THREE.CylinderGeometry(0.3, 0.4, 3, 8)
      const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513 })
      const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial)
      trunk.position.y = 1.5
      trunk.castShadow = true
      treeGroup.add(trunk)

      // Feuillage
      const foliageGeometry = new THREE.ConeGeometry(1.5, 3, 8)
      const foliageMaterial = new THREE.MeshStandardMaterial({ color: 0x228B22 })
      const foliage = new THREE.Mesh(foliageGeometry, foliageMaterial)
      foliage.position.y = 4
      foliage.castShadow = true
      treeGroup.add(foliage)

      treeGroup.position.set(x, 0, z)
      return treeGroup
    }

    // Charger les modèles d'arbres en parallèle (batch) avec espacement
    const treePositions = []
    const placedTrees = [] // Pour vérifier l'espacement

    for (const zone of forestZones) {
      let attempts = 0
      let placed = 0
      const maxAttempts = zone.count * 10 // Limiter les tentatives

      while (placed < zone.count && attempts < maxAttempts) {
        attempts++
        const x = THREE.MathUtils.randFloat(zone.minX, zone.maxX)
        const z = THREE.MathUtils.randFloat(zone.minZ, zone.maxZ)

        // Éviter de placer des arbres trop près du village
        const distFromVillage = Math.sqrt((x + 20) ** 2 + (z + 20) ** 2)
        if (distFromVillage < 80) continue

        // Vérifier l'espacement avec les autres arbres
        let tooClose = false
        for (const placedTree of placedTrees) {
          const dist = Math.sqrt((x - placedTree.x) ** 2 + (z - placedTree.z) ** 2)
          if (dist < minTreeDistance) {
            tooClose = true
            break
          }
        }

        if (!tooClose) {
          treePositions.push({ x, z })
          placedTrees.push({ x, z })
          placed++
        }
      }
    }

    // Charger les arbres par petits lots pour éviter de bloquer
    const batchSize = 10
    for (let i = 0; i < treePositions.length; i += batchSize) {
      const batch = treePositions.slice(i, i + batchSize)

      const batchPromises = batch.map(async ({ x, z }) => {
        try {
          const treeType = treeTypes[Math.floor(Math.random() * treeTypes.length)]
          const tree = await loadGltf(treeType)
          const scale = THREE.MathUtils.randFloat(0.8, 1.2)
          tree.scale.set(scale, scale, scale)
          tree.position.set(x, 0, z)
          tree.rotation.y = Math.random() * Math.PI * 2
          return tree
        } catch (e) {
          // Fallback - créer un arbre simple
          return createSimpleTree(x, z)
        }
      })

      const trees = await Promise.all(batchPromises)
      trees.forEach(tree => this.add(tree))

      // Petit délai pour permettre au rendu de se faire
      await new Promise(resolve => setTimeout(resolve, 10))
    }
  }

  isInVillage(position) {
    // Vérifier si la position est dans la zone du village (approximativement)
    return position.x > -50 && position.x < 10 &&
      position.z > -50 && position.z < 0
  }
}

