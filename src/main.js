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
      ];
      const plants = positions.map((position, index) => {
        const { size, ...coordinates } = position;
        const variant = variants[index % variants.length];
        return {
          ...variant,
          ...coordinates,
          scale: variant.scale * size,
          rotation: (index * 47) % 360,
        };
      });
      const center = this.el.object3D.getWorldPosition(new THREE.Vector3());
      const scene = this.el.sceneEl;
      const reticle = scene.querySelector("#reticule");
      const growthDuration = 700;
      const staggerDelay = 180;

      reticle.emit("approche");

      const growNextPlant = (index) => {
        if (index === plants.length) {
          setTimeout(() => reticle.emit("eloigne"), growthDuration);
          return;
        }

        const plant = plants[index];
        const position = `${center.x + plant.x} ${center.y} ${center.z + plant.z}`;
        const flower = document.createElement("a-entity");
        flower.setAttribute(
          "position",
          `${center.x + plant.x} ${center.y - 0.55} ${center.z + plant.z}`
        );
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
        flower.setAttribute("animation__rise", {
          property: "position",
          from: `${center.x + plant.x} ${center.y - 0.55} ${center.z + plant.z}`,
          to: position,
          dur: growthDuration,
          easing: "easeOutCubic",
        });
        let modelLoaded = false;
        let growthFinished = false;
        let riseFinished = false;
        let tipLightAdded = false;
        const addTipLight = () => {
          if (
            !modelLoaded ||
            !growthFinished ||
            !riseFinished ||
            tipLightAdded
          ) {
            return;
          }
          tipLightAdded = true;

          const bounds = new THREE.Box3().setFromObject(flower.object3D);
          const tipGlow = document.createElement("a-light");
          tipGlow.setAttribute("type", "point");
          tipGlow.setAttribute(
            "position",
            `${center.x + plant.x} ${bounds.max.y} ${center.z + plant.z}`
          );
          tipGlow.setAttribute("color", "#43ff82");
          tipGlow.setAttribute("intensity", "0.55");
          tipGlow.setAttribute("distance", "2.5");
          tipGlow.setAttribute("decay", "2");
          scene.appendChild(tipGlow);
        };
        flower.addEventListener(
          "model-loaded",
          () => {
            modelLoaded = true;
            addTipLight();
          },
          { once: true }
        );
        flower.addEventListener(
          "animationcomplete__growth",
          () => {
            growthFinished = true;
            addTipLight();
          },
          { once: true }
        );
        flower.addEventListener(
          "animationcomplete__rise",
          () => {
            riseFinished = true;
            addTipLight();
          },
          { once: true }
        );
        scene.appendChild(flower);

        const glow = document.createElement("a-light");
        glow.setAttribute("type", "point");
        glow.setAttribute(
          "position",
          `${center.x + plant.x} ${center.y + 0.45} ${center.z + plant.z}`
        );
        glow.setAttribute("color", "#43ff82");
        glow.setAttribute("intensity", "0.8");
        glow.setAttribute("distance", "3");
        glow.setAttribute("decay", "2");
        scene.appendChild(glow);

        setTimeout(() => growNextPlant(index + 1), staggerDelay);
      };

      setTimeout(() => growNextPlant(0), 700);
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
