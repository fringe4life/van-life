import { serveVanPhoto } from "../workers/serve-van-photo";

export default {
  fetch(request, env) {
    return serveVanPhoto(request, env.VAN_PHOTOS).then(
      (response) => response ?? new Response(null, { status: 404 })
    );
  },
} satisfies ExportedHandler<{ VAN_PHOTOS: R2Bucket }>;
