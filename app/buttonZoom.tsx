import gsap from 'gsap';

const buttonZoom = (e: React.MouseEvent<HTMLButtonElement>) => {
  gsap.to(e.currentTarget, {
    scale: 1.1,
    duration: 0.4,
    ease: 'back.out(2)', // Gives it that "pop"
    overwrite: 'auto', // Important: tells GSAP to handle conflicting animations
  });
};

const buttonUnzoom = (e: React.MouseEvent<HTMLButtonElement>) => {
  gsap.to(e.currentTarget, {
    scale: 1,
    duration: 0.4,
    ease: 'power2.out',
    overwrite: 'auto', // Important: tells GSAP to handle conflicting animations
  });
};

export { buttonZoom, buttonUnzoom };
