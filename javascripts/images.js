// Draws the scrambled wiki images (tools/wiki/protect_images.py) on their canvases
(() => {
    const base = new URL("../assets/m/", document.currentScript.src);
    const cache = new Map();

    // XOR with a mulberry32 stream, the same one as in protect_images.py
    function unscramble(bytes, seed) {
        for (let i = 0; i < bytes.length; i += 4) {
            seed = (seed + 0x6d2b79f5) | 0;
            let t = Math.imul(seed ^ (seed >>> 15), seed | 1);
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
            t ^= t >>> 14;
            for (let j = 0; j < 4 && i + j < bytes.length; j++) bytes[i + j] ^= t >>> (8 * j);
        }
        return bytes;
    }

    async function load(name) {
        const response = await fetch(new URL(`${name}.bin`, base));
        if (!response.ok) throw new Error(`wiki image ${name}: ${response.status}`);
        const bytes = unscramble(new Uint8Array(await response.arrayBuffer()), parseInt(name.slice(0, 8), 16));
        return createImageBitmap(new Blob([bytes], { type: bytes[0] === 0x89 ? "image/png" : "image/webp" }));
    }

    async function draw(canvas) {
        const name = canvas.dataset.ph;
        if (!cache.has(name)) cache.set(name, load(name));
        try {
            canvas.getContext("2d").drawImage(await cache.get(name), 0, 0);
        } catch (error) {
            cache.delete(name);
            console.error(error);
        }
    }

    const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            observer.unobserve(entry.target);
            draw(entry.target);
        }
    }, { rootMargin: "400px" });

    // Fires on the first load and after every instant navigation
    document$.subscribe(() => {
        observer.disconnect();
        for (const canvas of document.querySelectorAll("canvas[data-ph]")) observer.observe(canvas);
    });

    // The images ignore the pointer (phantasm.css), so look for them by position
    document.addEventListener("contextmenu", event => {
        for (const image of document.querySelectorAll("canvas[data-ph], img")) {
            const r = image.getBoundingClientRect();
            if (event.clientX >= r.left && event.clientX <= r.right && event.clientY >= r.top && event.clientY <= r.bottom) {
                event.preventDefault();
                return;
            }
        }
    });
    document.addEventListener("dragstart", event => {
        if (event.target instanceof HTMLImageElement) event.preventDefault();
    });
})();
