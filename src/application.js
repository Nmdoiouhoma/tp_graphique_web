import * as THREE from 'three'
import { WebGPURenderer } from 'three/webgpu'
import { Scene } from './scene.js'  
import { Camera } from './camera.js'
export class Application {
    
    constructor() {
        this.renderer = new WebGPURenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        document.body.appendChild(this.renderer.domElement);

        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    
        this.initParams();
        this.initCamera();
        this.initScene();
        
        this.renderer.setAnimationLoop(this.render.bind(this));
    }

    async initScene() {
        this.scene = new Scene();
        this.scene.addAvatar();
        this.scene.addAmbientLight();
        try {
            await this.scene.addGround(this.groundParams.texture, this.groundParams.repeats);
        } catch (error) {
            console.error("Error adding ground:", error);
            new THREE.PlaneGeometry(5000, 5000);
            new THREE.MeshBasicMaterial({ color: 0x555555 });
        }
        fallback.rotation.x = -Math.PI / 2;
        this.scene.add(fallback);

        this.scene.controlAvatar(this.scene.avatar);
    }

    initCamera() {
        this.camera = new Camera();
        this.camera.defaultPosition();
        this.camera.enableOrbitControls(this.renderer.domElement);
    }

    initParams() {
        this.groundTextures = [
            'aerial_grass_rock',
            'brown_mud_leaves_01',
            'forrest_ground_01',
            'gravelly_sand',
            'forest_floor'
        ];

        this.groundParams = {
            texture: this.groundTextures[0],
            repeats: 100
        };
    }

    render() {
        if(!this.scene || !this.camera || !this.renderer) return;
        this.scene.render(this.renderer, this.camera);
    }
}