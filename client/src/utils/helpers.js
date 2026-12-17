export const motivationalQuotes = [
    "You are not preparing for a job. You are preparing to lead.",
    "Discipline today. Authority tomorrow.",
    "Collectors are built in silence.",
    "The district is waiting for its next guardian.",
    "Every page you turn brings you closer to that red beacon.",
    "LBSNAA is not a dream. It's your destination.",
    "The nation needs leaders who burn the midnight oil.",
    "Your consistency today writes tomorrow's gazette notification.",
    "While others scroll, you study. That's the difference.",
    "IFS isn't just an exam. It's a responsibility you're training for.",
    "Mussoorie is cold, but your determination is fire.",
    "Study like the nation depends on you. Because one day, it will.",
    "Every mock test is a battle. Every revision is strategy.",
    "The chair doesn't find you. You earn it.",
    "You are one answer away from changing millions of lives.",
    "Today's sacrifice is tomorrow's gazette notification.",
    "The pen that writes your answers will sign orders tomorrow.",
    "Sleep is temporary. The IFS tag is permanent.",
    "Every paragraph you read is a brick in your empire.",
    "Future administrators don't take breaks. They take power naps."
];

export const celebrationMessages = [
    { emoji: "🏆", message: "Another day conquered. The chair is waiting." },
    { emoji: "🔥", message: "You didn't study. You dominated." },
    { emoji: "👑", message: "Future IFS officer behavior detected." },
    { emoji: "⭐", message: "IFS mindset activated. See you at LBSNAA." },
    { emoji: "💎", message: "Discipline level: District Collector." },
    { emoji: "🎯", message: "Mission accomplished. Nation is proud." },
    { emoji: "🦁", message: "Roared through every task today. Unstoppable." },
    { emoji: "📜", message: "Today's gazette: All tasks cleared by a future officer." }
];

export const getRandomQuote = () => {
    return motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)];
};

export const getRandomCelebration = () => {
    return celebrationMessages[Math.floor(Math.random() * celebrationMessages.length)];
};

export const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return { message: "Good Morning, Future Collector", emoji: "☀️" };
    if (hour < 18) return { message: "Good Afternoon, Nation Builder", emoji: "🌤️" };
    return { message: "Good Evening, Administrator in Making", emoji: "🌙" };
};

export const formatTime = (ms) => {
    const totalSeconds = Math.max(0, Math.floor(ms / 1000));
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return {
        hours: String(hours).padStart(2, '0'),
        minutes: String(minutes).padStart(2, '0'),
        seconds: String(seconds).padStart(2, '0'),
        display: `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
    };
};

export const getCountdown = (targetDate) => {
    const now = new Date().getTime();
    const target = new Date(targetDate).getTime();
    const diff = target - now;

    if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    return { days, hours, minutes, seconds, expired: false };
};

export const subjectColors = {
    'Polity': { bg: '#1a1a4e', border: '#4a4aff', text: '#8888ff' },
    'History': { bg: '#3d1a1a', border: '#ff4a4a', text: '#ff8888' },
    'Geography': { bg: '#1a3d1a', border: '#4aff4a', text: '#88ff88' },
    'Current Affairs': { bg: '#3d3d1a', border: '#ffff4a', text: '#ffff88' },
    'Ethics': { bg: '#3d1a3d', border: '#ff4aff', text: '#ff88ff' },
    'CSAT': { bg: '#1a3d3d', border: '#4affff', text: '#88ffff' },
    'Economy': { bg: '#2d2d1a', border: '#ffbf4a', text: '#ffd488' },
    'Science': { bg: '#1a2d3d', border: '#4abfff', text: '#88d4ff' },
    'Essay': { bg: '#2d1a2d', border: '#bf4aff', text: '#d488ff' },
    'Optional': { bg: '#1a2d2d', border: '#4affbf', text: '#88ffd4' }
};
