/**
 * Procedural high-DPI canvas textures for 3D hardcover manuals.
 * 100% self-contained (zero external image requests, CSP-safe).
 */
import * as THREE from 'three';

const drawLinenGrain = (ctx, w, h, alpha = 0.045) => {
    ctx.save();
    for (let y = 0; y < h; y += 3) {
        ctx.fillStyle = y % 6 === 0 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha * 0.85})`;
        ctx.fillRect(0, y, w, 1);
    }
    for (let x = 0; x < w; x += 4) {
        ctx.fillStyle = x % 8 === 0 ? `rgba(255,255,255,${alpha * 0.55})` : `rgba(0,0,0,${alpha * 0.45})`;
        ctx.fillRect(x, 0, 1, h);
    }
    ctx.restore();
};

const drawGraduationCap = (ctx, cx, cy, scale = 1, color = '#ffffff') => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 4.5;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Mortarboard diamond
    ctx.beginPath();
    ctx.moveTo(0, -30);
    ctx.lineTo(54, -8);
    ctx.lineTo(0, 14);
    ctx.lineTo(-54, -8);
    ctx.closePath();
    ctx.stroke();

    // Cap band
    ctx.beginPath();
    ctx.moveTo(-30, 3);
    ctx.lineTo(-30, 24);
    ctx.quadraticCurveTo(0, 38, 30, 24);
    ctx.lineTo(30, 3);
    ctx.stroke();

    // Tassel
    ctx.beginPath();
    ctx.moveTo(54, -8);
    ctx.lineTo(54, 22);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(54, 25, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
};

const drawShieldCheck = (ctx, cx, cy, scale = 1, color = '#ffffff') => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.strokeStyle = color;
    ctx.lineWidth = 5;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Shield outline
    ctx.beginPath();
    ctx.moveTo(0, -40);
    ctx.lineTo(36, -26);
    ctx.lineTo(36, 4);
    ctx.quadraticCurveTo(36, 30, 0, 44);
    ctx.quadraticCurveTo(-36, 30, -36, 4);
    ctx.lineTo(-36, -26);
    ctx.closePath();
    ctx.stroke();

    // Checkmark
    ctx.beginPath();
    ctx.moveTo(-15, 2);
    ctx.lineTo(-4, 13);
    ctx.lineTo(17, -10);
    ctx.stroke();

    ctx.restore();
};

const configureTexture = (canvas) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
};

export const BOOK_THEMES = {
    student: {
        baseTop: '#1e3a8a',
        baseBottom: '#0f2557',
        accent: '#e0b84c',
        spineColor: '#132a63',
        ribbonColor: '#e0b84c',
        titleLines: ['STUDENT', 'MANUAL'],
        subtitle: 'ACADEMIC SYSTEM',
        edition: 'SOEIT · 12-STEP GUIDE',
        backHeading: 'Build Your Legacy',
        backSub: 'School of Engineering & IT',
        drawEmblem: drawGraduationCap,
    },
    faculty: {
        baseTop: '#065f46',
        baseBottom: '#022c22',
        accent: '#d9c27a',
        spineColor: '#043d2d',
        ribbonColor: '#d9c27a',
        titleLines: ['FACULTY', 'MANUAL'],
        subtitle: 'COORDINATOR PANEL',
        edition: 'SOEIT · VERIFICATION GUIDE',
        backHeading: 'Trust & Accuracy',
        backSub: 'SOEIT Coordinator Board',
        drawEmblem: drawShieldCheck,
    },
};

export const createCoverTexture = (variant = 'student') => {
    const theme = BOOK_THEMES[variant] || BOOK_THEMES.student;
    const w = 512;
    const h = 720;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    // Deep cloth gradient
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, theme.baseTop);
    grad.addColorStop(1, theme.baseBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle linen weave
    drawLinenGrain(ctx, w, h, 0.04);

    // Bookbinder hinge crease near left spine edge
    const creaseGrad = ctx.createLinearGradient(22, 0, 56, 0);
    creaseGrad.addColorStop(0, 'rgba(0,0,0,0.42)');
    creaseGrad.addColorStop(0.45, 'rgba(255,255,255,0.12)');
    creaseGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = creaseGrad;
    ctx.fillRect(22, 0, 34, h);

    // Soft top-right studio sheen
    const sheen = ctx.createRadialGradient(w * 0.78, h * 0.2, 20, w * 0.78, h * 0.2, 340);
    sheen.addColorStop(0, 'rgba(255,255,255,0.14)');
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, w, h);

    // Double debossed academic border frame
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 2;
    ctx.strokeRect(54, 42, w - 88, h - 84);
    ctx.strokeStyle = `${theme.accent}66`;
    ctx.lineWidth = 1.25;
    ctx.strokeRect(64, 52, w - 108, h - 104);

    // Emblem
    theme.drawEmblem(ctx, w / 2 + 12, 228, 1.05, 'rgba(255,255,255,0.95)');

    // Title
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 62px Inter, system-ui, -apple-system, sans-serif';
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    theme.titleLines.forEach((line, idx) => {
        ctx.fillText(line, w / 2 + 12, 342 + idx * 70);
    });
    ctx.shadowColor = 'transparent';

    // Gold rule divider
    ctx.fillStyle = theme.accent;
    ctx.fillRect(w / 2 + 12 - 36, 466, 72, 4);

    // Subtitle
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.font = '700 21px Inter, system-ui, -apple-system, sans-serif';
    ctx.fillText(theme.subtitle.split('').join(' '), w / 2 + 12, 514);

    // Footer edition stamp
    ctx.fillStyle = `${theme.accent}dd`;
    ctx.font = '600 15px Inter, system-ui, -apple-system, sans-serif';
    ctx.fillText(theme.edition, w / 2 + 12, h - 82);

    return configureTexture(canvas);
};

export const createBackCoverTexture = (variant = 'student') => {
    const theme = BOOK_THEMES[variant] || BOOK_THEMES.student;
    const w = 512;
    const h = 720;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, theme.baseBottom);
    grad.addColorStop(1, theme.baseTop);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    drawLinenGrain(ctx, w, h, 0.04);

    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 2;
    ctx.strokeRect(42, 42, w - 84, h - 84);

    theme.drawEmblem(ctx, w / 2, h / 2 - 46, 0.85, 'rgba(255,255,255,0.3)');

    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.textAlign = 'center';
    ctx.font = '800 28px Inter, system-ui, -apple-system, sans-serif';
    ctx.fillText(theme.backHeading, w / 2, h / 2 + 38);

    ctx.fillStyle = 'rgba(255,255,255,0.62)';
    ctx.font = '600 17px Inter, system-ui, -apple-system, sans-serif';
    ctx.fillText(theme.backSub, w / 2, h / 2 + 76);

    ctx.fillStyle = theme.accent;
    ctx.font = '700 14px Inter, system-ui, -apple-system, sans-serif';
    ctx.fillText('ARKA JAIN UNIVERSITY · JAMSHEDPUR', w / 2, h - 78);

    return configureTexture(canvas);
};

export const createSpineTexture = (variant = 'student') => {
    const theme = BOOK_THEMES[variant] || BOOK_THEMES.student;
    const w = 128;
    const h = 720;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, '#050b18');
    grad.addColorStop(0.22, theme.spineColor);
    grad.addColorStop(0.5, theme.baseTop);
    grad.addColorStop(0.78, theme.spineColor);
    grad.addColorStop(1, '#050b18');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    drawLinenGrain(ctx, w, h, 0.035);

    // Raised gold/foil spine bands
    [95, 118, h - 118, h - 95].forEach((y) => {
        ctx.fillStyle = `${theme.accent}aa`;
        ctx.fillRect(10, y, w - 20, 4);
    });

    // Vertical spine title
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 32px Inter, system-ui, -apple-system, sans-serif';
    ctx.fillText(theme.titleLines.join(' '), 0, 0);
    ctx.restore();

    return configureTexture(canvas);
};

export const createPageEdgeTexture = () => {
    const w = 256;
    const h = 512;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#f6f2e9';
    ctx.fillRect(0, 0, w, h);

    // Realistic stacked paper striations
    for (let x = 0; x < w; x += 2) {
        const shade = 228 + Math.floor((Math.sin(x * 0.7) * 0.5 + 0.5) * 20);
        ctx.fillStyle = `rgb(${shade}, ${shade - 4}, ${shade - 13})`;
        ctx.fillRect(x, 0, 1, h);
    }

    // Subtle edge shadow near covers
    const leftEdge = ctx.createLinearGradient(0, 0, 18, 0);
    leftEdge.addColorStop(0, 'rgba(0,0,0,0.18)');
    leftEdge.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = leftEdge;
    ctx.fillRect(0, 0, 18, h);

    const rightEdge = ctx.createLinearGradient(w - 18, 0, w, 0);
    rightEdge.addColorStop(0, 'rgba(0,0,0,0)');
    rightEdge.addColorStop(1, 'rgba(0,0,0,0.16)');
    ctx.fillStyle = rightEdge;
    ctx.fillRect(w - 18, 0, 18, h);

    return configureTexture(canvas);
};

export const createShadowTexture = () => {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.34)');
    grad.addColorStop(0.5, 'rgba(15, 23, 42, 0.14)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
};
