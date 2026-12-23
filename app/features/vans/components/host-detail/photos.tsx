import { Form } from "react-router";
import { css } from "styled-system/css/css";
import { grid, hstack } from "styled-system/patterns";
import { FormError } from "~/components/form/form-error";
import { Image } from "~/components/image/image";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { photoUrl } from "~/features/vans/photo-url";
import { MAX_PHOTOS } from "~/features/vans/photos-constants";
import type { VanProps } from "~/features/vans/types";

function Photos({
  formError,
  van,
}: VanProps & {
  formError?: string;
}) {
  const canAdd = van.photoKeys.length < MAX_PHOTOS;

  return (
    <div className={grid({ gap: "4" })}>
      <FormError message={formError} />
      <ul
        className={grid({
          gap: "4",
          gridTemplateColumns: "repeat(auto-fill, minmax(8rem, 1fr))",
        })}
      >
        {van.photoKeys.map((key, index) => {
          const label = index === 0 ? "Cover" : `Photo ${index + 1}`;
          const thumb = photoUrl(key, 400);
          return (
            <li key={key}>
              <Image
                alt={`${van.name}, ${label}`}
                className={css({ aspectRatio: "square", borderRadius: "md" })}
                height="400"
                src={thumb}
                width="400"
              />
              <p
                className={css({ fontWeight: "medium", marginBlockStart: "2" })}
              >
                {label}
              </p>
              <div className={hstack({ gap: "2", marginBlockStart: "2" })}>
                {index === 0 ? null : (
                  <>
                    <Form method="post">
                      <input name="intent" type="hidden" value="make-cover" />
                      <input name="key" type="hidden" value={key} />
                      <Button size="sm" type="submit">
                        Make cover
                      </Button>
                    </Form>
                    <Form method="post">
                      <input name="intent" type="hidden" value="remove" />
                      <input name="key" type="hidden" value={key} />
                      <Button size="sm" type="submit" variant="destructive">
                        Remove
                      </Button>
                    </Form>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {canAdd ? (
        <Form
          className={grid({ gap: "2", maxInlineSize: "sm" })}
          encType="multipart/form-data"
          method="post"
        >
          <input name="intent" type="hidden" value="add" />
          <label className={css({ fontWeight: "medium" })} htmlFor="add-photo">
            {`Photo ${van.photoKeys.length + 1}`}
          </label>
          <Input
            accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
            id="add-photo"
            name="photo"
            required
            type="file"
          />
          <Button type="submit">Add photograph</Button>
        </Form>
      ) : (
        <p className={css({ color: "muted.foreground" })}>
          This van already has four photographs.
        </p>
      )}
    </div>
  );
}

export { Photos };
