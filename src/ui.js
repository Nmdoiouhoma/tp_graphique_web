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

  addSunUI(sun) {
    const folder = this.gui.addFolder('Sun')
    folder.addColor(new ColorGUIHelper(sun, 'color'), 'value').name('color')
    folder.add(sun, 'intensity', 0, 10)
    folder.add(sun.position, 'x', -100, 100)
    folder.add(sun.position, 'z', -100, 100)
  }
}
