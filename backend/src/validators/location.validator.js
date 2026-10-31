import { z } from "zod";

export const locationParamsSchema = z.object({
  locationId: z.uuid(),
});
