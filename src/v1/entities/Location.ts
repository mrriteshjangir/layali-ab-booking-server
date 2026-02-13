import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { Listing } from "./Listing";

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

    @Column({
        type: "point",
        spatialFeatureType: "Point",
        srid: 4326,
        nullable: true,
        select: false,
    })
    geom: string; 

    @OneToMany(() => Listing, (listing) => listing.location)
    listings: Listing[];
}
