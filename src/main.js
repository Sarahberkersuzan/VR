// src/main.js
import AFRAME from "aframe";
import "aframe-extras/loaders/animation-mixer.js";
import "./style.css";

const THREE = AFRAME.THREE; // à utiliser dans vos composants

AFRAME.registerComponent("plant-garden", {
  init() {
    this.hasGrown = false;
    this.onPlantApproached = () => {
      if (this.hasGrown) return;
      this.hasGrown = true;

      const variants = [
        { asset: "plant2-glb", scale: 0.85 },
        { asset: "plant3-glb", scale: 0.13 },
        { asset: "plant4-glb", scale: 0.014 },
        { asset: "plant5-glb", scale: 0.4 },
        { asset: "plant6-glb", scale: 2.2 },
      ];
      const positions = [
        { x: -4, z: 0, size: 1.3 },
        { x: -2, z: 3.46, size: 1.2 },
        { x: 2, z: 3.46, size: 1.3 },
        { x: 4, z: 0, size: 1.2 },
        { x: 2, z: -3.46, size: 1.2 },
        { x: -2, z: -3.46, size: 1.3 },
        { x: -7, z: -7, size: 1.1 },
        { x: 7, z: 7, size: 1.1 },
        { x: -8, z: 2, size: 1 },
        { x: -8, z: 8, size: 0.9 },
        { x: -5, z: 4, size: 1.1 },
        { x: -5, z: -8, size: 0.9 },
        { x: -4, z: -7, size: 1 },
        { x: -4, z: 7, size: 1.1 },
        { x: -3, z: -5, size: 1 },
        { x: -3, z: 5, size: 0.9 },
        { x: -1, z: -8, size: 1.1 },
        { x: -1, z: 7, size: 1 },
        { x: 1, z: -7, size: 0.9 },
        { x: 3, z: -8, size: 1 },
        { x: 4, z: -6, size: 1.1 },
        { x: 5, z: 5, size: 1 },
        { x: 7, z: -4, size: 1.1 },
        { x: 8, z: 0, size: 1 },
        { x: -6, z: -1, size: 0.9 },
        { x: -6, z: 8, size: 1 },
        { x: -2, z: 0, size: 1.1 },
        { x: 0, z: -5, size: 0.9 },
        { x: 2, z: 6, size: 0.9 },
        { x: 4, z: 2, size: 1 },
        { x: 6, z: 1, size: 1.1 },
        { x: 8, z: -7, size: 0.9 },
        { x: -2.6, z: 0, size: 0.9 },
        { x: -2, z: 1.8, size: 1 },
        { x: -0.7, z: 2.7, size: 0.9 },
        { x: 0.9, z: 2.5, size: 1 },
        { x: 2.4, z: 1.4, size: 0.9 },
        { x: 2.8, z: -0.2, size: 1 },
        { x: 2, z: -2, size: 0.9 },
        { x: 0.5, z: -2.8, size: 1 },
        { x: -1.3, z: -2.4, size: 0.9 },
        { x: -2.7, z: -1.2, size: 1 },
        { x: -1.2, z: 0.4, size: 0.9 },
        { x: 1.2, z: -0.7, size: 1 },
      ];
      const plants = positions
        .map((position, index) => {
          const { size, ...coordinates } = position;
          const variant = variants[index % variants.length];
          return {
            ...variant,
            ...coordinates,
            scale: variant.scale * size,
            rotation: (index * 47) % 360,
          };
        })
        .sort((a, b) => a.z - b.z);
      const center = this.el.object3D.getWorldPosition(new THREE.Vector3());
      const scene = this.el.sceneEl;
      const reticle = scene.querySelector("#reticule");
      const growthDuration = 700;
      const staggerDelay = 100;
      const maxConcurrentGrowths = 6;
      let nextPlantIndex = 0;
      let activeGrowths = 0;
      let launchTimer = null;

      reticle.emit("approche");

      const scheduleNextGrowth = (delay = staggerDelay) => {
        if (
          launchTimer !== null ||
          activeGrowths >= maxConcurrentGrowths ||
          nextPlantIndex >= plants.length
        ) {
          return;
        }

        launchTimer = setTimeout(() => {
          launchTimer = null;
          const plant = plants[nextPlantIndex++];
          const position = `${center.x + plant.x} ${center.y} ${center.z + plant.z}`;
          const flower = document.createElement("a-entity");
          activeGrowths += 1;
          flower.setAttribute("position", position);
          flower.setAttribute("rotation", `0 ${plant.rotation} 0`);
          flower.setAttribute("scale", "0.001 0.001 0.001");
          flower.setAttribute("gltf-model", `#${plant.asset}`);
          flower.setAttribute("animation__growth", {
            property: "scale",
            from: "0.001 0.001 0.001",
            to: `${plant.scale} ${plant.scale} ${plant.scale}`,
            dur: growthDuration,
            easing: "easeOutCubic",
          });
          flower.addEventListener(
            "animationcomplete__growth",
            () => {
              activeGrowths -= 1;
              if (nextPlantIndex === plants.length && activeGrowths === 0) {
                reticle.emit("eloigne");
                return;
              }
              scheduleNextGrowth();
            },
            { once: true }
          );
          scene.appendChild(flower);
          scheduleNextGrowth();
        }, delay);
      };

      scheduleNextGrowth(700);
    };

    this.el.addEventListener("raycaster-intersected", this.onPlantApproached);
  },

  remove() {
    this.el.removeEventListener(
      "raycaster-intersected",
      this.onPlantApproached
    );
  },
});

window.addEventListener("DOMContentLoaded", () => {
  const ecran = document.getElementById("ecran-entree");
  const bouton = document.getElementById("btn-entrer");

  bouton.addEventListener("click", () => {
    // 1. Masquer l'écran d'accueil
    ecran.style.opacity = "0";
    setTimeout(() => ecran.remove(), 1000);

    // 2. Réveiller le contexte audio et lancer les sons en autoplay
    const scene = document.querySelector("a-scene");
    if (
      scene.audioListener &&
      scene.audioListener.context.state === "suspended"
    ) {
      scene.audioListener.context.resume();
    }

    document.querySelectorAll("[sound]").forEach((el) => {
      const comp = el.components.sound;
      if (comp && comp.data.autoplay && !comp.isPlaying) {
        comp.playSound();
      }
    });
  });
});
