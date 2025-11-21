import * as THREE from 'three'
import { WebGLRenderer } from 'three'                   // AJOUT: fallback
import { WebGPURenderer } from 'three/webgpu'
import { Scene } from './scene.js'  
import { Camera } from './camera.js'
import { Avatar } from './avatar.js'

export class Application {
  constructor() {
    this.renderer = (navigator.gpu)
      ? new WebGPURenderer({ antialias: true })
      : new WebGLRenderer({ antialias: true })
    this.renderer.setSize(window.innerWidth, window.innerHeight)
    document.body.appendChild(this.renderer.domElement)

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
    window.addEventListener('keyup',   e => { window.keyStates[e.code] = false })

    this.initParams()
    this.initCamera()
    this.initScene()
    this.initAvatar()
    this.renderer.setAnimationLoop(this.render.bind(this))
  }

  initAvatar() {
    this.avatar = new Avatar()
    this.scene.add(this.avatar)
    console.log('Avatar added to the scene')

    window.addEventListener('keydown', e => 
        { if (e.code === 'KeyF') this.camera.toggleFollow(this.avatar) }
    )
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
    if (!this.scene || !this.camera || !this.renderer) return
    const delta = this.clock.getDelta()
    if (this.avatar) this.avatar.update(delta, this.camera)
    if (this.camera) this.camera.update(delta)
    this.scene.render(this.renderer, this.camera)
  }

}