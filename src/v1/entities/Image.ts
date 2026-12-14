import { Listing } from "@src/v1/entities/Listing";
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from "typeorm";
/**
 * Image entity storing URLs linked to a listing.
 * Used to render listing photos in search and detail views.
 */
@Entity("images")
export class Image {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column()
	url: string;

	@Column()
	listingId: string;

	@ManyToOne(() => Listing, (listing) => listing.images, { onDelete: "CASCADE" })
	@JoinColumn({ name: "listingId" })
	listing: Listing;
}
