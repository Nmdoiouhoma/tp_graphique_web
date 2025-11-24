import * as THREE from 'three'

if (!window.keyStates) window.keyStates = {}
const keyStates = window.keyStates

const _moveVec = new THREE.Vector3()
const _desiredVel = new THREE.Vector3()
const _zeroVec = new THREE.Vector3()
const _upVec = new THREE.Vector3(0, 1, 0)

export class Avatar extends THREE.Group {
  constructor() {
    super()
    this.addAvatar()
    this.maxSpeed = 10 // Vitesse de marche
    this.runSpeed = 20  // Vitesse de course (2x la vitesse normale)
    this.accel = 14
    this.decel = 10
    this.strafeFactor = 0.85
    this.walkAmpArm = 0.55
    this.walkAmpLeg = 0.75
    this.walkSpeedFactor = 9
    this.runSpeedFactor = 15  // Facteur d'animation plus rapide en course
    this.walkPhase = 0
    this.isMoving = false
    this.isRunning = false
    this.velocity = new THREE.Vector3()
    this.speedRatio = 0

    // saut
    this.groundY = 0
    this.gravity = 20
    this.jumpSpeed = 15
    this.isGrounded = true
    this._jumpHeld = false
    this.weapon = null;
    this.isAttacking = false
    this.attackElapsed = 0
    this.attackDuration = 0.4
    this.attackCooldown = 0.35
    this.attackCooldownTimer = 0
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

  setInventoryWeapon(inventory) {
    this.inventory = inventory;
    this.updateWeaponEquipped();
  }

  displayCurrentWeapon() {
    return this.inventory.selectedWeapon || null
  }


  setWeaponRestPose(mesh = this.weapon) {
    if (!mesh) return
    mesh.position.set(0.1, -0.45, 0.35)
    mesh.rotation.set(-0.25, Math.PI / 2, 0.15)
  }

  updateWeaponEquipped() {
    if (this.weapon) {
      this.weapon.parent?.remove(this.weapon)
      this.weapon = null
    }
    const mesh = this.inventory?.getEquippedWeaponMesh()
    if (!mesh) return
    const parent = this.armR?.elbow || this
    this.setWeaponRestPose(mesh)
    parent.add(mesh)
    this.weapon = mesh

    console.log('Weapon equipped on avatar:', mesh.userData.weaponId)
  }

  controlAvatar(delta, camera) {
    const moveRight = (keyStates['KeyD'] || keyStates['KeyE']) ? 1 : 0
    const moveLeft = (keyStates['KeyQ'] || keyStates['KeyA']) ? 1 : 0
    const moveForward = (keyStates['KeyZ'] || keyStates['KeyW']) ? 1 : 0
    const moveBackward = (keyStates['KeyS'] || keyStates['KeyX']) ? 1 : 0

    // Détecter si on court (Shift maintenu)
    this.isRunning = (keyStates['ShiftLeft'] || keyStates['ShiftRight']) && this.isGrounded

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

    const currentMaxSpeed = this.isRunning ? this.runSpeed : this.maxSpeed
    const wantsVelocity = this.isMoving ? _moveVec.clone().multiplyScalar(currentMaxSpeed) : _zeroVec
    const accelRate = (wantsVelocity.lengthSq() > (this.velocity.x * this.velocity.x + this.velocity.z * this.velocity.z)) ? this.accel : this.decel
    const lerpFactor = 1 - Math.exp(-accelRate * delta)
    _desiredVel.copy(wantsVelocity)

    this.velocity.x += (_desiredVel.x - this.velocity.x) * lerpFactor
    this.velocity.z += (_desiredVel.z - this.velocity.z) * lerpFactor

    // Intégration horizontale
    this.position.x += this.velocity.x * delta
    this.position.z += this.velocity.z * delta

    // Vitesse horizontale pour l'animation
    const horizontalSpeed = Math.hypot(this.velocity.x, this.velocity.z)
    const speedRatio = horizontalSpeed / currentMaxSpeed
    this.speedRatio = THREE.MathUtils.clamp(speedRatio, 0, 1)

    // Animation plus rapide quand on court
    const animationSpeedFactor = this.isRunning ? this.runSpeedFactor : this.walkSpeedFactor
    this.walkPhase += delta * animationSpeedFactor * this.speedRatio
    this.applyWalkCycle()
    this.updateAttackState(delta)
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

  jump() {
    if (this.isGrounded) {
      this.velocity.y = this.jumpSpeed
      this.isGrounded = false
    }
  }

  handleJumpAndGravity(delta) {
    // Saut
    const spaceDown = keyStates['Space']
    if (spaceDown && !this._jumpHeld && this.isGrounded) {
      this.jump()
    }
    this._jumpHeld = spaceDown

    // Appliquer la gravité
    if (!this.isGrounded) {
      this.velocity.y -= this.gravity * delta
    }

    // Intégration verticale
    this.position.y += this.velocity.y * delta

    // Vérifier le sol
    if (this.position.y <= this.groundY) {
      this.position.y = this.groundY
      if (this.velocity.y <= 0) {
        this.velocity.y = 0
        this.isGrounded = true
      }
    } else {
      this.isGrounded = false
    }
  }

  performAttack() {
    if (!this.inventory?.selectedWeapon) return false
    if (this.isAttacking || this.attackCooldownTimer > 0) return false
    this.isAttacking = true
    this.attackElapsed = 0
    window.dispatchEvent(new CustomEvent('weaponAttack', { detail: { weapon: this.inventory.selectedWeapon } }))
    return true
  }

  updateAttackState(delta) {
    if (this.attackCooldownTimer > 0) {
      this.attackCooldownTimer = Math.max(0, this.attackCooldownTimer - delta)
    }

    if (!this.isAttacking) return
    this.attackElapsed += delta
    const progress = THREE.MathUtils.clamp(this.attackElapsed / this.attackDuration, 0, 1)
    const windup = THREE.MathUtils.clamp(progress / 0.35, 0, 1)
    const release = progress > 0.35 ? THREE.MathUtils.clamp((progress - 0.35) / 0.65, 0, 1) : 0
    const swing = Math.sin(release * Math.PI)

    if (this.armR) {
      const shoulder = this.armR.shoulder
      const elbow = this.armR.elbow
      shoulder.rotation.x = THREE.MathUtils.lerp(0.15, -1.2, windup) + swing * 1.6
      shoulder.rotation.y = -windup * 0.4 + swing * 0.6
      shoulder.rotation.z = 0.1 + windup * 0.25
      elbow.rotation.x = 0.3 + windup * 0.4 + swing * 0.9
    }

    if (this.armL) {
      const shoulder = this.armL.shoulder
      shoulder.rotation.x = THREE.MathUtils.lerp(0, 0.8, windup) - swing * 0.3
      shoulder.rotation.y = windup * 0.2
    }

    if (this.chest) {
      this.chest.rotation.y = -windup * 0.25 + swing * 0.35
      this.chest.rotation.x = -0.1 * windup
    }

    if (this.head) {
      this.head.rotation.y = -windup * 0.1 + swing * 0.15
    }

    if (this.weapon) {
      this.weapon.rotation.x = -0.2 - swing * 0.6
      this.weapon.rotation.y = 0.3 + swing * 0.7
      this.weapon.position.set(0.15, -0.4, 0.5)
    }

    if (progress >= 1) {
      this.isAttacking = false
      this.attackElapsed = 0
      this.attackCooldownTimer = this.attackCooldown
      this.setWeaponRestPose()
    }
  }
  update(delta, camera) {
    this.controlAvatar(delta, camera)
    this.handleJumpAndGravity(delta)
  }
}