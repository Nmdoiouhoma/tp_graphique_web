import GUI from 'lil-gui';
import { ColorGUIHelper } from './tools'
export class UI {
   constructor() {  
    this.gui = new GUI();
   }

    addSkyboxUI(files, params, onChange) {
    const folder = this.gui.addFolder('Sky')
    folder.add(params, 'file', files).name('skybox').onChange(onChange)
  }

  addGroundUI(files, params, onChange)
  {
    const folder = this.gui.addFolder('Ground')
    folder.add(params, 'texture', files).name('texture').onChange(onChange)

  }

  addSunUI(directionalLight) {
    const folder = this.gui.addFolder('Sun')
    folder.addColor(new ColorGUIHelper(directionalLight, 'color'), 'value').name('color')
    folder.add(directionalLight, 'intensity', 0, 10)
    folder.add(directionalLight.position, 'x', -100, 100)
    folder.add(directionalLight.position, 'z', -100, 100)
  }
}
