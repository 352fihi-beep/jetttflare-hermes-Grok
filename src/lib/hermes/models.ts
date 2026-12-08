import { createServerFn } from "@tanstack/react-start";

export const modelStatus = createServerFn({ method: "POST" }).handler(async () => {
  return { grok: Boolean(process.env.XAI_API_KEY) };
});
