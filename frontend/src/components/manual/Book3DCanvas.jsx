import { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import {
    BOOK_THEMES,
    createCoverTexture,
    createBackCoverTexture,
    createSpineTexture,
    createPageEdgeTexture,
    createShadowTexture,
} from './bookTextures';

/**
 * Interactive Three.js 3D hardcover book with soft studio lighting,
 * contact shadow, procedural linen PBR textures, pointer tilt,
 * idle float, IntersectionObserver pausing, GSAP open animation,
 * WebGL context-loss recovery, and full GPU disposal.
 */
const Book3DCanvas = forwardRef(({ variant = 'student', onContextLost }, ref) => {
    const mountRef = useRef(null);
    const controlsRef = useRef({
        playOpen: () => Promise.resolve(),
        resetPose: () => {},
    });

    useImperativeHandle(ref, () => ({
        playOpen: () => controlsRef.current.playOpen(),
        resetPose: () => controlsRef.current.resetPose(),
    }));

    useEffect(() => {
        const container = mountRef.current;
        if (!container) return undefined;

        const theme = BOOK_THEMES[variant] || BOOK_THEMES.student;
        const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        const isSmallScreen = window.matchMedia?.('(max-width: 768px)').matches;

        const width = Math.max(container.clientWidth, 240);
        const height = Math.max(container.clientHeight, 320);

        let renderer;
        try {
            renderer = new THREE.WebGLRenderer({
                antialias: true,
                alpha: true,
                powerPreference: 'high-performance',
            });
        } catch {
            onContextLost?.();
            return undefined;
        }

        const maxDpr = isSmallScreen ? 1.5 : 2;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
        renderer.setSize(width, height);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.08;
        container.appendChild(renderer.domElement);

        const handleContextLost = (e) => {
            e.preventDefault();
            onContextLost?.();
        };
        renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);

        const scene = new THREE.Scene();

        const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 100);
        camera.position.set(0, 0.25, 7.6);
        camera.lookAt(0, 0, 0);

        // Soft academic studio 3-point lighting
        const hemiLight = new THREE.HemisphereLight('#f8fafc', '#cbd5e1', 1.15);
        scene.add(hemiLight);

        const keyLight = new THREE.DirectionalLight('#fffaf0', 1.65);
        keyLight.position.set(4.5, 5.5, 6.5);
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(variant === 'student' ? '#bfdbfe' : '#a7f3d0', 0.95);
        rimLight.position.set(-5.0, 2.5, -3.5);
        scene.add(rimLight);

        const fillLight = new THREE.DirectionalLight('#e2e8f0', 0.55);
        fillLight.position.set(-3.5, -2.0, 5.0);
        scene.add(fillLight);

        // ── Procedural textures ──
        const coverTex = createCoverTexture(variant);
        const backTex = createBackCoverTexture(variant);
        const spineTex = createSpineTexture(variant);
        const pageEdgeTex = createPageEdgeTexture();
        const shadowTex = createShadowTexture();

        // Book dimensions (proportions match the reference cover)
        const bookW = 2.38;
        const bookH = 3.35;
        const coverThick = 0.08;
        const pageBlockThick = 0.42;
        const pageW = bookW - 0.12;
        const pageH = bookH - 0.14;
        const spineX = -bookW / 2;

        const bookRoot = new THREE.Group();
        const baseRotX = 0.06;
        const baseRotY = variant === 'student' ? 0.34 : -0.34;
        bookRoot.rotation.set(baseRotX, baseRotY, 0);
        scene.add(bookRoot);

        // Collect disposables for clean teardown
        const geometries = [];
        const materials = [];
        const textures = [coverTex, backTex, spineTex, pageEdgeTex, shadowTex];

        const trackGeo = (g) => { geometries.push(g); return g; };
        const trackMat = (m) => { materials.push(m); return m; };

        const clothEdgeMat = trackMat(new THREE.MeshStandardMaterial({
            color: theme.spineColor,
            roughness: 0.72,
            metalness: 0.08,
        }));

        const innerPaperMat = trackMat(new THREE.MeshStandardMaterial({
            color: '#f5f1e6',
            roughness: 0.92,
            metalness: 0.0,
        }));

        const pageSideMat = trackMat(new THREE.MeshStandardMaterial({
            map: pageEdgeTex,
            roughness: 0.9,
            metalness: 0.0,
        }));

        // 1. Cream paper block (recessed slightly inside hardcover boards)
        const pageGeo = trackGeo(new THREE.BoxGeometry(pageW, pageH, pageBlockThick));
        const pageMats = [
            pageSideMat,    // right edge (fore-edge)
            clothEdgeMat,   // left edge (spine)
            pageSideMat,    // top edge
            pageSideMat,    // bottom edge
            innerPaperMat,  // front page face
            innerPaperMat,  // back page face
        ];
        const pagesMesh = new THREE.Mesh(pageGeo, pageMats);
        pagesMesh.position.set(-0.02, 0, 0);
        bookRoot.add(pagesMesh);

        // 2. Back hardcover board
        const boardGeo = trackGeo(new THREE.BoxGeometry(bookW, bookH, coverThick));
        const backCoverMat = trackMat(new THREE.MeshStandardMaterial({
            map: backTex,
            roughness: 0.52,
            metalness: 0.12,
        }));
        const backBoard = new THREE.Mesh(boardGeo, [
            clothEdgeMat, clothEdgeMat, clothEdgeMat, clothEdgeMat, innerPaperMat, backCoverMat,
        ]);
        backBoard.position.set(0, 0, -(pageBlockThick / 2 + coverThick / 2));
        bookRoot.add(backBoard);

        // 3. Spine
        const spineTotalDepth = pageBlockThick + coverThick * 2;
        const spineGeo = trackGeo(new THREE.BoxGeometry(coverThick * 1.15, bookH, spineTotalDepth));
        const spineFaceMat = trackMat(new THREE.MeshStandardMaterial({
            map: spineTex,
            roughness: 0.55,
            metalness: 0.15,
        }));
        const spineMesh = new THREE.Mesh(spineGeo, [
            clothEdgeMat, spineFaceMat, clothEdgeMat, clothEdgeMat, clothEdgeMat, clothEdgeMat,
        ]);
        spineMesh.position.set(spineX - coverThick * 0.25, 0, 0);
        bookRoot.add(spineMesh);

        // 4. Hinged front cover (pivots cleanly at the left spine edge!)
        const coverPivot = new THREE.Group();
        coverPivot.position.set(spineX, 0, pageBlockThick / 2 + coverThick / 2);
        bookRoot.add(coverPivot);

        const frontCoverMat = trackMat(new THREE.MeshStandardMaterial({
            map: coverTex,
            roughness: 0.44,
            metalness: 0.14,
        }));
        const frontBoard = new THREE.Mesh(boardGeo, [
            clothEdgeMat, clothEdgeMat, clothEdgeMat, clothEdgeMat, frontCoverMat, innerPaperMat,
        ]);
        frontBoard.position.set(bookW / 2, 0, 0);
        coverPivot.add(frontBoard);

        // 5. Metallic ribbon bookmark peeking below bottom page edge
        const ribbonGeo = trackGeo(new THREE.BoxGeometry(0.16, 0.42, 0.015));
        const ribbonMat = trackMat(new THREE.MeshStandardMaterial({
            color: theme.ribbonColor,
            roughness: 0.35,
            metalness: 0.45,
        }));
        const ribbon = new THREE.Mesh(ribbonGeo, ribbonMat);
        ribbon.position.set(0.35, -(bookH / 2 + 0.12), -0.02);
        ribbon.rotation.z = 0.06;
        bookRoot.add(ribbon);

        // 6. Soft studio contact shadow underneath the book
        const shadowGeo = trackGeo(new THREE.PlaneGeometry(3.7, 1.15));
        const shadowMat = trackMat(new THREE.MeshBasicMaterial({
            map: shadowTex,
            transparent: true,
            depthWrite: false,
            opacity: 0.72,
        }));
        const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
        shadowPlane.rotation.x = -Math.PI / 2;
        shadowPlane.position.set(0, -2.05, 0);
        scene.add(shadowPlane);

        // ── Pointer tilt / hover interaction ──
        let isHovered = false;
        let isOpening = false;
        let isVisible = true;
        const targetTilt = { x: baseRotX, y: baseRotY };

        const onPointerEnter = () => {
            if (isOpening) return;
            isHovered = true;
            gsap.to(bookRoot.scale, { x: 1.045, y: 1.045, z: 1.045, duration: 0.45, ease: 'power3.out' });
            gsap.to(shadowMat, { opacity: 0.48, duration: 0.45, ease: 'power3.out' });
            gsap.to(coverPivot.rotation, { y: -0.14, duration: 0.45, ease: 'power3.out' });
        };

        const onPointerMove = (e) => {
            if (isOpening || isSmallScreen) return;
            const rect = container.getBoundingClientRect();
            const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
            targetTilt.y = baseRotY * 0.45 + nx * 0.52;
            targetTilt.x = baseRotX + ny * 0.24;
        };

        const onPointerLeave = () => {
            if (isOpening) return;
            isHovered = false;
            targetTilt.x = baseRotX;
            targetTilt.y = baseRotY;
            gsap.to(bookRoot.scale, { x: 1, y: 1, z: 1, duration: 0.55, ease: 'power3.out' });
            gsap.to(shadowMat, { opacity: 0.72, duration: 0.55, ease: 'power3.out' });
            gsap.to(coverPivot.rotation, { y: 0, duration: 0.55, ease: 'power3.out' });
        };

        container.addEventListener('pointerenter', onPointerEnter);
        container.addEventListener('pointermove', onPointerMove);
        container.addEventListener('pointerleave', onPointerLeave);

        // Expose smooth GSAP open / reset timelines
        controlsRef.current.playOpen = () => new Promise((resolve) => {
            if (isOpening) return;
            isOpening = true;
            if (reducedMotion) {
                resolve();
                return;
            }
            const tl = gsap.timeline({ onComplete: resolve });
            tl.to(bookRoot.rotation, { x: 0.04, y: 0.08, z: 0, duration: 0.42, ease: 'power2.inOut' }, 0);
            tl.to(bookRoot.position, { x: 0.42, y: 0.08, duration: 0.48, ease: 'power2.out' }, 0);
            tl.to(bookRoot.scale, { x: 1.08, y: 1.08, z: 1.08, duration: 0.48, ease: 'power2.out' }, 0);
            tl.to(coverPivot.rotation, { y: -Math.PI * 0.68, duration: 0.55, ease: 'power3.inOut' }, 0.08);
        });

        controlsRef.current.resetPose = () => {
            isOpening = false;
            isHovered = false;
            targetTilt.x = baseRotX;
            targetTilt.y = baseRotY;
            gsap.to(coverPivot.rotation, { y: 0, duration: 0.4, ease: 'power2.out' });
            gsap.to(bookRoot.position, { x: 0, y: 0, duration: 0.4, ease: 'power2.out' });
            gsap.to(bookRoot.scale, { x: 1, y: 1, z: 1, duration: 0.4, ease: 'power2.out' });
            gsap.to(bookRoot.rotation, { x: baseRotX, y: baseRotY, duration: 0.4, ease: 'power2.out' });
        };

        // Pause rendering when scrolled off-screen
        const observer = new IntersectionObserver(
            ([entry]) => { isVisible = entry.isIntersecting; },
            { threshold: 0.05 },
        );
        observer.observe(container);

        // Responsive resize
        const handleResize = () => {
            if (!container) return;
            const w = Math.max(container.clientWidth, 240);
            const h = Math.max(container.clientHeight, 320);
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
        };
        const resizeObserver = new ResizeObserver(handleResize);
        resizeObserver.observe(container);

        // Gentle entrance animation
        if (!reducedMotion) {
            gsap.fromTo(
                bookRoot.position,
                { y: -0.6 },
                { y: 0, duration: 0.9, ease: 'power3.out' },
            );
            gsap.fromTo(
                bookRoot.rotation,
                { y: baseRotY + (variant === 'student' ? -0.45 : 0.45) },
                { y: baseRotY, duration: 1.0, ease: 'power3.out' },
            );
        }

        // Animation loop
        let rafId = 0;
        const startTime = performance.now();

        const animate = (now = performance.now()) => {
            rafId = requestAnimationFrame(animate);
            if (!isVisible) return;

            const t = (now - startTime) * 0.001;

            if (!isOpening) {
                if (!reducedMotion) {
                    const floatY = Math.sin(t * 1.45 + (variant === 'student' ? 0 : 1.7)) * 0.075;
                    bookRoot.position.y += ((isHovered ? 0.14 : floatY) - bookRoot.position.y) * 0.08;
                    const breathY = isHovered ? 0 : Math.sin(t * 0.75 + (variant === 'student' ? 0 : 1.1)) * 0.07;
                    bookRoot.rotation.y += (targetTilt.y + breathY - bookRoot.rotation.y) * 0.08;
                    bookRoot.rotation.x += (targetTilt.x - bookRoot.rotation.x) * 0.08;
                    // Subtle contact shadow breathing with elevation
                    const sScale = 1 - bookRoot.position.y * 0.35;
                    shadowPlane.scale.set(sScale, sScale, 1);
                } else {
                    bookRoot.rotation.x = baseRotX;
                    bookRoot.rotation.y = baseRotY;
                }
            }

            renderer.render(scene, camera);
        };
        animate();

        return () => {
            cancelAnimationFrame(rafId);
            observer.disconnect();
            resizeObserver.disconnect();
            container.removeEventListener('pointerenter', onPointerEnter);
            container.removeEventListener('pointermove', onPointerMove);
            container.removeEventListener('pointerleave', onPointerLeave);
            renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
            gsap.killTweensOf([bookRoot.rotation, bookRoot.position, bookRoot.scale, coverPivot.rotation, shadowMat]);
            geometries.forEach((g) => g.dispose());
            materials.forEach((m) => m.dispose());
            textures.forEach((tx) => tx.dispose());
            renderer.dispose();
            if (renderer.domElement.parentNode === container) {
                container.removeChild(renderer.domElement);
            }
        };
    }, [variant, onContextLost]);

    return <div ref={mountRef} className="book3d-canvas-mount" aria-hidden="true" />;
});

Book3DCanvas.displayName = 'Book3DCanvas';

export default Book3DCanvas;
