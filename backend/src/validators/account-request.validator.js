import { z } from "zod";

export const getAccountRequestSchema = z.object({
  id: z.uuid(),
});

export const approveAccountRequestSchema = z.object({
  id: z.uuid(),
});
