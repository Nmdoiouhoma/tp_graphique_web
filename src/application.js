import * as THREE from 'three'
import { WebGPURenderer } from 'three/webgpu'
import { Scene } from './scene.js'
import { Camera } from './camera.js'
import { UI } from './ui.js'

export class Application {
  constructor() {
    this.selectedObject = null;
    this.selectedMesh = null;
    this.selectedMeshMaterial = null;

    this.init();
  }

  async init() {
    this.renderer = new WebGPURenderer({ antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    await this.renderer.init();

    this.scene = new Scene();
    this.camera = new Camera();
    this.ui = new UI();
    this.camera.defaultPosition();
    //this.scene.addCube();
    this.scene.addAmbientLight();
    this.renderer.shadowMap.enabled = true;

    document.body.appendChild(this.renderer.domElement);

    this.camera.enableOrbitControls(this.renderer.domElement);

    this.initParams();
    const sceneParams = await this.scene.loadScene('/scenes/scene_1.json');

    if(sceneParams?.ground){
      this.groundParams.texture = sceneParams.ground.texture;
      this.groundParams.repeats = sceneParams.ground.repeats;
    }
    this.scene.addGround(this.groundParams.texture, this.groundParams.repeats);
    this.scene.addDirectionalLight();

    this.scene.addSkybox(this.skyboxParams.file);

    this.ui.addSkyboxUI(this.skyboxFiles, this.skyboxParams,
    this.scene.addSkybox.bind(this.scene))
    this.ui.addSunUI(this.scene.directionalLight);

    this.ui.addGroundUI(this.groundTextures, this.groundParams,
    this.scene.changeGround.bind(this.scene))


    

    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    this.renderer.setAnimationLoop(this.render.bind(this));

  }

  initParams() {
    // Noms de base (partie variable avant _diff/_nor/_arm etc.)
    this.groundTextures = [
      'aerial_grass_rock',
      'brown_mud_leaves_01',
      'forrest_ground_01',
      'gravelly_sand',
      'forest_floor'
    ];
    this.groundParams = {
      texture: this.groundTextures[0],
      repeats: 100,
    };

    this.skyboxFiles = [ 
      'DaySkyHDRI019A_2K-TONEMAPPED.jpg',
      'DaySkyHDRI050A_2K-TONEMAPPED.jpg',
      'NightSkyHDRI009_2K-TONEMAPPED.jpg',
    ]
    this.skyboxParams = {
      file: this.skyboxFiles[0],
    };
  }
  render() {
    this.camera.update();
    this.renderer.render(this.scene, this.camera);
  }
}