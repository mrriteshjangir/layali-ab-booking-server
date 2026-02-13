import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from "typeorm";
import { Listing } from "./Listing";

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
