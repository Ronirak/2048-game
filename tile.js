export class Tile { 
    constructor(gridElement) {
        this.TileElement = document.createElement("div");
        this.TileElement.classList.add("tile");
        this.setValue(Math.random() > 0.5 ? 2 : 4);
        gridElement.append(this.TileElement);
    }

    setXY(x, y) {
        this.x = x;
        this.y = y;
        this.TileElement.style.setProperty("--x", x);
        this.TileElement.style.setProperty("--y", y);
    }

    setValue(value) {
        this.value = value;
        this.TileElement.textContent = value;
        const bgLightness = 100 - Math.log2(value) * 9;
        this.TileElement.style.setProperty("--bg-lightness", `${bgLightness}%`);
        this.TileElement.style.setProperty("--text-lightness", `${bgLightness < 50 ? 90 : 10}%`);
    }

    removeFromDOM() {
        this.TileElement.remove();
    }

    waitForTransitionEnd() {
        return new Promise(resolve => {
            this.TileElement.addEventListener("transitionend", resolve, { once: true });
        });
    }
}