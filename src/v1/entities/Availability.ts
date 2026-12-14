import { Listing } from "@src/v1/entities/Listing";
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from "typeorm";

/**
 * Availability entity storing date ranges when a listing is available.
 * Used for booking window calculations and search filtering.
 */
@Entity("availability")
export class Availability {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "date" })
	startDate: string;

	@Column({ type: "date" })
	endDate: string;

	@ManyToOne(() => Listing, (listing) => listing.availabilities)
	@JoinColumn({ name: "listingId" })
	listing: Listing;

	@Column()
	listingId: string;
}
