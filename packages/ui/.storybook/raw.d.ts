// Vite `?raw` — вміст файлу рядком (USAGE.md для сторінок Docs).
declare module '*.md?raw' {
  const content: string;
  export default content;
}
