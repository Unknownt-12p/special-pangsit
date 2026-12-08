import { revalidatePath, updateTag } from "next/cache";
import type { ZodError } from "zod";

export function revalidatePublicTags(...tags: string[]) {
  for (const tag of tags) {
    updateTag(tag);
  }
  revalidatePath("/");
}

export function formatZodErrors(error: ZodError): Record<string, string[]> {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_form";
    if (!fieldErrors[key]) {
      fieldErrors[key] = [];
    }
    fieldErrors[key].push(issue.message);
  }
  return fieldErrors;
}
