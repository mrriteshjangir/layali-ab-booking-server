import { Listing } from "@src/v1/entities/listing";
import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";

/**
 * Location entity holding city/country and geospatial fields for listings.
 * Stores latitude/longitude and a spatial point (geom) for distance queries.
 */
@Entity("locations")
export class Location {
	@PrimaryGeneratedColumn("increment")
	id: number;

	@Column()
	city: string;

	@Column({ nullable: true })
	country: string;

	@Column("decimal", { precision: 10, scale: 8, nullable: true })
	latitude: number;

	@Column("decimal", { precision: 11, scale: 8, nullable: true })
	longitude: number;

	@Column(
		process.env.NODE_ENV === "test"
			? { type: "simple-json", nullable: true }
			: {
					type: "point",
					spatialFeatureType: "Point",
					srid: 4326,
					nullable: true,
					select: false,
				},
	)
	geom: string;

	@OneToMany(() => Listing, (listing) => listing.location)
	listings: Listing[];
}
