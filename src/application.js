import * as THREE from 'three'
import { WebGLRenderer } from 'three'
import { WebGPURenderer } from 'three/webgpu'
import { Scene } from './scene.js'
import { Camera } from './camera.js'
import { Avatar } from './avatar.js'
import { Inventory } from './inventory.js'
import { Shop } from './shop.js'
import { Village } from './village.js'
import { InteractionSystem } from './interactions.js'
import { UI } from './ui.js'

export class Application {
  constructor() {
    this.initRenderer()

    this.clock = new THREE.Clock()

    window.addEventListener('resize', () => {
      if (!this.camera || !this.renderer) return
      this.camera.aspect = window.innerWidth / window.innerHeight
      this.camera.updateProjectionMatrix?.()
      this.renderer.setSize(window.innerWidth, window.innerHeight)
    })

    // initialisation input clavier
    if (!window.keyStates) window.keyStates = {}
    window.addEventListener('keydown', e => { window.keyStates[e.code] = true })
    window.addEventListener('keyup', e => { window.keyStates[e.code] = false })

    this.initParams()
    this.initCamera()
    this.initAsync()
  }

  initRenderer() {
    try {
      this.renderer = new WebGLRenderer({ antialias: true })
      console.log('WebGL renderer créé')

      this.renderer.setSize(window.innerWidth, window.innerHeight)
      this.renderer.setClearColor(0x87CEEB, 1) // Couleur ciel bleu clair
      this.renderer.shadowMap.enabled = true
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap

      // Style le canvas pour qu'il couvre tout l'écran
      this.renderer.domElement.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        z-index: 0;
        display: block;
        margin: 0;
        padding: 0;
      `
      document.body.appendChild(this.renderer.domElement)
      console.log('Canvas ajouté au DOM, taille:', window.innerWidth, 'x', window.innerHeight)
    } catch (error) {
      console.error('Erreur lors de la création du renderer:', error)
      throw error
    }
  }

  async initAsync() {
    try {
      await this.initScene()
      await this.initGameSystems()
      this.initAvatar()
      console.log('Initialisation complète, démarrage du rendu')
      this.renderer.setAnimationLoop(this.render.bind(this))
    } catch (error) {
      console.error('Erreur lors de l\'initialisation:', error)
      this.renderer.setAnimationLoop(this.render.bind(this))
    }
  }

  async initGameSystems() {
    this.inventory = new Inventory()
    this.shop = new Shop()
    this.village = new Village()
    // Armes de test (retirer plus tard)
    // this.inventory.addItem({ id: 'sword_basic', type: 'weapon' })
    // this.inventory.addItem({ id: 'axe_wood', type: 'weapon' })
    await this.village.createVillage()
    this.scene.add(this.village)
    this.ui = new UI(this.inventory, this.shop)
  }

  initAvatar() {
    this.avatar = new Avatar()
    // Positionner l'avatar au centre du village
    this.avatar.position.set(-20, 0, -5)
    this.scene.add(this.avatar)
    console.log('Avatar added to the scene')

    this.avatar.setInventoryWeapon(this.inventory)
    this.ui?.setAvatar(this.avatar)

    window.addEventListener('keydown', e => { if (e.code === 'KeyF') this.camera.toggleFollow(this.avatar) })
    this.interactionSystem = new InteractionSystem(
      this.avatar,
      this.village,
      this.inventory,
      this.shop,
      this.ui
    )

    // Mise à jour visuelle automatique quand l'arme change
    window.addEventListener('weaponChange', () => {
      this.avatar.updateWeaponEquipped()
    })

    // Gestion des touches armes
    window.addEventListener('keydown', e => {
      if (e.code === 'KeyR') {
        this.inventory.cycleWeapon(1)
      } else if (e.code === 'KeyT') {
        this.inventory.cycleWeapon(-1)
      } else if (e.code === 'KeyX') {
        this.inventory.unequipWeapon()
      } else if (e.code.startsWith('Digit')) {
        const idx = parseInt(e.code.slice(5), 10) - 1
        const weapons = this.inventory.getWeapons()
        if (weapons[idx]) this.inventory.equipWeapon(weapons[idx].id)
      } else if (e.code === 'KeyC') {
        this.avatar?.performAttack()
      }
    })

    window.addEventListener('mousedown', e => {
      if (e.button === 0) {
        this.avatar?.performAttack()
      }
    })
  }

  async initScene() {
    this.scene = new Scene()
    this.scene.addAmbientLight()
    try {
      await this.scene.addGround(this.groundParams.texture, this.groundParams.repeats)
    } catch (error) {
      console.error('Error adding ground:', error)
      const geo = new THREE.PlaneGeometry(5000, 5000)
      const mat = new THREE.MeshBasicMaterial({ color: 0x555555 })
      const fallback = new THREE.Mesh(geo, mat)
      fallback.rotation.x = -Math.PI / 2
      this.scene.add(fallback)
    }
  }

  initCamera() {
    this.camera = new Camera()
    this.camera.defaultPosition()
    this.camera.enableOrbitControls(this.renderer.domElement)
  }

  initParams() {
    this.groundTextures = [
      'aerial_grass_rock',
      'brown_mud_leaves_01',
      'forrest_ground_01',
      'gravelly_sand',
      'forest_floor'
    ]
    this.groundParams = { texture: this.groundTextures[0], repeats: 100 }
  }

  render() {
    if (!this.renderer) return

    // Rendre même si la scène n'est pas encore prête (fond coloré)
    if (!this.scene || !this.camera) {
      this.renderer.clear()
      this.renderer.setClearColor(0x87CEEB, 1)
      this.renderer.clear()
      return
    }
    const delta = this.clock.getDelta()
    if (this.avatar) this.avatar.update(delta, this.camera)
    if (this.camera) this.camera.update(delta)
    if (this.interactionSystem) this.interactionSystem.update(delta)
    if (this.ui) this.ui.updateHUD()
    this.scene.render(this.renderer, this.camera)
  }

}