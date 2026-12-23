import { parsePhotoKey } from "~/dal/guards/photo-key";

const THUMBNAIL_SUFFIX = /-400\.avif$/u;

const PHOTO_HEADERS = {
  "Cache-Control": "public, max-age=31536000, immutable",
  "Content-Type": "image/avif",
  "X-Content-Type-Options": "nosniff",
} as const;

export async function serveVanPhoto(
  request: Request,
  bucket: R2Bucket
): Promise<Response | null> {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return null;
  }

  const path = new URL(request.url).pathname;
  if (!path.startsWith("/photos/")) {
    return null;
  }

  const key = path.slice("/photos/".length);
  if (!parsePhotoKey(key.replace(THUMBNAIL_SUFFIX, ".avif"))) {
    return new Response(null, { status: 404 });
  }

  const object = await bucket.get(key);
  if (!object) {
    return new Response(null, { status: 404 });
  }

  const headers = new Headers(PHOTO_HEADERS);
  if (object.httpEtag) {
    headers.set("ETag", object.httpEtag);
  }

  if (request.method === "HEAD") {
    return new Response(null, { headers, status: 200 });
  }

  return new Response(object.body, { headers });
}
