import { Photos } from "~/features/vans/components/host-detail/photos";
import { authContext } from "~/middleware/contexts/auth";
import { dbContext } from "~/middleware/contexts/db";
import { badRequest } from "~/utils/errors/bad-request";
import { notFound } from "~/utils/errors/not-found";
import type { Route } from "./+types/photos";
import { getHostVanDetailLoaderData } from "./host-van-detail-matches";

export const action = async ({
  request,
  context,
  params,
}: Route.ActionArgs) => {
  const [
    { getHostVanBySlug },
    { addHostVanPhoto, makeHostVanCover, removeHostVanPhoto },
    { PhotoError, readPhotoForm },
    { parseVanSlug },
    { parsePhotoKey },
  ] = await Promise.all([
    import("~/features/vans/dal/host-van.server"),
    import("~/features/vans/services/host-vans.server"),
    import("~/features/vans/photos.server"),
    import("~/dal/guards/van-slug"),
    import("~/dal/guards/photo-key"),
  ]);

  const user = context.get(authContext);
  const db = context.get(dbContext);
  const vanSlug = parseVanSlug(params.vanSlug ?? "");
  if (!vanSlug) {
    notFound("Van not found");
  }

  const van = await getHostVanBySlug(db, user.id, vanSlug);
  if (!van) {
    notFound("Van not found");
  }

  const formData = await readPhotoForm(request);
  const intent = String(formData.get("intent") ?? "");

  try {
    if (intent === "add") {
      const file = formData.get("photo");
      if (!(file instanceof File) || file.size === 0) {
        return badRequest({
          formError: "Choose a photograph to add",
          ok: false,
        });
      }
      await addHostVanPhoto(db, user.id, van.id, van.photoKeys, file);
      return { ok: true };
    }

    if (intent === "make-cover" || intent === "remove") {
      const key = parsePhotoKey(String(formData.get("key") ?? ""));
      if (!key) {
        return badRequest({ formError: "Photograph not found", ok: false });
      }
      const update =
        intent === "make-cover" ? makeHostVanCover : removeHostVanPhoto;
      await update(db, user.id, van.id, van.photoKeys, key);
      return { ok: true };
    }
  } catch (error) {
    return badRequest({
      formError:
        error instanceof PhotoError
          ? error.message
          : "Something went wrong please try again later",
      ok: false,
    });
  }

  return badRequest({ formError: "Unknown photo action", ok: false });
};

export default function HostVanPhotos({
  actionData,
  matches,
}: Route.ComponentProps) {
  const { van } = getHostVanDetailLoaderData(matches);
  const formError =
    actionData && "formError" in actionData ? actionData.formError : undefined;

  return <Photos formError={formError} van={van} />;
}
