import { Entity, PrimaryGeneratedColumn, Column, ManyToMany } from "typeorm";
import { Listing } from "./Listing";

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
