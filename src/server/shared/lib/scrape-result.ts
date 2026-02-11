export interface ScrapedFlatData {
	price: number;
	pricePerSqm: number;
	rooms: number;
	location: string;
	area?: number;
	imageUrl?: string;
	/** ISO date string from Realt.by (e.g. createdAt). */
	listedAt?: string;
	/** True when the listing is archived on Realt.by (e.g. sold). */
	archived?: boolean;
}

export type ScrapeResult =
	| { success: true; data: ScrapedFlatData }
	| { success: false; error: string };
