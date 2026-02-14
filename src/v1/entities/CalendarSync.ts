import { PlatformName } from "@src/v1/enum";
import { Listing } from "@src/v1/entities/listing";
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from "typeorm";

/**
 * CalendarSync entity mapping external iCal feeds to a listing.
 * Tracks platform name, iCal URL, and last sync timestamp.
 */
@Entity("calendar_sync")
export class CalendarSync {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column()
	icalUrl: string;

	@Column({
		type: process.env.NODE_ENV === "test" ? "simple-enum" : "enum",
		enum: PlatformName,
		default: PlatformName.OTHER,
	})
	platformName: PlatformName;

	@CreateDateColumn()
	lastSyncedAt: Date;

	@ManyToOne(() => Listing, (listing) => listing.calendarSyncs)
	@JoinColumn({ name: "listingId" })
	listing: Listing;

	@Column()
	listingId: string;
}
