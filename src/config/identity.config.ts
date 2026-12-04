/**
 * Hand-written identity panel content. Edit directly.
 * `photos` drives the badge/card face. With two or more entries and
 * `photoLoop: true`, the card crossfades between them (e.g. illustrated
 * avatar -> real face). Each photo has its own crop so heads of different
 * sizes line up in the circular frame:
 *   - anchorY: 0 = crop from top of the image, 1 = from bottom
 *   - zoom:    1 = fit the shorter side, >1 = zoom in tighter on the face
 * Tune anchorY/zoom per photo by eye until the face sits centered.
 *
 * public/naman.jpg is a square crop of the full photo (the circle crops with
 * object-fit: cover, so pre-crop new photos to a square around the face).
 */
export const IDENTITY = {
  name: "Naman Sharma",
  title: "CSE Student · Web Developer · Java & Python",
  tagline: "B.Tech CSE @ SRM University — learning DSA, working with APIs, and building with the MERN stack.",
  hasPhoto: true,
  photos: [
    { src: "/avatar.svg", name: "NS", anchorY: 0.0, zoom: 1.0 },
    { src: "/naman.jpg", name: "Naman Sharma", anchorY: 0.0, zoom: 1.0 },
  ],
  // Avatar circle crossfade timing: each photo holds this long, then dissolves
  // into the next over photoFadeMs. ~5s hold reads as slow and calm while still
  // visibly switching on any normal visit.
  photoHoldMs: 5000,
  photoFadeMs: 1200,
  photoLoop: true,
};
