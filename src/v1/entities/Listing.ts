import { User } from "@src/v1/entities/user";
import { Image } from "@src/v1/entities/image";
import { Amenity } from "@src/v1/entities/amenity";
import { Location } from "@src/v1/entities/location";
import { ListingType, PropertyType } from "@src/v1/types";
import { Availability } from "@src/v1/entities/availability";
import { CalendarSync } from "@src/v1/entities/calendarSync";
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn, ManyToMany, JoinTable } from "typeorm";

/**
 * Listing entity describing a rentable property with pricing and attributes.
 * Links to host, location, images, availability ranges, calendar syncs, and amenities.
 */
@Entity("listings")
export class Listing {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column()
	title: string;

	@Column("text", { nullable: true })
	description: string;

	@Column({
		type: process.env.NODE_ENV === "test" ? "simple-enum" : "enum",
		enum: ListingType,
		default: ListingType.ENTIRE_PLACE,
	})
	listingType: ListingType;

	@Column({
		type: process.env.NODE_ENV === "test" ? "simple-enum" : "enum",
		enum: PropertyType,
		default: PropertyType.APARTMENT,
	})
	propertyType: PropertyType;

	@Column({ default: 1 })
	maxGuests: number;

	@Column({ nullable: true })
	bedrooms: number;

	@Column({ nullable: true })
	beds: number;

	@Column({ nullable: true, type: "float" })
	bathrooms: number;

	@Column({ default: false })
	petsAllowed: boolean;

	@Column({ default: false })
	smokingAllowed: boolean;

	@Column("float")
	pricePerNight: number;

	@Column("float", { default: 0 })
	cleaningFee: number;

	@CreateDateColumn()
	createdAt: Date;

	@UpdateDateColumn()
	updatedAt: Date;

	@ManyToOne(() => User, (user) => user.listings)
	@JoinColumn({ name: "userId" })
	host: User;

	@Column()
	userId: string;

	@ManyToOne(() => Location, (location) => location.listings)
	@JoinColumn({ name: "locationId" })
	location: Location;

	@Column()
	locationId: number;

	@OneToMany(() => Image, (image) => image.listing)
	images: Image[];

	@OneToMany(() => Availability, (availability) => availability.listing)
	availabilities: Availability[];

	@OneToMany(() => CalendarSync, (calendarSync) => calendarSync.listing)
	calendarSyncs: CalendarSync[];

	@ManyToMany(() => Amenity, (amenity) => amenity.listings)
	@JoinTable({
		name: "listing_amenities",
		joinColumn: { name: "listingId", referencedColumnName: "id" },
		inverseJoinColumn: { name: "amenityId", referencedColumnName: "id" },
	})
	amenities: Amenity[];
}
