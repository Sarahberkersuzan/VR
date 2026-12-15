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
        { asset: "plant2-glb", scale: 1.35 },
        { asset: "plant3-glb", scale: 0.21 },
        { asset: "plant4-glb", scale: 0.022 },
        { asset: "plant5-glb", scale: 0.64 },
        { asset: "plant6-glb", scale: 3.5 },
      ];
      const columns = [-7.1, -4.25, -1.4, 1.45, 4.3, 7.15];
      const rows = [-7.2, -3.6, 0, 3.6, 7.2];
      const plants = rows.flatMap((z, row) =>
        columns.map((x, column) => {
          const index = row * columns.length + column;
          const variant = variants[index % variants.length];
          return {
            ...variant,
            x: x + (row % 2 === 0 ? -0.3 : 0.3),
            z: z + (column % 2 === 0 ? -0.2 : 0.2),
            rotation: (row * 63 + column * 47) % 360,
            index,
          };
        })
      );
      const center = this.el.object3D.getWorldPosition(new THREE.Vector3());
      const scene = this.el.sceneEl;
      const reticle = scene.querySelector("#reticule");
      const growthDuration = 850;
      const staggerDelay = 110;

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
        scene.appendChild(flower);

        if (plant.index % 3 === 0) {
          const glow = document.createElement("a-light");
          glow.setAttribute("type", "point");
          glow.setAttribute(
            "position",
            `${center.x + plant.x} ${center.y + 1.5} ${center.z + plant.z}`
          );
          glow.setAttribute("color", "#43ff82");
          glow.setAttribute("intensity", "0.55");
          glow.setAttribute("distance", "5");
          glow.setAttribute("decay", "2");
          scene.appendChild(glow);
        }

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
