import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export class Camera extends THREE.PerspectiveCamera {
  constructor() {
    super(45, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.controls = null;
  }

  defaultPosition() {
    this.position.set(11, 15, 11);
    //this.lookAt(0, 0, 0);
  }

  enableOrbitControls(domElement, options = {}) {
    this.controls = new OrbitControls(this, domElement);
    this.controls.enableDamping = options.enableDamping ?? true;
    this.controls.dampingFactor = options.dampingFactor ?? 0.1;
    this.controls.target.set(1, 1, 1);
    this.controls.update();
  }

  update() {
    if (this.controls) this.controls.update();
  }
}