import { getRandomCelebration } from '../utils/helpers';
import { useEffect } from 'react';
import confetti from 'canvas-confetti';

const CelebrationModal = ({ onClose }) => {
    const celebration = getRandomCelebration();

    useEffect(() => {
        // Fire confetti burst
        const duration = 3000;
        const end = Date.now() + duration;

        const frame = () => {
            confetti({
                particleCount: 3,
                angle: 60,
                spread: 55,
                origin: { x: 0 },
                colors: ['#4A63D9', '#8EA2FF', '#DCCBFF', '#FFFFFF']
            });
            confetti({
                particleCount: 3,
                angle: 120,
                spread: 55,
                origin: { x: 1 },
                colors: ['#4A63D9', '#8EA2FF', '#DCCBFF', '#FFFFFF']
            });

            if (Date.now() < end) {
                requestAnimationFrame(frame);
            }
        };

        frame();

        // Big burst
        confetti({
            particleCount: 150,
            spread: 100,
            origin: { y: 0.6 },
            colors: ['#4A63D9', '#8EA2FF', '#DCCBFF', '#FFFFFF']
        });
    }, []);

    return (
        <div className="celebration-overlay" onClick={onClose}>
            <div className="celebration-modal" onClick={(e) => e.stopPropagation()}>
                <div className="celebration-emoji">{celebration.emoji}</div>
                <h2>ALL TASKS COMPLETED!</h2>
                <p>{celebration.message}</p>
                <button className="celebration-close" onClick={onClose} id="celebration-close">
                    Continue Dominating →
                </button>
            </div>
        </div>
    );
};

export default CelebrationModal;
