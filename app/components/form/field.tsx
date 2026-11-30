import type { ComponentProps, ReactNode } from "react";
import { useId, ViewTransition } from "react";
import { css } from "styled-system/css/css";
import { cx } from "styled-system/css/cx";
import { vstack } from "styled-system/patterns";
import type { ViewTransitionTune } from "~/components/types";
import { Label } from "~/components/ui/label";
import type { Id, Message, Prettify } from "~/types";

type FieldA11y = Prettify<
  {
    "aria-describedby"?: string;
    "aria-invalid"?: boolean;
  } & Id
>;

type FieldErrorProps = Prettify<
  {
    errorTransition?: ViewTransitionTune;
  } & Partial<Message> &
    Id
>;

const FieldError = ({ errorTransition, id, message }: FieldErrorProps) => (
  <ViewTransition {...errorTransition}>
    {message ? (
      <p
        className={css({
          color: "destructive",
          fontSize: "sm",
          fontWeight: "medium",
        })}
        id={id}
      >
        {message}
      </p>
    ) : null}
  </ViewTransition>
);

interface FieldProps {
  children: (a11y: FieldA11y) => ReactNode;
  className?: string;
  error?: string;
  errorTransition?: ViewTransitionTune;
  label: ReactNode;
  labelProps?: ComponentProps<typeof Label>;
  labelTransition?: ViewTransitionTune;
}

const Field = ({
  children,
  className,
  error,
  errorTransition,
  label,
  labelProps,
  labelTransition,
}: FieldProps) => {
  const id = useId();
  const errorId = `${id}-error`;
  const a11y: FieldA11y = {
    "aria-describedby": error ? errorId : undefined,
    "aria-invalid": error ? true : undefined,
    id,
  };
  const labeled = (
    <Label htmlFor={id} {...labelProps}>
      {label}
    </Label>
  );
  return (
    <div
      className={cx(
        vstack({
          alignItems: "stretch",
          gap: "1.5",
          justifyContent: "start",
        }),
        className
      )}
    >
      {labelTransition ? (
        <ViewTransition {...labelTransition}>{labeled}</ViewTransition>
      ) : (
        labeled
      )}
      {children(a11y)}
      <FieldError
        errorTransition={errorTransition}
        id={errorId}
        message={error}
      />
    </div>
  );
};

export { Field };
