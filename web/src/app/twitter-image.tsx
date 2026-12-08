/**
 * The same card for Twitter/X.
 *
 * Needed as its own file: `twitter:image` does not fall back to the Open Graph
 * image in Next's metadata output, and `summary_large_image` without an image
 * renders as a bare link.
 */
export { default, alt, size, contentType } from './opengraph-image';
