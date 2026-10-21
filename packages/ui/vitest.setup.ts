import '@testing-library/jest-dom/vitest';

// jsdom не вміє прокручувати — заглушка, щоб компоненти зі списками працювали в тестах.
Element.prototype.scrollIntoView ??= () => {};
