import { Listing } from "@src/v1/entities/listing";
import { Entity, PrimaryGeneratedColumn, Column, ManyToMany } from "typeorm";

/**
 * Amenity entity representing features available on a listing.
 * Many-to-many relation with listings via listing_amenities join table.
 */
@Entity("amenities")
export class Amenity {
	@PrimaryGeneratedColumn("increment")
	id: number;

	@Column()
	name: string;

	@Column({ nullable: true })
	category: string;

	@Column({ nullable: true })
	icon: string;

	@ManyToMany(() => Listing, (listing) => listing.amenities)
	listings: Listing[];
}
