import { SceneManager } from './sceneManager.js';
import { UIControls } from './uiControls.js';
import { generateElectronCloudAsync, generatePreview, getCachedCloud, applyUniformColors } from './cloudGenerator.js';
import { getOrbital } from './quantum.js';

class App {
  constructor() {
    const canvas = document.getElementById('scene');
    this.sceneManager = new SceneManager(canvas);
    this.ui = new UIControls();
    this.currentOrbitalKey = null;
    this.cachedCloudData = null;
    this.isGenerating = false;
    this._generationId = 0;

    this._bindEvents();
    this._loadOrbital(this.ui.getOrbitalKey());
    this._animate();
  }

  _bindEvents() {
    this.ui.onOrbitalChange(() => {
      const key = this.ui.getOrbitalKey();
      if (key !== this.currentOrbitalKey) {
        this._loadOrbital(key);
      }
    });

    this.ui.onParticleCountChange(() => {
      this._loadOrbital(this.currentOrbitalKey);
    });

    this.ui.onPointSizeChange(() => {
      this.sceneManager.updatePointSize(this.ui.getPointSize());
    });

    this.ui.onAutoRotateChange(() => {
      this.sceneManager.setAutoRotate(this.ui.isAutoRotate());
    });

    this.ui.onShowSignChange(() => {
      if (this.cachedCloudData) {
        this.sceneManager.updateCloud(this.cachedCloudData, {
          pointSize: this.ui.getPointSize(),
          showSign: this.ui.isShowSign(),
        });
      }
    });
  }

  async _loadOrbital(key) {
    const genId = ++this._generationId;
    this.currentOrbitalKey = key;

    const orbital = getOrbital(key);
    this.ui.updateInfo(orbital);

    const numPoints = this.ui.getParticleCount();
    const pointSize = this.ui.getPointSize();
    const showSign = this.ui.isShowSign();

    const cached = getCachedCloud(key, numPoints);
    if (cached) {
      this.cachedCloudData = cached;
      this.sceneManager.updateCloud(cached, { pointSize, showSign });
      this.sceneManager.adjustCameraForOrbital(orbital.n);
      return;
    }

    this.isGenerating = true;
    this.ui.showLoading();

    try {
      const previewData = generatePreview(orbital, 3000);
      if (genId !== this._generationId) return;
      this.sceneManager.updateCloud(previewData, { pointSize, showSign });
      this.sceneManager.adjustCameraForOrbital(orbital.n);
      this.ui.hideLoading();

      const fullData = await generateElectronCloudAsync(orbital, key, numPoints, (progress) => {
        if (genId !== this._generationId) return;
      });

      if (genId !== this._generationId) return;

      this.cachedCloudData = fullData;
      this.sceneManager.updateCloud(fullData, { pointSize, showSign });
    } finally {
      if (genId === this._generationId) {
        this.ui.hideLoading();
        this.isGenerating = false;
      }
    }
  }

  _animate() {
    requestAnimationFrame(() => this._animate());
    this.sceneManager.render();
  }
}

new App();
