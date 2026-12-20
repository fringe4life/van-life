import type { GenericSchema, InferOutput } from "valibot";
import { safeParse } from "valibot";

export function parseBrand<TSchema extends GenericSchema>(
  schema: TSchema,
  value: unknown
): InferOutput<TSchema> | undefined {
  const result = safeParse(schema, value);

  return result.success ? result.output : undefined;
}

export function parseBrandOrThrow<TSchema extends GenericSchema>(
  schema: TSchema,
  value: unknown,
  message = "Invalid branded value"
): InferOutput<TSchema> {
  const parsed = parseBrand(schema, value);

  if (parsed === undefined) {
    throw new Error(message);
  }

  return parsed;
}
