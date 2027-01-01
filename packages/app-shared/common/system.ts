import { z } from "zod";

interface SystemStats {
	memTotal: string;
	memUsed: string;
	memAvailable: string;
	sampledAt: string;
}

const systemStatsSchema: z.ZodType<SystemStats> = z.object({
	memTotal: z.string(),
	memUsed: z.string(),
	memAvailable: z.string(),
	sampledAt: z.string(),
});

export { systemStatsSchema };
export type { SystemStats };
