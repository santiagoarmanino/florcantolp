'use client';

import { useEffect } from 'react';
import { gsap } from 'gsap';
import { WIGGLE_CONFIG } from '@/lib/data';

function initWiggle(element, intensity) {
    const target = element.querySelector('[data-wiggle-target]') || element;
    gsap.set(target, { transformOrigin: 'center center' });
    let tween;
    const onEnter = () => {
        tween = gsap.to(target, { rotation: intensity, duration: 0.17, repeat: -1, yoyo: true, ease: 'steps(1)' });
    };
    const onLeave = () => {
        if (tween) { tween.kill(); gsap.to(target, { rotation: 0, duration: 0.3, ease: 'power2.out' }); }
    };
    element.addEventListener('mouseenter', onEnter);
    element.addEventListener('mouseleave', onLeave);
    return () => {
        element.removeEventListener('mouseenter', onEnter);
        element.removeEventListener('mouseleave', onLeave);
    };
}

export default function Navbar() {
    useEffect(() => {
        const navbar = document.querySelector('.navbar');
        const contentSection = document.querySelector('.content-section');
        const footerEl = document.querySelector('.main-footer');

        // ② Start white (on-dark) — video is dark background
        if (navbar) { navbar.classList.add('on-dark'); navbar.classList.remove('on-light'); }

        const updateNavbarColor = () => {
            if (!navbar || !contentSection || !footerEl) return;
            const scrollPos = window.scrollY + navbar.offsetHeight / 2;
            const contentTop = contentSection.getBoundingClientRect().top + window.scrollY;

            const showreelSection = document.querySelector('#showreel-section');
            const showreelTop = showreelSection ? showreelSection.getBoundingClientRect().top + window.scrollY : Infinity;

            const serviceCardsSection = document.querySelector('.service-cards-wrapper');
            const serviceCardsTop = serviceCardsSection ? serviceCardsSection.getBoundingClientRect().top + window.scrollY : Infinity;

            const doubleMarquee = document.querySelector('.Double-marquee');
            const doubleMarqueeTop = doubleMarquee ? doubleMarquee.getBoundingClientRect().top + window.scrollY : Infinity;
            const footerTop = footerEl.getBoundingClientRect().top + window.scrollY;

            if (scrollPos >= footerTop) {
                navbar.classList.add('on-dark'); navbar.classList.remove('on-light');
            } else if (scrollPos >= doubleMarqueeTop) {
                navbar.classList.add('on-light'); navbar.classList.remove('on-dark');
            } else if (scrollPos >= serviceCardsTop) {
                navbar.classList.add('on-light'); navbar.classList.remove('on-dark');
            } else if (scrollPos >= showreelTop) {
                navbar.classList.add('on-dark'); navbar.classList.remove('on-light');
            } else if (scrollPos >= contentTop) {
                navbar.classList.add('on-light'); navbar.classList.remove('on-dark');
            } else {
                navbar.classList.add('on-dark'); navbar.classList.remove('on-light');
            }
        };

        window.addEventListener('scroll', updateNavbarColor);
        updateNavbarColor();

        // Wiggle on logo and whatsapp
        const cleanups = [];
        const logoTruus = document.querySelector('.logo-truus');
        if (logoTruus) cleanups.push(initWiggle(logoTruus, WIGGLE_CONFIG.logoTruus));

        const overlay = document.querySelector('.nav-overlay');
        if (overlay) {
            gsap.set(overlay, { opacity: 0, visibility: 'hidden' });
        }
        const showOverlay = () => {
            if (overlay) {
                gsap.set(overlay, { visibility: 'visible' });
                gsap.to(overlay, { opacity: 1, duration: 0.35, ease: 'power2.out' });
            }
        };
        const hideOverlay = () => {
            if (overlay) {
                gsap.to(overlay, { opacity: 0, duration: 0.3, ease: 'power2.in', onComplete: () => gsap.set(overlay, { visibility: 'hidden' }) });
            }
        };

        // ─── Navbar Left (Work) Hover ───
        const navLeft = document.querySelector('.nav-left');
        const workBox = document.querySelector('.nav-work-box');
        const workBlob = document.querySelector('.nav-bar__work-blob-svg');

        if (navLeft && workBox && workBlob) {
            const workInner = workBox.querySelector('.nav-popout-inner');
            const workItems = workInner ? Array.from(workInner.children) : [];

            // Temporarily show to measure both the box AND the blob icon center
            gsap.set(workBox, { visibility: 'visible', scale: 1, opacity: 1 });
            const boxRect = workBox.getBoundingClientRect();
            const blobRect = workBlob.getBoundingClientRect();
            // Icon center relative to the box's own top-left
            const originX = (blobRect.left + blobRect.width / 2) - boxRect.left;
            const originY = (blobRect.top + blobRect.height / 2) - boxRect.top;
            const workOrigin = `${originX}px ${originY}px`;

            // Start collapsed, scaling FROM the icon center
            gsap.set(workBox, {
                visibility: 'hidden',
                scale: 0,
                opacity: 0,
                transformOrigin: workOrigin
            });
            gsap.set(workItems, { y: 10, opacity: 0 });
            gsap.set(workBlob, { transformOrigin: 'center center' });

            const onEnterLeft = () => {
                gsap.killTweensOf(workBox);
                gsap.killTweensOf(workItems);
                gsap.killTweensOf(workBlob);
                showOverlay();

                // Fast 360 blob spin — like it's spinning then releasing the box
                gsap.to(workBlob, { rotation: '+=360', duration: 0.7, ease: 'power3.inOut' });

                gsap.set(workBox, { visibility: 'visible' });
                // Box grows out smoothly from the icon center
                gsap.fromTo(workBox,
                    { scale: 0, opacity: 0 },
                    { scale: 1, opacity: 1, duration: 0.8, ease: 'expo.out' }
                );
                // Items emerge while box is growing
                gsap.to(workItems, { y: 0, opacity: 1, duration: 0.45, stagger: 0.06, ease: 'power3.out', delay: 0.18 });
            };

            const onLeaveLeft = () => {
                gsap.killTweensOf(workBox);
                gsap.killTweensOf(workItems);
                gsap.killTweensOf(workBlob);
                hideOverlay();

                gsap.to(workBlob, { rotation: 0, duration: 0.5, ease: 'power2.out' });

                // Items fade quickly
                gsap.to(workItems, { y: 10, opacity: 0, duration: 0.15, ease: 'power2.in' });
                // Box shrinks back into icon smoothly
                gsap.to(workBox, {
                    scale: 0,
                    opacity: 0,
                    duration: 0.3,
                    ease: 'expo.in',
                    delay: 0.05,
                    onComplete: () => gsap.set(workBox, { visibility: 'hidden' })
                });
            };

            navLeft.addEventListener('mouseenter', onEnterLeft);
            navLeft.addEventListener('mouseleave', onLeaveLeft);
            cleanups.push(() => {
                navLeft.removeEventListener('mouseenter', onEnterLeft);
                navLeft.removeEventListener('mouseleave', onLeaveLeft);
            });
        }

        // ─── Navbar Right (WhatsApp) Hover ───
        const navRight = document.querySelector('.nav-right');
        const waBox = document.querySelector('.nav-wa-box');
        const waSvgPath = document.querySelector('.nav-bar__whatsapp-svg path');

        if (navRight && waBox) {
            const waInner = waBox.querySelector('.nav-popout-inner');
            const waItems = waInner ? Array.from(waInner.children) : [];
            const waIcon = document.querySelector('.nav-bar__whatsapp-svg');

            // Temporarily show to measure both the box AND the WA icon center
            gsap.set(waBox, { visibility: 'visible', scale: 1, opacity: 1 });
            const waBoxRect = waBox.getBoundingClientRect();
            const waIconRect = waIcon ? waIcon.getBoundingClientRect() : waBoxRect;
            // Icon center relative to the box's own top-left
            const waOriginX = (waIconRect.left + waIconRect.width / 2) - waBoxRect.left;
            const waOriginY = (waIconRect.top + waIconRect.height / 2) - waBoxRect.top;
            const waOrigin = `${waOriginX}px ${waOriginY}px`;

            // Start collapsed, scaling FROM the WA icon center
            gsap.set(waBox, {
                visibility: 'hidden',
                scale: 0,
                opacity: 0,
                transformOrigin: waOrigin
            });
            gsap.set(waItems, { y: 10, opacity: 0 });

            const onEnterRight = () => {
                gsap.killTweensOf(waBox);
                gsap.killTweensOf(waItems);
                showOverlay();
                if (waSvgPath) gsap.to(waSvgPath, { fill: '#0e6634ff', duration: 0.3 }); // Darker WA green

                gsap.set(waBox, { visibility: 'visible' });
                // Box grows out smoothly from the WA icon center
                gsap.fromTo(waBox,
                    { scale: 0, opacity: 0 },
                    { scale: 1, opacity: 1, duration: 0.8, ease: 'expo.out' }
                );
                // Items emerge while box is growing
                gsap.to(waItems, { y: 0, opacity: 1, duration: 0.45, stagger: 0.06, ease: 'power3.out', delay: 0.18 });
            };

            const onLeaveRight = () => {
                gsap.killTweensOf(waBox);
                gsap.killTweensOf(waItems);
                hideOverlay();
                if (waSvgPath) gsap.to(waSvgPath, { fill: 'currentColor', duration: 0.3 });

                // Items fade quickly
                gsap.to(waItems, { y: 10, opacity: 0, duration: 0.15, ease: 'power2.in' });
                // Box shrinks back into WA icon smoothly
                gsap.to(waBox, {
                    scale: 0,
                    opacity: 0,
                    duration: 0.3,
                    ease: 'expo.in',
                    delay: 0.05,
                    onComplete: () => gsap.set(waBox, { visibility: 'hidden' })
                });
            };

            navRight.addEventListener('mouseenter', onEnterRight);
            navRight.addEventListener('mouseleave', onLeaveRight);
            cleanups.push(() => {
                navRight.removeEventListener('mouseenter', onEnterRight);
                navRight.removeEventListener('mouseleave', onLeaveRight);
            });
        }

        // ─── Work Item: badge wiggle + image tilt on hover ───
        const workItems = document.querySelectorAll('.nav-work-item');
        workItems.forEach(item => {
            const badge = item.querySelector('.nav-work-badge');
            const img = item.querySelector('.nav-work-item__img');
            let wiggleTween;

            const onItemEnter = () => {
                // Wiggle badge intensity 2
                if (badge) {
                    gsap.set(badge, { transformOrigin: 'center center' });
                    wiggleTween = gsap.to(badge, { rotation: 5, duration: 0.15, repeat: -1, yoyo: true, ease: 'steps(1)' });
                }
                // Tilt image slightly right
                if (img) gsap.to(img, { rotation: 16, scale: 1.15, duration: 0.25, ease: 'power2.out' });
            };
            const onItemLeave = () => {
                if (wiggleTween) { wiggleTween.kill(); }
                if (badge) gsap.to(badge, { rotation: 0, duration: 0.3, ease: 'power2.out' });
                if (img) gsap.to(img, { rotation: 0, scale: 1, duration: 0.3, ease: 'power2.out' });
            };
            item.addEventListener('mouseenter', onItemEnter);
            item.addEventListener('mouseleave', onItemLeave);
            cleanups.push(() => {
                item.removeEventListener('mouseenter', onItemEnter);
                item.removeEventListener('mouseleave', onItemLeave);
            });
        });

        // ─── All Our Work btn: wiggle intensity 4 (bubble handled by CursorBubble) ───
        const workBtn = document.querySelector('.nav-work-btn');
        if (workBtn) {
            let btnWiggle;
            const onBtnEnter = () => {
                const btnText = workBtn.querySelector('.nav-work-btn__text');
                if (btnText) {
                    gsap.set(btnText, { transformOrigin: 'center center', display: 'inline-block' });
                    btnWiggle = gsap.to(btnText, { rotation: 4, duration: 0.12, repeat: -1, yoyo: true, ease: 'steps(1)' });
                }
            };
            const onBtnLeave = () => {
                const btnText = workBtn.querySelector('.nav-work-btn__text');
                if (btnWiggle) { btnWiggle.kill(); }
                if (btnText) gsap.to(btnText, { rotation: 0, duration: 0.3, ease: 'power2.out' });
            };
            workBtn.addEventListener('mouseenter', onBtnEnter);
            workBtn.addEventListener('mouseleave', onBtnLeave);
            cleanups.push(() => {
                workBtn.removeEventListener('mouseenter', onBtnEnter);
                workBtn.removeEventListener('mouseleave', onBtnLeave);
            });
        }

        return () => {
            window.removeEventListener('scroll', updateNavbarColor);
            cleanups.forEach(fn => fn && fn());
        };
    }, []);

    return (
        <>
            <div className="nav-overlay"></div>
            <nav className="navbar">
                <div className="nav-left" style={{ cursor: "url('/assets/Cursor SVG/cursor-pointer.svg') 12 12, pointer" }}>
                    <div className="nav-hover-trigger">
                        <div className="logo-work-container">
                            <img src="/assets/Navbar SVG/nav-work-blob.svg" width="60" height="55" className="nav-bar__work-blob-svg" alt="" aria-hidden="true" />
                            <span className="logo-work-text">estudio</span>
                        </div>

                        {/* Pop-out Box for Left Side */}
                        <div className="nav-popout nav-work-box">
                            <div className="nav-popout-inner">
                                <a href="#clases" className="nav-work-item">
                                    <div className="nav-work-item__img-wrap" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#FFB3D9', fontSize: '2rem' }}>
                                        🎤
                                    </div>
                                    <div className="nav-work-item__text">
                                        <span className="nav-work-badge badge-maroon">clases</span>
                                        <h4 className="nav-work-title">canto, piano, guitarra & talleres</h4>
                                    </div>
                                </a>
                                <a href="#calendario" className="nav-work-item">
                                    <div className="nav-work-item__img-wrap" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F4D068', fontSize: '2rem' }}>
                                        📅
                                    </div>
                                    <div className="nav-work-item__text">
                                        <span className="nav-work-badge badge-pink">horarios</span>
                                        <h4 className="nav-work-title">grilla semanal & cupos en vivo</h4>
                                    </div>
                                </a>
                                <a href="#motion-card-section" className="nav-work-item">
                                    <div className="nav-work-item__img-wrap" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#B8E2F2', fontSize: '2rem' }}>
                                        🎙️
                                    </div>
                                    <div className="nav-work-item__text">
                                        <span className="nav-work-badge badge-pink">en vivo</span>
                                        <h4 className="nav-work-title">11 ediciones de open mics</h4>
                                    </div>
                                </a>
                                <a
                                    href="#las-flores"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        alert("🌸 Las Flores: Espacio cultural y ciclos del estudio. ¡Próximamente disponible!");
                                    }}
                                    className="nav-work-btn"
                                >
                                    <span className="nav-work-btn__text">🌸 Conocer Las Flores</span>
                                </a>
                            </div>
                        </div>
                    </div>

                    {/* Direct Button for Las Flores on Navbar */}
                    <a
                        href="#las-flores"
                        onClick={(e) => {
                            e.preventDefault();
                            alert("🌸 Las Flores: Espacio cultural y ciclos del estudio. ¡Próximamente disponible!");
                        }}
                        className="nav-lasflores-btn"
                    >
                        🌸 las flores
                    </a>
                </div>

                <div className="nav-center" style={{ cursor: "url('/assets/Cursor SVG/cursor-pointer.svg') 12 12, pointer" }}>
                    <svg className="logo-truus logo-flor-studio" width="185" height="61" viewBox="0 0 654.07306 215.73259" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                        <g transform="translate(-213,-432.18139)">
                            <path
                                fill="currentColor"
                                d="m 319.48848,647.04667 c -22.30811,-4.78776 -36.17951,-25.54353 -32.70704,-48.93953 3.38027,-22.77485 21.89557,-36.59675 46.54409,-34.74576 17.81201,1.3376 32.85604,14.68289 36.56691,32.43784 5.56921,26.64635 -12.37225,50.52325 -38.89244,51.75894 -4.125,0.1922 -9.30518,-0.038 -11.51152,-0.51149 z m 19.22955,-25.6361 c 4.18023,-3.04679 7.29593,-9.90977 7.20589,-15.87246 -0.19717,-13.05742 -8.16642,-20.61702 -20.2283,-19.18847 -8.872,1.05076 -13.86207,7.71179 -13.9302,18.59483 -0.051,8.15359 2.10285,13.19422 7.1275,16.68008 3.14669,2.18302 4.46455,2.45846 10.32511,2.15805 4.75874,-0.24393 7.52939,-0.93573 9.5,-2.37203 z m 267.63887,25.58692 c -12.49262,-1.82903 -24.76519,-10.98024 -30.03089,-22.39291 -2.45369,-5.31805 -2.86044,-7.552 -3.15696,-17.33864 -0.39856,-13.15466 0.97435,-18.57537 6.93967,-27.40019 3.89902,-5.76802 12.60587,-12.23517 19.7905,-14.69972 1.86958,-0.64131 8.61958,-1.15535 15,-1.14229 15.79691,0.0323 22.97349,2.92535 31.42817,12.66937 3.06264,3.5297 6.9837,13.03359 6.21208,15.05689 -0.34523,0.90525 -3.82748,1.25 -12.62607,1.25 -12.07334,0 -12.17075,-0.0188 -15.56618,-3 -2.98643,-2.62212 -4.17445,-3 -9.43168,-3 -9.89188,0 -14.51323,3.73509 -16.84327,13.61316 -2.25028,9.53992 2.03893,19.77455 9.64561,23.01572 7.20189,3.06868 19.5345,0.5051 22.28387,-4.63215 C 631.03803,617.06042 630.7548,617 620.64217,617 c -8.58666,0 -10.53538,-0.27933 -11.03518,-1.58179 -0.88582,-2.30841 -0.71332,-13.70243 0.22995,-15.18862 0.61994,-0.97675 5.75943,-1.2079 22.23469,-1 L 653.5,599.5 l 0.28325,11.30358 c 0.26826,10.70514 0.13789,11.57065 -2.46245,16.34834 -5.24337,9.6338 -16.75154,17.53962 -28.75446,19.7536 -6.50928,1.20065 -8.55756,1.21228 -16.20944,0.092 z M 686.5,646.59427 C 676.69224,644.17049 670.23676,638.99735 665.16834,629.5 l -2.66834,-5 v -30 -30 l 10.85548,-0.2849 c 7.14676,-0.18757 11.33192,0.1105 12.25,0.87244 1.12715,0.93545 1.39452,6.13368 1.39452,27.11183 v 25.95448 l 2.92308,2.92307 C 692.31638,623.47023 693.68961,624 697.5,624 c 3.81039,0 5.18362,-0.52977 7.57692,-2.92308 L 708,618.15385 v -25.95448 c 0,-20.97815 0.26737,-26.17638 1.39452,-27.11183 0.91808,-0.76194 5.10324,-1.06001 12.25,-0.87244 L 732.5,564.5 v 30 c 0,29.36375 -0.0486,30.09109 -2.29331,34.29506 -8.0817,15.13592 -25.60578,22.27246 -43.70669,17.79921 z m -473.04308,-0.84593 c -0.26417,-0.68842 -0.36254,-19.25092 -0.21861,-41.25 L 213.5,564.5 l 20,-0.31159 c 27.1307,-0.42267 33.27167,1.09282 41.25022,10.17989 4.09669,4.66587 5.59296,10.42082 4.97417,19.1317 -0.71687,10.09162 -4.24775,15.61656 -12.80986,20.0442 -3.05902,1.58188 -3.04165,2.8125 0.10524,7.4558 0.93188,1.375 2.93758,4.75 4.45712,7.5 9.54375,17.27189 9.65413,17.51249 8.27677,18.04104 -0.75053,0.288 -6.91403,0.39659 -13.69668,0.2413 L 253.72491,646.5 l -4.37816,-8 c -2.40798,-4.4 -5.81767,-10.8125 -7.57708,-14.25 -1.75941,-3.4375 -3.43985,-6.25006 -3.7343,-6.25014 -0.29445,-7e-5 -0.45823,5.95893 -0.36396,13.24223 0.10342,7.98945 -0.24266,13.7413 -0.87244,14.50014 -1.46614,1.76659 -22.66436,1.77213 -23.34205,0.006 z m 39.71434,-48.40333 c 2.25957,-2.04488 2.40732,-7.62358 0.25881,-9.77208 -2.1119,-2.1119 -5.09429,-2.75881 -10.99634,-2.38522 L 237.5,585.5 237.3021,591 c -0.10885,3.025 -0.0105,6.0625 0.21861,6.75 0.66279,1.98906 13.36846,1.66027 15.65055,-0.40499 z m 126.32264,48.49968 c -0.28451,-0.74141 -0.39952,-19.34727 -0.25559,-41.34635 L 379.5,564.5 l 19,-0.3121 c 21.20713,-0.34836 26.78112,0.43278 35.92309,5.03431 C 447.92622,576.01888 455,588.5017 455,605.53347 c 0,18.06315 -7.05435,29.51154 -22.96943,37.27672 l -7.53057,3.67426 -22.24441,0.35413 c -17.98216,0.28627 -22.34353,0.0958 -22.76169,-0.99389 z m 38.92416,-22.63846 c 8.86261,-3.07472 12.86114,-11.19026 11.14662,-22.6235 -1.31661,-8.77977 -9.128,-14.51995 -19.81468,-14.56077 L 404,586 v 19.5 19.5 l 4.75,-0.0438 c 2.6125,-0.0241 6.96313,-0.81157 9.66806,-1.75 z M 464.23891,605.75 464.5,564.5 h 23 23 l 5.99989,3 c 10.33019,5.16519 15.19471,14.06045 14.24323,26.04519 -0.72253,9.10086 -5.17873,16.04311 -12.8416,20.00573 -3.61882,1.87137 -3.68582,1.60552 3.4859,13.83067 7.86615,13.4089 9.90455,17.72644 8.86148,18.76951 -0.50224,0.50224 -6.48279,0.7862 -13.29013,0.63103 L 504.58178,646.5 501.49208,641 c -1.69934,-3.025 -5.02667,-9.1 -7.39406,-13.5 -2.3674,-4.4 -4.70793,-8.4275 -5.20119,-8.95 C 488.36531,617.98697 488,623.58786 488,632.3 V 647 h -12.01109 -12.0111 z m 40.20439,-8.97251 c 2.24982,-3.21207 1.91728,-6.50782 -0.94551,-9.3706 -2.22053,-2.22054 -3.20551,-2.4687 -8.75,-2.20455 L 488.5,585.5 l -0.29569,6.75 -0.29569,6.75 h 7.48899 c 6.60528,0 7.67267,-0.26226 9.04569,-2.22251 z m 35.79558,9.00434 L 540.5,564.5 h 11.5 11.5 v 41 41 l -11.76112,0.28183 -11.76112,0.28183 z M 744.23889,605.76635 744.5,564.5 h 26.5 26.5 v 10 10 l -14.25,0.27746 -14.25,0.27745 -0.15,3.47255 c -0.0825,1.9099 -0.195,4.03504 -0.25,4.72254 -0.0732,0.91441 3.25593,1.38424 12.4,1.75 l 12.5,0.5 0.29201,8.34692 c 0.18519,5.2937 -0.13394,8.86015 -0.87245,9.75 -0.87381,1.05288 -3.9895,1.40308 -12.48299,1.40308 -6.22519,0 -11.55657,0.38515 -11.84751,0.85589 -0.29093,0.47074 -0.25861,3.13865 0.0718,5.92869 l 0.6008,5.07279 13.57818,0.0803 c 7.468,0.0442 13.95268,0.45484 14.4104,0.91256 0.45773,0.45773 0.70116,4.84116 0.54098,9.74098 L 797.5,646.5 l -26.76111,0.26635 -26.7611,0.26636 z m 62.44238,40.58158 C 806.30657,645.97324 806,641.88525 806,637.26351 c 0,-9.70588 -1.43507,-7.05443 18.70334,-34.55643 C 831.4665,593.47097 837,585.72019 837,585.48313 c 0,-0.23707 -6.8625,-0.55526 -15.25,-0.70708 L 806.5,584.5 v -10 -10 h 30 30 l 0.28653,9.1749 0.28653,9.17491 -6.03682,8.32509 c -3.32025,4.57881 -10.35293,14.1751 -15.62817,21.3251 l -9.59135,13 13.34164,0.24372 c 19.43341,0.355 17.9685,-0.56199 17.62751,11.03434 L 866.5,646.5 l -29.56873,0.2646 c -16.2628,0.14553 -29.8753,-0.042 -30.25,-0.41667 z M 412.5,543.39049 c -19.28558,-5.67077 -34.0767,-20.82736 -39.0833,-40.04898 -1.78772,-6.86352 -1.81121,-22.27094 -0.0441,-28.90679 3.48122,-13.07248 12.88686,-26.47671 23.0892,-32.90505 23.05617,-14.52733 52.96008,-11.89777 71.86472,6.31932 17.77441,17.12796 21.91911,48.02628 9.343,69.65101 -7.18727,12.35856 -17.0451,20.29038 -31.06743,24.99752 -6.21098,2.08496 -9.26061,2.49086 -18.27844,2.43283 -6.3819,-0.0411 -12.87556,-0.67299 -15.82368,-1.53986 z m 23.9967,-29.51119 c 5.8018,-1.61067 11.90288,-8.11837 13.89261,-14.81854 6.76313,-22.77392 -8.41165,-41.5568 -28.78822,-35.63317 C 410.71736,466.59157 405,475.28549 405,488.67149 c 0,8.93191 1.62796,13.73225 6.44325,18.9991 6.13374,6.70892 15.17804,8.95027 25.05345,6.20871 z m 179.90644,29.66024 c -1.33869,-0.98822 -1.59056,-1.72261 -0.84923,-2.47613 0.74083,-0.753 38.17096,-0.9958 126,-0.81732 C 865.7487,540.49847 866.5,540.51203 866.5,542.5 c 0,1.98806 -0.74074,2.00133 -124.09686,2.22222 -105.2565,0.18848 -124.3858,0.009 -126,-1.18268 z M 213,489 v -55 h 37.42804 37.42805 l 0.59366,5.25 c 0.46825,4.141 0.27563,14.97813 -0.35549,20 -0.0518,0.4125 -9.79436,0.75 -21.65003,0.75 h -21.55577 l 0.38454,8.22261 0.38454,8.22262 14.42123,0.0498 c 7.93168,0.0274 14.98373,0.40379 15.67123,0.83641 0.8863,0.55771 1.25,4.26094 1.25,12.72756 V 502 h -15.5 c -14.03721,0 -15.51437,0.16515 -15.65231,1.75 -0.0838,0.9625 -0.25687,2.2 -0.38465,2.75 -0.12779,0.55 -0.28425,9.2125 -0.34769,19.25 L 245,544 h -16 -16 z m 87.46405,53.76389 C 300.19793,542.06875 300.09716,517.425 300.2401,488 L 300.5,434.5 h 15.5 15.5 l 0.26085,42.25 0.26086,42.25 h 16.47009 c 19.33124,0 17.76288,-1.31448 17.30055,14.5 l -0.29235,10 -32.27606,0.26389 c -25.28286,0.20671 -32.38088,-0.01 -32.75989,-1 z M 497,489.02539 V 434 h 28.2899 c 30.66149,0 36.07292,0.67995 44.44339,5.58436 5.01267,2.93702 10.84884,8.72542 13.02222,12.91564 4.12095,7.94509 5.24785,18.62267 2.81234,26.64753 -3.00511,9.90165 -6.9087,14.77028 -15.92035,19.85613 l -5.54013,3.12666 1.79246,3.18484 c 0.98586,1.75166 6.1367,10.72907 11.44632,19.9498 5.30962,9.22073 9.65385,17.20823 9.65385,17.75 C 587,543.62413 580.32711,544 569.51254,544 h -17.48745 l -2.37216,-3.75775 c -1.30469,-2.06676 -3.25777,-5.55426 -4.34018,-7.75 -2.96703,-6.01883 -13.24742,-24.98546 -15.17251,-27.99225 -0.35213,-0.55 -0.86524,8 -1.14024,19 l -0.5,20 -15.75,0.27539 -15.75,0.2754 z m 54.41111,-11.10212 c 2.94451,-3.49935 3.26202,-6.72091 1.07854,-10.94329 C 550.2939,462.73387 548.16834,462 538.06574,462 H 529 v 9.5 9.5 h 9.91111 c 9.83963,0 9.92977,-0.0222 12.5,-3.07673 z M 615.48154,522.75 c -0.30611,-1.2375 -0.42719,-8.55 -0.26905,-16.25 l 0.28751,-14 4.5,-0.32285 c 7.47714,-0.53645 12.85287,0.71958 16.31345,3.81161 3.13556,2.80162 3.18655,2.99135 3.18655,11.85588 0,7.6006 -0.32922,9.44965 -2.10626,11.8298 -2.51263,3.3654 -7.8069,5.14387 -15.62469,5.24871 -5.14269,0.069 -5.78808,-0.1541 -6.28751,-2.17315 z M 630,515 c 1.40741,-1.40741 2,-3.33333 2,-6.5 0,-5.20046 -2.52318,-8.5 -6.5,-8.5 -2.47059,0 -2.5,0.1 -2.5,8.5 0,8.4 0.0294,8.5 2.5,8.5 1.375,0 3.4,-0.9 4.5,-2 z m 21.4407,8.70607 c -0.27309,-0.71167 -0.37147,-8.02417 -0.21861,-16.25 L 651.5,492.5 h 10 10 l 0.31037,3.75 c 0.34138,4.12481 0.15968,4.19964 -9.1407,3.76462 -3.48042,-0.16279 -3.80016,0.0339 -3.5,2.15311 0.29141,2.05748 0.89421,2.3424 5.11631,2.41825 5.46571,0.0982 7.02512,1.18135 6.54868,4.54868 -0.30161,2.13176 -0.90248,2.39496 -6.08466,2.66524 -5.35383,0.27924 -5.75,0.46872 -5.75,2.75 0,2.34425 0.27578,2.4501 6.38337,2.4501 5.7015,0 6.44375,0.23091 6.94866,2.16167 0.31091,1.18892 0.12256,2.98892 -0.41855,4 -0.84897,1.58631 -2.28569,1.83833 -10.48005,1.83833 -6.84643,0 -9.63475,-0.36105 -9.99273,-1.29393 z m 55.12673,-0.65241 c -4.40647,-2.90477 -5.49279,-5.72332 -5.53199,-14.35332 -0.0582,-12.81635 4.02344,-17.35776 14.79757,-16.46428 4.42117,0.36664 5.9636,0.98873 7.82929,3.15773 4.62576,5.37777 4.3274,10.60621 -0.60524,10.60621 -2.30014,0 -3.35516,-0.67578 -4.49439,-2.87882 -0.81879,-1.58335 -2.21294,-3.15674 -3.09813,-3.49641 -1.97833,-0.75916 -5.01539,0.76238 -5.84689,2.92924 -1.09196,2.84561 -0.65867,11.00763 0.68166,12.84065 2.00444,2.74123 6.86871,1.77018 8.5253,-1.7019 1.1134,-2.33359 1.87392,-2.75541 4.50739,-2.5 3.81794,0.37027 4.60062,3.10308 2.21175,7.72263 -3.06534,5.92772 -12.98137,8.09017 -18.97632,4.13827 z m 29.6631,1.10998 c -0.99177,-0.62948 -0.47804,-3.96215 2.34842,-15.23469 1.98984,-7.93592 4.0787,-14.99145 4.64192,-15.67895 1.1027,-1.34604 8.53953,-1.69164 10.4297,-0.48469 1.17106,0.74777 2.38363,4.53836 6.70293,20.95384 2.0026,7.61089 2.19295,9.41237 1.09118,10.32676 -2.36482,1.96263 -5.84663,0.66513 -7.44468,-2.77427 -1.34249,-2.88936 -1.94627,-3.23063 -5.75,-3.25 -3.77439,-0.0192 -4.25,0.23575 -4.25,2.27836 0,4.00219 -4.23393,6.10766 -7.76947,3.86364 z m 13.7516,-17.74286 c -0.93365,-4.13972 -1.97595,-5.62156 -1.99578,-2.83745 -0.008,1.05417 -0.285,2.92917 -0.61664,4.16667 -0.479,1.78742 -0.18946,2.25 1.40835,2.25 1.79082,0 1.92282,-0.39238 1.20407,-3.57922 z M 773.25,524.3595 c -0.9231,-0.38856 -1.25,-4.55298 -1.25,-15.92378 0,-15.31934 0.0119,-15.40061 2.34532,-15.98625 3.79909,-0.95351 9.88961,-0.0722 10.71589,1.55053 0.42006,0.825 1.36564,4.2 2.10127,7.5 l 1.33752,6 0.29365,-7.2419 c 0.2735,-6.74521 0.46196,-7.28415 2.74776,-7.85785 5.35593,-1.34425 5.53314,-0.79142 5.23409,16.32815 L 796.5,524.5 l -3.90468,0.31959 c -7.20551,0.58975 -8.33071,-0.18331 -9.56406,-6.57092 -2.09795,-10.8654 -2.47051,-11.14345 -3.01292,-2.24867 -0.49978,8.1956 -0.60787,8.50691 -3.01834,8.69283 -1.375,0.10606 -3.0625,-0.0439 -3.75,-0.33333 z m 43.30074,-0.27741 c -0.35033,-0.56684 -0.7276,-6.19671 -0.83838,-12.51081 l -0.20141,-11.48018 -4.00547,-0.29555 C 807.65075,499.51112 807.5,499.36827 807.5,496 v -3.5 l 11.60228,-0.28046 c 9.53073,-0.23038 11.83345,-0.002 12.89702,1.27962 0.99468,1.19851 1.03388,2.1326 0.16916,4.03045 C 831.28435,499.47002 830.29401,500 827.55222,500 h -3.49066 l -0.28078,12.25 -0.28078,12.25 -3.15615,0.30636 c -1.73588,0.1685 -3.44279,-0.15742 -3.79311,-0.72427 z m 29.76308,-1.03232 c -1.7524,-1.06851 -3.74819,-2.97933 -4.43509,-4.24626 -1.71153,-3.15675 -1.67368,-17.94962 0.0542,-21.17817 2.72484,-5.0914 11.59396,-7.10334 18.53278,-4.20412 4.85717,2.02946 6.53559,5.95804 6.52771,15.27912 -0.007,8.44509 -1.65796,12.43569 -6.18317,14.9468 -3.50411,1.94448 -10.82227,1.64292 -14.49642,-0.59737 z m 11.651,-7.98403 C 859.8113,511.61556 859.23656,503.23656 857,501 c -2.46096,-2.46096 -3.18242,-2.48262 -6.02491,-0.18092 -1.81844,1.47249 -2.2618,2.87998 -2.32695,7.38707 -0.0476,3.29305 0.46644,6.22698 1.25813,7.18091 1.88355,2.26955 6.77637,2.07445 8.05855,-0.32132 z M 652.0964,484.79227 c -3.37517,-1.81463 -6.12122,-5.82824 -6.37815,-9.32227 -0.17628,-2.39725 0.2144,-3.02961 2.03175,-3.28854 2.66775,-0.38008 2.78093,-0.9373 0.66525,-3.2751 -0.87161,-0.96312 -1.8223,-3.52222 -2.11264,-5.6869 -0.4485,-3.34378 -0.0973,-4.40016 2.33475,-7.02323 2.84271,-3.06596 5.32712,-3.72019 12.68956,-3.3416 4.22278,0.21715 8.67308,5.12688 8.67308,9.56845 0,3.48561 -0.60394,4.03504 -4,3.63893 -0.825,-0.0962 -0.15,0.9328 1.5,2.28672 2.53695,2.08173 3,3.16739 3,7.03375 0,6.49697 -3.42223,9.80296 -10.68507,10.32214 -3.15655,0.22564 -6.29102,-0.14486 -7.71853,-0.91235 z m 9.70608,-8.97842 c 0.22969,-1.21188 -0.75234,-1.9838 -3.49145,-2.74442 -2.09607,-0.58205 -4.13441,-1.06079 -4.52965,-1.06385 -0.84753,-0.007 0.0969,2.9375 1.53826,4.79498 1.39751,1.80102 6.08983,1.08684 6.48284,-0.98671 z M 660,462.61663 c 0,-1.61167 -3.73242,-2.85861 -4.55802,-1.52275 C 655.13397,461.59225 655.38508,462 656,462 c 0.61492,0 0.83992,0.45 0.5,1 -0.33992,0.55 0.30852,1 1.44098,1 1.13246,0 2.05902,-0.62252 2.05902,-1.38337 z m 59.19809,21.7706 c -5.35616,-2.73707 -6.3009,-5.76238 -5.97973,-19.14875 L 713.5,453.5 h 3.5 3.5 l 0.5,11 c 0.275,6.05 0.86406,11.5625 1.30902,12.25 0.44496,0.6875 2.1059,1.25 3.69098,1.25 1.58508,0 3.24602,-0.5625 3.69098,-1.25 0.44496,-0.6875 1.03402,-6.2 1.30902,-12.25 0.48835,-10.74376 0.55693,-11.00804 2.94397,-11.34497 C 737.96836,452.58698 739,455.26707 739,466.29 c 0,14.54293 -2.31679,18.3245 -11.82635,19.30343 -3.21205,0.33066 -5.70627,-0.0466 -7.97556,-1.2062 z m 94.26635,0.93514 c -4.5012,-0.89616 -7.43583,-4.58637 -8.55695,-10.76012 -1.58781,-8.74366 -0.45389,-14.31077 3.71582,-18.24332 4.43741,-4.18502 9.10805,-5.07514 14.94112,-2.84747 6.1267,2.3398 7.43557,5.21485 7.43557,16.33286 0,8.07425 -0.22931,9.15106 -2.46169,11.55984 -3.82102,4.12295 -8.31683,5.30349 -15.07387,3.95821 z M 821.8,476.8 c 0.67645,-0.67645 1.2,-3.91746 1.2,-7.42857 C 823,462.75808 821.52846,460 818,460 c -3.52846,0 -5,2.75808 -5,9.37143 0,6.84037 1.03621,8.62857 5,8.62857 1.43,0 3.14,-0.54 3.8,-1.2 z m -206.34659,6.9392 c -0.28094,-0.73215 -0.3854,-7.83548 -0.23211,-15.78519 L 615.5,453.5 l 10.22224,-0.28468 c 10.20355,-0.28415 10.22341,-0.28004 10.85785,2.24777 1.14728,4.57112 0.0237,5.53691 -6.44172,5.53691 -5.4921,0 -7.13837,0.81453 -7.13837,3.53188 0,0.20257 2.5875,0.50327 5.75,0.66822 l 5.75,0.2999 0.31037,3.75 0.31036,3.75 h -6.06036 c -5.3937,0 -6.06037,0.22001 -6.06037,2 0,1.77315 0.66667,2 5.87756,2 6.45557,0 8.49656,1.33382 7.9492,5.19496 -0.31385,2.21394 -0.73255,2.31631 -10.59464,2.59022 -7.831,0.2175 -10.38912,-0.0308 -10.77871,-1.04598 z M 687,473.11786 V 461.115 l -4.25,-0.3075 C 678.61809,460.50854 678.5,460.40275 678.5,457 v -3.5 h 12 12 v 3.5 c 0,3.31725 -0.19418,3.51611 -3.71877,3.8085 l -3.71877,0.30851 -0.28123,11.69149 L 694.5,484.5 l -3.75,0.31037 -3.75,0.31036 z m 63.60699,10.30035 C 750.27314,482.54823 750,476.06003 750,469 c 0,-7.06003 0.27314,-13.54823 0.60699,-14.41821 0.48044,-1.25202 2.20502,-1.58179 8.27215,-1.58179 7.01985,0 7.96775,0.24941 11.25921,2.96251 2.93297,2.4176 3.70593,3.84311 4.20233,7.75 0.33456,2.63312 0.23409,7.45607 -0.22327,10.71766 -1.21023,8.63063 -3.90333,10.55824 -14.76042,10.56486 -6.50598,0.004 -8.26504,-0.31302 -8.75,-1.57682 z M 765,476 c 1.42913,-1.42913 2,-3.33333 2,-6.67126 C 767,463.78959 764.93847,461 760.84501,461 H 758 v 7.83333 c 0,4.30834 0.3,8.13334 0.66667,8.5 1.29022,1.29023 4.35499,0.64501 6.33333,-1.33333 z m 21.22461,-6.75 0.27539,-15.75 2.89149,-0.33008 c 1.64233,-0.18747 3.25577,0.24454 3.73469,1 0.96057,1.51523 1.19159,26.8384 0.26683,29.24829 C 793.00332,484.43373 791.56227,485 789.36762,485 h -3.41841 z M 616,436.5 v -2.50775 l 125.25,0.25387 c 124.49871,0.25236 125.25,0.26588 125.25,2.25388 0,1.988 -0.75129,2.00152 -125.25,2.25388 L 616,439.00775 Z"
                            />
                        </g>
                    </svg>
                </div>

                <div className="nav-right" style={{ display: 'flex', alignItems: 'center', cursor: "url('/assets/Cursor SVG/cursor-pointer.svg') 12 12, pointer" }}>
                    {/* Future Management Login Link */}
                    <button
                        type="button"
                        onClick={() => alert("✦ Próximamente: Panel de Gestión para Alumnos y Docentes. Aquí podrás consultar tus clases, horarios y reservas.")}
                        className="nav-login-btn"
                    >
                        ingresar ✦
                    </button>

                    <div className="nav-hover-trigger">
                        <div className="logo-whatsapp">
                            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 25 27" fill="none" className="nav-bar__whatsapp-svg">
                                <path fillRule="evenodd" clipRule="evenodd" d="M11.601 0.986335C11.8021 1.01421 11.8112 1.04366 12.0483 1.04591C12.4513 1.04943 12.8582 1.03181 13.2602 1.04591C14.7297 1.09749 16.3092 1.56281 17.684 2.0713C18.1173 2.2315 18.4074 2.52491 18.7836 2.75782C18.9541 2.86323 19.1764 2.93811 19.3335 3.03712C19.5277 3.15943 19.7215 3.30714 19.9233 3.43555C20.3796 3.7252 20.7523 4.04895 21.1381 4.42383C21.197 4.48126 21.2369 4.59395 21.2729 4.62403C21.314 4.65863 21.388 4.65528 21.4399 4.6963C21.7068 4.90722 22.4207 5.74735 22.6147 6.04298C22.7185 6.20149 22.7985 6.47832 22.9067 6.61329C23.0415 6.7815 23.1644 6.86231 23.2963 7.08692C23.7885 7.92434 24.1902 8.84837 24.4702 9.7793C24.6279 10.304 24.8111 10.9219 24.8608 11.4668C24.9707 12.6708 25.0812 13.7784 24.9155 14.9785C24.8495 15.4578 24.7632 15.9691 24.6469 16.4365C24.4028 17.4173 23.9978 18.3669 23.5952 19.3125L23.5942 19.3154C23.2319 20.1653 22.4331 20.9908 21.8686 21.71C21.6788 21.9518 21.5246 22.1892 21.2797 22.3965C21.0348 22.6037 20.7282 22.768 20.4858 22.9746C20.3515 23.0889 20.2324 23.2615 20.0844 23.3711C19.9297 23.4854 19.7093 23.5536 19.5795 23.6641C18.8674 24.2709 18.4307 24.4852 17.5708 24.8457C16.3894 25.341 15.3983 25.5527 14.143 25.8154C14.0198 25.8414 13.6705 25.8663 13.5473 25.8525C12.9146 25.7827 12.2271 25.9044 11.5727 25.8545C10.0414 25.7376 8.57578 25.2528 7.1401 24.7734C7.00809 24.7291 6.84411 24.5744 6.72701 24.5498C6.36124 24.4742 5.86748 24.7318 5.5151 24.8535C4.11582 25.337 2.69086 25.7679 1.29732 26.2774C1.16321 26.3264 1.01916 26.4488 0.862752 26.4805C0.562812 26.5413 0.382276 26.4893 0.175252 26.2725C-0.0110214 26.0774 -0.0238393 25.8442 0.0414625 25.5899C0.195974 24.988 0.457528 24.3357 0.623494 23.7432C0.689129 23.509 0.689327 23.2415 0.768025 22.9912C0.86868 22.6711 1.01713 22.3593 1.10885 22.0225C1.25986 21.4672 1.50066 20.9638 1.61568 20.3877C1.66507 20.1397 1.73727 19.8129 1.65474 19.5703C1.54703 19.2542 1.22105 18.8061 1.07857 18.4512C0.98014 18.2061 0.934053 17.924 0.84615 17.6924C0.795172 17.5578 0.685305 17.446 0.623494 17.3076C0.333338 16.6573 0.234002 15.75 0.137166 15.044C0.0291742 14.2597 -0.0144194 13.51 0.00435316 12.7207C0.00976743 12.4965 0.125735 12.263 0.156697 12.0391C0.225199 11.5469 0.215443 11.048 0.327595 10.5459C0.427657 10.0991 0.607537 9.65975 0.740681 9.23341C1.04177 8.26936 1.59197 7.3249 2.13326 6.47266C2.68319 5.60691 3.57311 4.75118 4.3276 4.06934C4.65535 3.77309 4.99265 3.53295 5.33345 3.25684C5.60926 3.03334 5.96284 2.93518 6.23677 2.75782C6.99243 2.26894 7.82882 1.80324 8.70553 1.52735C9.27166 1.34921 11.0774 0.914319 11.601 0.986335ZM8.61275 6.26563C8.24195 6.2935 7.52111 6.42855 7.19381 6.59864C7.0884 6.6534 7.03981 6.75373 6.9526 6.80469C6.77895 6.90626 6.5672 6.92775 6.35787 7.0713C5.53363 7.63716 5.10203 9.42643 5.26802 10.3643C5.304 10.5685 5.34605 10.781 5.38521 10.9824C5.4843 11.4925 5.65625 11.8143 5.77095 12.292C5.86034 12.6635 6.20472 13.0539 6.33052 13.4258C8.20336 16.9242 11.6057 19.8244 15.6147 20.3848C16.7183 20.42 17.5983 20.0958 18.5063 19.5127C18.9765 19.211 19.0117 18.9824 19.1938 18.5078C19.2868 18.2656 19.5158 18.014 19.5639 17.7266C19.5849 17.6004 19.5657 17.4844 19.5854 17.3643C19.6052 17.2441 19.6944 17.1274 19.7231 16.9902C19.7846 16.6955 19.8101 16.284 19.5297 16.0918C19.3912 15.9972 19.1379 15.9595 19.0063 15.8828C18.956 15.8537 18.9069 15.7462 18.8461 15.6914C18.5871 15.4585 18.1002 15.3976 17.7778 15.2607C17.3352 15.0726 16.4148 14.5509 15.9633 14.5606C15.9382 14.5622 15.5716 14.6637 15.5424 14.6758C15.3846 14.7418 15.0675 15.2811 14.976 15.4502C14.8888 15.611 14.7512 16.0087 14.6655 16.1143C14.3396 16.5154 13.5792 16.4394 13.1704 16.2139C12.3996 15.7887 11.4294 14.9649 10.8569 14.3145C10.5344 13.9479 9.89438 13.3129 9.76314 12.8535C9.62042 12.3534 9.57275 11.9847 9.94869 11.5781C10.159 11.351 10.6709 10.903 10.7944 10.6367C10.8861 10.4394 10.8788 10.1244 10.7983 9.92481C10.4411 9.04176 10.0609 8.17693 9.69478 7.28907C9.64899 7.17828 9.63771 7.05901 9.58931 6.94727C9.51318 6.77179 9.28563 6.52143 9.13717 6.41016C9.00243 6.30927 8.7781 6.25318 8.61275 6.26563Z" fill="currentColor"></path>
                            </svg>
                        </div>

                        {/* Pop-out Box for Right Side */}
                        <div className="nav-popout nav-wa-box">
                            <div className="nav-popout-inner">
                                <img src="/assets/wa_qr_code.png" className="nav-wa-qr" alt="WhatsApp QR Code" />
                                <h4 className="nav-wa-title">escribinos por whatsapp</h4>
                                <p className="nav-wa-desc">Escaneá el código o escribinos al <strong>221 571-4403</strong> para consultar cupos y empezar a cantar.</p>
                                <a href="https://wa.me/5492215714403?text=Hola%20Flor!%20Quiero%20consultar%20por%20las%20clases%20en%20el%20estudio" target="_blank" rel="noopener noreferrer" className="nav-wa-link">
                                    <span className="nav-wa-link-text">Abrir chat de WhatsApp</span>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 169 10" fill="none" className="draw-btn__svg nav-wa-link-svg">
                                        <path d="M1 6.5661C56.3941 3.06082 112.187 1.20095 168 0.999878" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.25" />
                                        <path d="M32.1313 8.63371C68.2147 6.92799 104.462 6.13378 140.695 6.25107" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.25" />
                                    </svg>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>
        </>
    );
}
