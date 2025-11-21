import * as THREE from 'three'

if (!window.keyStates) window.keyStates = {}
const keyStates = window.keyStates

// Vecteurs temporaires pour éviter des allocations
const _moveVec = new THREE.Vector3()
const _desiredVel = new THREE.Vector3()
const _zeroVec = new THREE.Vector3()
const _upVec = new THREE.Vector3(0, 1, 0)

export class Avatar extends THREE.Group {
  constructor() {
    super()
    this.addAvatar()
    this.maxSpeed = 6
    this.accel = 14
    this.decel = 10
    this.strafeFactor = 0.85
    this.walkAmpArm = 0.55
    this.walkAmpLeg = 0.75
    this.walkSpeedFactor = 9
    this.walkPhase = 0
    this.isMoving = false
    this.velocity = new THREE.Vector3()
    this.speedRatio = 0


    // saut
    this.groundY = 0 
    this.gravity = 20
    this.jumpSpeed = 8
    this.isGrounded = true
    this._jumpHeld = false 
  }

  addAvatar() {
    const primary = new THREE.MeshStandardMaterial({ color: 0xf24b4b, roughness: 0.6, metalness: 0.1 })
    const secondary = new THREE.MeshStandardMaterial({ color: 0x2f2f2f, roughness: 0.7 })
    const detail = new THREE.MeshStandardMaterial({ color: 0xffdfc9, roughness: 0.8 })

    const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.4, 0.6), secondary)
    pelvis.position.set(0, 1.0, 0)
    this.add(pelvis)

    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.5, 0.7), primary)
    torso.position.set(0, 1.8, 0)
    this.add(torso)

    const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.1, 0.15), secondary)
    chestPlate.position.set(0, 1.9, 0.38)
    this.add(chestPlate)

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.25, 12), detail)
    neck.position.set(0, 2.6, 0)
    this.add(neck)

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 18), detail)
    head.position.set(0, 3.1, 0)
    this.add(head)

    const visor = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 0.25, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0x222831, roughness: 0.3, transparent: true, opacity: 0.8 }))
    visor.rotation.y = Math.PI / 2
    visor.position.set(0, 3.1, 0.48)
    this.add(visor)

    const armGeom = new THREE.CylinderGeometry(0.17, 0.2, 1.2, 16)
    const foreArmGeom = new THREE.CylinderGeometry(0.15, 0.18, 1.0, 14)

    const createArm = (side = 1) => {
      const shoulder = new THREE.Group()
      shoulder.position.set(0.8 * side, 2.3, 0)
      const upper = new THREE.Mesh(armGeom, primary)
      upper.position.y = -0.6
      shoulder.add(upper)
      const elbow = new THREE.Group()
      elbow.position.set(0, -1.1, 0)
      const forearm = new THREE.Mesh(foreArmGeom, secondary)
      forearm.position.y = -0.5
      elbow.add(forearm)
      shoulder.add(elbow)
      this.add(shoulder)
      return { shoulder, elbow }
    }

    const legGeom = new THREE.CylinderGeometry(0.2, 0.25, 1.4, 16)
    const shinGeom = new THREE.CylinderGeometry(0.18, 0.21, 1.2, 14)

    const createLeg = (side = 1) => {
      const hip = new THREE.Group()
      hip.position.set(0.4 * side, 1.1, 0)
      const thigh = new THREE.Mesh(legGeom, primary)
      thigh.position.y = -0.7
      hip.add(thigh)
      const knee = new THREE.Group()
      knee.position.set(0, -1.4, 0)
      const shin = new THREE.Mesh(shinGeom, secondary)
      shin.position.y = -0.6
      knee.add(shin)
      hip.add(knee)
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.2, 0.7), secondary)
      foot.position.set(0, -2.0, 0.2)
      hip.add(foot)
      this.add(hip)
      return { hip, knee }
    }

    const armL = createArm(-1)
    const armR = createArm(1)
    const legL = createLeg(-1)
    const legR = createLeg(1)

    this.armL = armL
    this.armR = armR
    this.legL = legL
    this.legR = legR
    this.chest = torso
    this.head = head
    this.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true } })
  }

  controlAvatar(delta, camera) {
    const moveRight = (keyStates['KeyD'] || keyStates['KeyE']) ? 1 : 0
    const moveLeft = (keyStates['KeyQ'] || keyStates['KeyA']) ? 1 : 0
    const moveForward = (keyStates['KeyZ'] || keyStates['KeyW']) ? 1 : 0
    const moveBackward = (keyStates['KeyS'] || keyStates['KeyX']) ? 1 : 0

    const strafeAxis = moveRight - moveLeft
    const forwardAxis = moveForward - moveBackward
    this.isMoving = (strafeAxis !== 0 || forwardAxis !== 0)

    let yawBasis = this.rotation.y
    if (camera && camera.followTarget === this) {
      yawBasis = camera.yaw + Math.PI 
    }

    // Vecteur avant (horizontal)
    const forward = new THREE.Vector3(Math.sin(yawBasis), 0, Math.cos(yawBasis)).normalize()
    // Droite
    const right = new THREE.Vector3().crossVectors(forward, _upVec).normalize()

    _moveVec.copy(forward).multiplyScalar(forwardAxis)
      .add(right.multiplyScalar(strafeAxis))

    if (_moveVec.lengthSq() > 0) {
      _moveVec.normalize()
      if (strafeAxis !== 0 && forwardAxis === 0) {
        _moveVec.multiplyScalar(this.strafeFactor)
      }
      // Tourner vers direction déplacement (sauf si on recule seul)
      if (!(forwardAxis < 0 && strafeAxis === 0)) {
        this.rotation.y = Math.atan2(_moveVec.x, _moveVec.z)
      }
    } else {
      _moveVec.set(0, 0, 0)
    }

    if (!this.isMoving) {
      this.returnToIdle(delta)
    }

    // Accélération/décélération horizontale (X,Z) uniquement
    const wantsVelocity = this.isMoving ? _moveVec.clone().multiplyScalar(this.maxSpeed) : _zeroVec
    const accelRate = (wantsVelocity.lengthSq() > (this.velocity.x*this.velocity.x + this.velocity.z*this.velocity.z)) ? this.accel : this.decel
    const lerpFactor = 1 - Math.exp(-accelRate * delta)
    _desiredVel.copy(wantsVelocity)
    // Lerp sur X,Z, conserver Y tel quel (vertical géré par la physique)
    this.velocity.x += ( _desiredVel.x - this.velocity.x ) * lerpFactor
    this.velocity.z += ( _desiredVel.z - this.velocity.z ) * lerpFactor

    // Intégration horizontale
    this.position.x += this.velocity.x * delta
    this.position.z += this.velocity.z * delta

    // Vitesse horizontale pour l’animation
    const horizontalSpeed = Math.hypot(this.velocity.x, this.velocity.z)
    const speedRatio = horizontalSpeed / this.maxSpeed
    this.speedRatio = THREE.MathUtils.clamp(speedRatio, 0, 1)

    this.walkPhase += delta * this.walkSpeedFactor * this.speedRatio
    this.applyWalkCycle()
  }

  applyWalkCycle() {

    const phase = this.walkPhase
    const legSwing = Math.sin(phase) * this.walkAmpLeg
    const armSwing = Math.sin(phase + Math.PI) * this.walkAmpArm

    if (this.legL && this.legR) {
      this.legL.hip.rotation.x = legSwing
      this.legR.hip.rotation.x = -legSwing
      this.legL.knee.rotation.x = Math.max(0, -legSwing * 1.3)
      this.legR.knee.rotation.x = Math.max(0, legSwing * 1.3)
    }

    if (this.armL && this.armR) {
      this.armL.shoulder.rotation.x = armSwing
      this.armR.shoulder.rotation.x = -armSwing
      this.armL.shoulder.rotation.z = Math.sin(phase) * 0.1
      this.armR.shoulder.rotation.z = Math.sin(phase + Math.PI) * 0.1
      this.armL.elbow.rotation.x = Math.max(0, -armSwing * 0.5)
      this.armR.elbow.rotation.x = Math.max(0, armSwing * 0.5)
    }

    const leanForward = -0.2 * this.speedRatio
    const torsoTwist = Math.sin(phase * 0.5) * 0.05 * this.speedRatio

    if (this.chest) {
      this.chest.rotation.z = torsoTwist
      this.chest.rotation.x = leanForward + Math.cos(phase * 0.5) * 0.02
    }

    if (this.head) {
      this.head.rotation.y = Math.sin(phase * 0.3) * 0.08 * this.speedRatio
      this.head.rotation.x = -leanForward * 0.5 + Math.cos(phase * 0.4) * 0.03
    }
  }

  returnToIdle(delta) {
    const damp = 10 * delta
    if (this.legL && this.legR) {
      this.legL.hip.rotation.x *= Math.max(0, 1 - damp)
      this.legR.hip.rotation.x *= Math.max(0, 1 - damp)
      this.legL.knee.rotation.x *= Math.max(0, 1 - damp)
      this.legR.knee.rotation.x *= Math.max(0, 1 - damp)
    }
    if (this.armL && this.armR) {
      this.armL.shoulder.rotation.x *= Math.max(0, 1 - damp)
      this.armR.shoulder.rotation.x *= Math.max(0, 1 - damp)
      this.armL.elbow.rotation.x *= Math.max(0, 1 - damp)
      this.armR.elbow.rotation.x *= Math.max(0, 1 - damp)
    }
    if (this.chest) {
      this.chest.rotation.x *= Math.max(0, 1 - damp)
      this.chest.rotation.z *= Math.max(0, 1 - damp)
    }
    if (this.head) {
      this.head.rotation.x *= Math.max(0, 1 - damp)
      this.head.rotation.y *= Math.max(0, 1 - damp)
    }
    this.velocity.lerp(_zeroVec, 1 - Math.exp(-this.decel * delta))
  }

  handleJumpAndGravity(delta) {
    // Saut
    const spaceDown = keyStates['Space']
    if(spaceDown && !this._jumpHeld) {
      this.jump()
    }
    this._jumpHeld = spaceDown

    this.position.y += this.velocity.y * delta

    if(this.position.y <= this.groundY) {
      this.position.y = this.groundY
      this.velocity.y = 0
      this.isGrounded = true
    } else {
      this.velocity.y -= this.gravity * delta
      this.isGrounded = false
    }
  }
  
   update(delta, camera) {
    this.controlAvatar(delta, camera)
    this.handleJumpAndGravity(delta)
  }
}