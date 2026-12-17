export const getThemeForHour = (hour) => (hour >= 6 && hour < 18 ? 'light' : 'dark');

export const getNextThemeChange = (now) => {
    const nextChange = new Date(now);
    const hour = now.getHours();

    if (hour < 6) {
        nextChange.setHours(6, 0, 0, 0);
    } else if (hour < 18) {
        nextChange.setHours(18, 0, 0, 0);
    } else {
        nextChange.setDate(nextChange.getDate() + 1);
        nextChange.setHours(6, 0, 0, 0);
    }

    return nextChange;
};
