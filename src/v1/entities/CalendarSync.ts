import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from "typeorm";
import { Listing } from "./Listing";

export enum PlatformName {
    AIRBNB = "Airbnb",
    BOOKING_COM = "Booking.com",
    VRBO = "Vrbo",
    OTHER = "Other"
}

@Entity("calendar_sync")
export class CalendarSync {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column()
    icalUrl: string;

    @Column({
        type: "enum",
        enum: PlatformName,
        default: PlatformName.OTHER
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
