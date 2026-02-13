import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from "typeorm";
import { Listing } from "./Listing";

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
