// src/main.js
import AFRAME from "aframe";
import "./style.css";

const THREE = AFRAME.THREE; // à utiliser dans vos composants

AFRAME.registerComponent("glow-model", {
  schema: {
    materials: { type: "string", default: "" },
    color: { type: "color", default: "#ffffff" },
    intensity: { type: "number", default: 1 },
    flicker: { type: "number", default: 0 },
  },

  init() {
    this.onModelLoaded = (event) => this.applyGlow(event.detail.model);
    this.el.addEventListener("model-loaded", this.onModelLoaded);

    const model = this.el.getObject3D("mesh");
    if (model) this.applyGlow(model);
  },

  remove() {
    this.el.removeEventListener("model-loaded", this.onModelLoaded);
  },

  applyGlow(model) {
    const materialNames = this.data.materials.split(",").map((name) => name.trim());
    this.glowMaterials = [];

    model.traverse((object) => {
      if (!object.isMesh) return;

      const materials = Array.isArray(object.material)
        ? object.material
        : [object.material];
      materials.forEach((material) => {
        if (!materialNames.includes(material.name) || !material.emissive) return;
        material.emissive.set(this.data.color);
        material.emissiveIntensity = this.data.intensity;
        material.needsUpdate = true;
        this.glowMaterials.push(material);
      });
    });
  },

  tick(time) {
    if (!this.data.flicker || !this.glowMaterials) return;

    const variation =
      1 +
      this.data.flicker *
        (0.45 * Math.sin(time * 0.018) +
          0.3 * Math.sin(time * 0.031) +
          0.25 * Math.sin(time * 0.047));
    this.glowMaterials.forEach((material) => {
      material.emissiveIntensity = this.data.intensity * variation;
    });
  },
});

AFRAME.registerComponent("lantern-flicker", {
  init() {
    this.basePosition = this.el.object3D.position.clone();
    this.baseIntensity = this.el.components.light.data.intensity;
  },

  tick(time) {
    const light = this.el.getObject3D("light");
    if (!light) return;

    const variation =
      0.86 +
      0.08 * Math.sin(time * 0.016) +
      0.04 * Math.sin(time * 0.037) +
      0.02 * Math.sin(time * 0.061);
    light.intensity = this.baseIntensity * variation;
    this.el.object3D.position.set(
      this.basePosition.x + 0.012 * Math.sin(time * 0.003),
      this.basePosition.y + 0.015 * Math.sin(time * 0.004),
      this.basePosition.z + 0.012 * Math.cos(time * 0.0025),
    );
  },
});

AFRAME.registerComponent("beam-flicker", {
  schema: {
    opacity: { type: "number", default: 0.9 },
  },

  tick(time) {
    const mesh = this.el.getObject3D("mesh");
    if (!mesh || !mesh.material) return;

    const variation =
      0.86 +
      0.08 * Math.sin(time * 0.016) +
      0.04 * Math.sin(time * 0.037) +
      0.02 * Math.sin(time * 0.061);
    mesh.material.opacity = this.data.opacity * variation;
  },
});