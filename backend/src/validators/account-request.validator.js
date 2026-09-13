import { z } from "zod";

export const getAccountRequestSchema = z.object({
  id: z.uuid(),
});
