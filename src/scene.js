import * as THREE from 'three'
import { createStandardMaterial } from './tools.js'
import {loadGltf } from './tools.js'
import { textureloader } from './tools.js'

export class Scene extends THREE.Scene {
  constructor() {
    super();
    this.THREE = new THREE.Scene();
    this.loadedObjects = {};
  }

  addCube() {
    const geometry = new THREE.BoxGeometry(1, 2, 1);
    const material = new THREE.MeshBasicMaterial({ color: 0xff0000 });
    const cube = new THREE.Mesh(geometry, material);
    cube.castShadow = true;
    this.add(cube);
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

  addDirectionalLight() 
  {
    const directionalLight = new THREE.DirectionalLight(0xffffff, 4);
    directionalLight.position.set(5, 10, 5);
    directionalLight.target.position.set(0, 0, 0);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.left = -100;
    directionalLight.shadow.camera.right = 100;
    directionalLight.shadow.camera.top = 100;
    directionalLight.shadow.camera.bottom = -100;
    directionalLight.shadow.camera.near = 1;
    directionalLight.shadow.camera.far = 200;

    this.add(directionalLight.target);
    this.add(directionalLight);
    const helper = new THREE.DirectionalLightHelper(directionalLight, 1);
    this.add(helper);
  }
 
  async loadScene(url) {
    let data;
    try {
      const response = await fetch(url);
      data = await response.json();
    } catch (e) {
      console.error('Erreur chargement scène:', e);
      return {};
    }
    if (!data?.nodes) return {};

    for (const obj of data.nodes) {
      if (!this.loadedObjects[obj.name]) {
        try {
          this.loadedObjects[obj.name] = await loadGltf(obj.name);
        } catch (e) {
          console.error('Échec modèle', obj.name, e);
          continue;
        }
      }

      const mesh = this.loadedObjects[obj.name].clone(true);

      // Position
      if (Array.isArray(obj.position)) {
        mesh.position.fromArray(obj.position);
      } else if (typeof obj.position === 'string') {
        mesh.position.fromArray(obj.position.split(',').map(Number));
      }

      if (Array.isArray(obj.rotation) && obj.rotation.length === 3) {
        const [rx, ry, rz] = obj.rotation;
        mesh.rotation.set(rx, ry, rz); // convertir si nécessaire
      } else if (typeof obj.rotation === 'string') {
        const r = obj.rotation.split(',').map(Number);
        if (r.length === 3) mesh.rotation.set(r[0], r[1], r[2]);
        else if (r.length === 4) mesh.quaternion.fromArray(r);
      }

      // Scale
      if (Array.isArray(obj.scale)) {
        mesh.scale.fromArray(obj.scale);
      } else if (typeof obj.scale === 'string') {
        mesh.scale.fromArray(obj.scale.split(',').map(Number));
      }

      mesh.traverse(o => {
        if (o.isMesh) {
          o.castShadow = true;
          o.receiveShadow = true;
          o.userData.isSelectable = true;
        }
      });

      this.add(mesh);
    }

    const params = {};
    if (data.params?.skybox) params.skybox = data.params.skybox;
    if (data.params?.ground) params.ground = data.params.ground;
    return params;
  }

  addSkybox(file) {
  textureloader.load(
        `skybox/${file}`,
        (texture) => {
            texture.mapping = THREE.EquirectangularReflectionMapping
            texture.colorSpace = THREE.SRGBColorSpace
            texture.environment = true
            this.background = texture;      
        })
  }


  changeGround(texture, repeats) {
    this.ground.material  = createStandardMaterial(texture, repeats)
}


addSunUI(sun) {
  const folder = this.gui.addFolder('Sun')
  folder.addColor(new ColorGUIHelper(sun, 'color'), 'value').name('color')
  folder.add(sun, 'intensity', 0, 10)
  folder.add(sun.position, 'x', -100, 100)
  folder.add(sun.position, 'z', -100, 100)
}s

}
