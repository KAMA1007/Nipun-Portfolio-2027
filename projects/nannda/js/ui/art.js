/** Original placeholder drawings, used until real photos replace the example.com URLs. */
const svg = (body) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 120"><rect width="96" height="120" fill="#f0e4ea"/>${body}</svg>`);
export const ART = {
  'Curtains': svg('<path fill="#6d1f4b" d="M14 18h32c-2 30-8 46-22 56l6 32H14zM82 18H50c2 30 8 46 22 56l-6 32h16z"/><path stroke="#d99a1e" stroke-width="4" d="M8 16h80"/>'),
  'Blouses & Sarees': svg('<path fill="#6d1f4b" d="M30 30l12-6q6 12 12 0l12 6 16 22-12 8-6-8v34H32V52l-6 8-12-8z"/><path stroke="#d99a1e" stroke-width="4" d="M32 80h32"/>'),
  'Frocks & Sets': svg('<path fill="#6d1f4b" d="M36 20q12 14 24 0l-4 34 22 50H18l22-50z"/><path stroke="#d99a1e" stroke-width="4" d="M40 54h16"/>'),
};
