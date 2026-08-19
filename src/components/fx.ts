import confetti from 'canvas-confetti';

const RED = '#FF1209';
const GOLD = '#FFC800';
const CREAM = '#FFE699';

export const burst = (x = 0.5, y = 0.6) => {
  confetti({ particleCount: 45, spread: 62, origin: { x, y }, colors: [RED, GOLD, CREAM, '#FFFFFF'], scalar: 0.9, ticks: 120 });
};

export const bigWin = () => {
  const end = Date.now() + 900;
  const frame = () => {
    confetti({ particleCount: 5, angle: 60, spread: 60, origin: { x: 0, y: 0.7 }, colors: [RED, GOLD, CREAM] });
    confetti({ particleCount: 5, angle: 120, spread: 60, origin: { x: 1, y: 0.7 }, colors: [RED, GOLD, CREAM] });
    if (Date.now() < end) requestAnimationFrame(frame);
  };
  frame();
  confetti({ particleCount: 130, spread: 100, origin: { y: 0.55 }, colors: [RED, GOLD, CREAM, '#FFFFFF'], scalar: 1.1 });
};

export const badgeRain = () => {
  confetti({ particleCount: 70, spread: 120, origin: { y: 0.35 }, colors: [GOLD, CREAM, '#FFFFFF'], shapes: ['star'], scalar: 1.2 });
};
