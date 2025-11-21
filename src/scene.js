import * as THREE from 'three'
import { createStandardMaterial } from './tools.js'

if (!window.keyStates) window.keyStates = {
}
const keyStates = window.keyStates

export class Scene extends THREE.Scene {
  constructor() {
    super()
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
    directionalLight.position.set(5, 10, 7.5)
    this.add(directionalLight)
  }

  addAmbientLight() {
    const light = new THREE.AmbientLight(0xffffff, 0.5);
    this.add(light);
  }

  async addGround(texture, repeats) {
    const geometry = new THREE.PlaneGeometry(5000, 5000);
    const material = createStandardMaterial(texture, repeats);
    const plane = new THREE.Mesh(geometry, material);
    plane.rotation.x = -Math.PI / 2;
    material.receiveShadow = true;
    plane.receiveShadow = true;
    this.add(plane);
  }

  render(renderer, camera) {
    camera.update()
    renderer.render(this, camera)
  }
}
