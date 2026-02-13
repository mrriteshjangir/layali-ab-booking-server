import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn, ManyToMany, JoinTable } from "typeorm";
import { User } from "./User";
import { Location } from "./Location";
import { ListingType, PropertyType } from "../assets/types";
import { Image } from "./Image";
import { Availability } from "./Availability";
import { CalendarSync } from "./CalendarSync";
import { Amenity } from "./Amenity";

@Entity("listings")
export class Listing {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column()
    title: string;

    @Column("text", { nullable: true })
    description: string;

    @Column({
        type: "enum",
        enum: ListingType,
        default: ListingType.ENTIRE_PLACE
    })
    listingType: ListingType;

    @Column({
        type: "enum",
        enum: PropertyType,
        default: PropertyType.APARTMENT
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
        inverseJoinColumn: { name: "amenityId", referencedColumnName: "id" }
    })
    amenities: Amenity[];
}
