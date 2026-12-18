// Twinkling star background, same as the ExplerHD portfolio
(() => {
    const canvas = document.createElement("canvas");
    canvas.className = "ph-stars";
    document.body.prepend(canvas);
    const ctx = canvas.getContext("2d");
    let stars = [];

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        stars = Array.from({ length: 200 }, () => ({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            r: Math.random() * 1.5,
            opacity: Math.random(),
            speed: Math.random() * 0.02 + 0.01,
            rising: Math.random() > 0.5,
        }));
    }

    function frame() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#ffffff";
        for (const s of stars) {
            s.opacity += s.rising ? s.speed : -s.speed;
            if (s.opacity >= 1) s.rising = false;
            if (s.opacity <= 0) {
                s.x = Math.random() * canvas.width;
                s.y = Math.random() * canvas.height;
                s.opacity = 0;
                s.rising = true;
            }
            ctx.globalAlpha = Math.max(s.opacity, 0);
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fill();
        }
        requestAnimationFrame(frame);
    }

    window.addEventListener("resize", resize);
    resize();
    frame();
})();
