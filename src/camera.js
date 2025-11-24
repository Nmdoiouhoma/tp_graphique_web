import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

if (!window.keyStates) window.keyStates = {}
const keyStates = window.keyStates

const _avatarPos = new THREE.Vector3()
const _offset = new THREE.Vector3()

export class Camera extends THREE.PerspectiveCamera {
  constructor() {
    super(45, window.innerWidth / window.innerHeight, 1, 1000)
    this.controls = null

    // Follow
    this.followTarget = null
    this.distance = 4          // Distance encore plus proche
    this.height = 3.5          // hauteur ajoutée au dessus du pivot
    this.yaw = 0               // rotation horizontale
    this.pitch = -0.25         // rotation verticale (limiter)
    this.minPitch = -0.9
    this.maxPitch = 0.3
    this.rotateSpeed = 0.003
    this.keyboardYawSpeed = 2.5    // rad/s
    this.keyboardPitchSpeed = 1.8  // rad/s
    this.lerpAlpha = 0.15

    // Souris
    this._mouseDown = false
    this._onMouseMove = null
    this._onMouseDown = null
    this._onMouseUp = null
  }

  defaultPosition() {
    this.position.set(-10, 20, -5)
    this.lookAt(-20, 0, -20)
  }

  enableOrbitControls(domElement) {
    this.controls = new OrbitControls(this, domElement)
    this.controls.enableDamping = true
    this.controls.dampingFactor = 0.1
    this.controls.target.set(0, 1, 0)
    this.controls.update()
  }

  startFollow(target) {
    if (!target) return
    this.followTarget = target
    if (this.controls) this.controls.enabled = false
    target.getWorldPosition(_avatarPos)
    _offset.copy(this.position).sub(_avatarPos)
    const currentDistance = _offset.length()
    if (currentDistance > 0) this.distance = currentDistance
    this.yaw = Math.atan2(_offset.x, _offset.z)
    const pitchInput = (_offset.y - this.height) / this.distance
    this.pitch = Math.asin(THREE.MathUtils.clamp(pitchInput, -1, 1))
    this.pitch = THREE.MathUtils.clamp(this.pitch, this.minPitch, this.maxPitch)
    this._attachMouse()
  }

  stopFollow() {
    this.followTarget = null
    this._detachMouse()
    if (this.controls) {
      this.controls.enabled = true
      this.controls.update()
    }
  }

  toggleFollow(target) {
    this.followTarget ? this.stopFollow() : this.startFollow(target)
  }

  _attachMouse() {
    if (this._onMouseMove) return
    this._onMouseDown = (e) => { if (e.button === 0) this._mouseDown = true }
    this._onMouseUp = () => { this._mouseDown = false }
    this._onMouseMove = (e) => {
      if (!this._mouseDown) return
      this.yaw -= e.movementX * this.rotateSpeed
      this.pitch -= e.movementY * this.rotateSpeed
      this.pitch = THREE.MathUtils.clamp(this.pitch, this.minPitch, this.maxPitch)
    }
    window.addEventListener('mousedown', this._onMouseDown)
    window.addEventListener('mouseup', this._onMouseUp)
    window.addEventListener('mousemove', this._onMouseMove)
  }

  _detachMouse() {
    if (!this._onMouseMove) return
    window.removeEventListener('mousedown', this._onMouseDown)
    window.removeEventListener('mouseup', this._onMouseUp)
    window.removeEventListener('mousemove', this._onMouseMove)
    this._onMouseDown = this._onMouseUp = this._onMouseMove = null
    this._mouseDown = false
  }

  update(delta = 0) {
    if (this.followTarget) {
      this._handleKeyboardOrbit(delta)
      this.followTarget.getWorldPosition(_avatarPos)

      // Offset sphérique
      const cosPitch = Math.cos(this.pitch)
      const sx = Math.sin(this.yaw) * this.distance * cosPitch
      const sz = Math.cos(this.yaw) * this.distance * cosPitch
      const sy = Math.sin(this.pitch) * this.distance + this.height

      const desiredPos = new THREE.Vector3(
        _avatarPos.x + sx,
        _avatarPos.y + sy,
        _avatarPos.z + sz
      )

      // Lissage
      this.position.lerp(desiredPos, this.lerpAlpha)

      this.lookAt(_avatarPos)
    } else if (this.controls) {
      this.controls.update()
    }
  }

  _handleKeyboardOrbit(delta = 0) {
    if (!this.followTarget || !delta) return
    let dirty = false
    const yawStep = this.keyboardYawSpeed * delta
    const pitchStep = this.keyboardPitchSpeed * delta

    if (keyStates['ArrowLeft']) {
      this.yaw += yawStep
      dirty = true
    }
    if (keyStates['ArrowRight']) {
      this.yaw -= yawStep
      dirty = true
    }
    if (keyStates['ArrowUp']) {
      this.pitch += pitchStep
      dirty = true
    }
    if (keyStates['ArrowDown']) {
      this.pitch -= pitchStep
      dirty = true
    }

    if (dirty) {
      this.pitch = THREE.MathUtils.clamp(this.pitch, this.minPitch, this.maxPitch)
    }
  }
}