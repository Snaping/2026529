import { ORBITALS, getOrbital } from './quantum.js';

export class UIControls {
  constructor() {
    this.elements = {
      orbitalSelect: document.getElementById('orbital-select'),
      particleCount: document.getElementById('particle-count'),
      particleCountVal: document.getElementById('particle-count-val'),
      particleSize: document.getElementById('particle-size'),
      particleSizeVal: document.getElementById('particle-size-val'),
      autoRotate: document.getElementById('auto-rotate'),
      showSign: document.getElementById('show-sign'),
      infoN: document.getElementById('info-n'),
      infoL: document.getElementById('info-l'),
      infoM: document.getElementById('info-m'),
      infoName: document.getElementById('info-name'),
      loading: document.getElementById('loading'),
    };

    this._bindSliderDisplay(this.elements.particleCount, this.elements.particleCountVal);
    this._bindSliderDisplay(this.elements.particleSize, this.elements.particleSizeVal);
  }

  _bindSliderDisplay(slider, display) {
    slider.addEventListener('input', () => {
      display.textContent = slider.value;
    });
  }

  getOrbitalKey() {
    return this.elements.orbitalSelect.value;
  }

  getOrbital() {
    return getOrbital(this.getOrbitalKey());
  }

  getParticleCount() {
    return parseInt(this.elements.particleCount.value, 10);
  }

  getPointSize() {
    return parseFloat(this.elements.particleSize.value);
  }

  isAutoRotate() {
    return this.elements.autoRotate.checked;
  }

  isShowSign() {
    return this.elements.showSign.checked;
  }

  updateInfo(orbital) {
    this.elements.infoN.textContent = orbital.n;
    this.elements.infoL.textContent = orbital.l;
    this.elements.infoM.textContent = orbital.m;
    this.elements.infoName.textContent = orbital.label;
  }

  showLoading() {
    this.elements.loading.classList.remove('hidden');
  }

  hideLoading() {
    this.elements.loading.classList.add('hidden');
  }

  onOrbitalChange(callback) {
    this.elements.orbitalSelect.addEventListener('change', () => callback());
  }

  onParticleCountChange(callback) {
    this.elements.particleCount.addEventListener('change', () => callback());
  }

  onPointSizeChange(callback) {
    this.elements.particleSize.addEventListener('input', () => callback());
  }

  onAutoRotateChange(callback) {
    this.elements.autoRotate.addEventListener('change', () => callback());
  }

  onShowSignChange(callback) {
    this.elements.showSign.addEventListener('change', () => callback());
  }
}
