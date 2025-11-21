import * as THREE from 'three'
import { createStandardMaterial } from './tools.js' 
export class Scene extends THREE.Scene {
    constructor() {
        super()
        const DirectionalLight = new THREE.DirectionalLight(0xffffff, 0,8)
        DirectionalLight.position.set(5, 10, 7.5)
        this.add(DirectionalLight)
    }
    
    addAvatar() {
      const avatar = new THREE.Group()
      const redMat = new THREE.MeshStandardMaterial({ color: 0xff0000 })

      // Corps (boîte)
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.4, 0.6), redMat)
      body.position.set(0, 1.3, 0)
      avatar.add(body)

      // Tête (sphère)
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 14), redMat)
      head.position.set(0, 2.2, 0)
      avatar.add(head)

      // Bras (cylindres)
      const armGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.9, 12)
      const armL = new THREE.Mesh(armGeo, redMat)
      const armR = new THREE.Mesh(armGeo, redMat)
      armL.position.set(-0.75, 1.4, 0)
      armR.position.set(0.75, 1.4, 0)
      avatar.add(armL, armR)

      // Jambes (cylindres)
      const legGeo = new THREE.CylinderGeometry(0.18, 0.18, 1.0, 12)
      const legL = new THREE.Mesh(legGeo, redMat)
      const legR = new THREE.Mesh(legGeo, redMat)
      legL.position.set(-0.25, 0.5, 0)
      legR.position.set(0.25, 0.5, 0)
      avatar.add(legL, legR)

      avatar.position.y = 0

      avatar.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true } })

      this.add(avatar)
      this.avatar = avatar
  }

  addAmbientLight() {
    const light = new THREE.AmbientLight(0xffffff, 0.5);
    this.add(light);
  }

  async addGround(texture, repeats)
  {
    const geometry = new THREE.PlaneGeometry(5000, 5000);
    const material = createStandardMaterial(texture, repeats);
    const plane = new THREE.Mesh(geometry, material);
    plane.rotation.x = -Math.PI / 2;
    material.receiveShadow = true;
    plane.receiveShadow = true;
    this.add(plane);
  }

  controlAvatar(avatar) {
    const speed = 0.1;
    const moveRight = (keyStates['ArrowRight'] || keyStates['KeyD']) ? 1 : 0;
    const moveLeft = (keyStates['ArrowLeft'] || keyStates['KeyA']) ? 1 : 0;
    const moveForward = (keyStates['ArrowUp'] || keyStates['KeyW']) ? 1 : 0;
    const moveBackward = (keyStates['ArrowDown'] || keyStates['KeyS']) ? 1 : 0;
    const moveX = moveRight - moveLeft;
    const moveZ = moveBackward - moveForward;
  
    if(moveX !== 0 || moveZ !== 0) {
      const angle = new THREE.Vector2(moveX, moveZ);
      angle.normalize().multiplyScalar(speed);

      avatar.position.z += angle.y;
      avatar.position.x += angle.x;
    } 
  }

  render(renderer, camera) {
    camera.update()
    renderer.render(this, camera)
  }
}
