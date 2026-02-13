import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from "typeorm";
import { OTP } from "./OTP";
import { UserFcmToken } from "./UserFcmToken";
import { Listing } from "./Listing";

@Entity("users")
export class User {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column({ nullable: true })
    name: string;

    @Column({ unique: true, nullable: true })
    email: string;

    @Column({ default: "USER" })
    role: string;

    @Column({ nullable: true })
    lastLoggedIn: Date;

    @Column({ nullable: true })
    ipAddress: string;

    @Column({ nullable: true, select: false })
    password: string;

    @Column({ nullable: true })
    profileImage: string;

    @Column({ nullable: true })
    bic: string;

    @Column({ nullable: true })
    iban: string;

    // Flattened Address Fields
    @Column({ nullable: true })
    addressFirstName: string;

    @Column({ nullable: true })
    addressStreet: string;

    @Column({ nullable: true })
    addressHouseNumber: string;

    @Column({ nullable: true })
    addressAddition: string;

    @Column({ nullable: true })
    addressZip: string;

    @Column({ default: false })
    isIdVerified: boolean;

    @Column({ default: false })
    isBankVerified: boolean;

    @Column({ default: false })
    isEmailVerified: boolean;

    @Column({ default: true })
    isActive: boolean;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @OneToMany(() => OTP, (otp) => otp.user)
    otps: OTP[];

    @OneToMany(() => UserFcmToken, (token) => token.user)
    fcmTokens: UserFcmToken[];

    @OneToMany(() => Listing, (listing) => listing.host)
    listings: Listing[];

    // Virtual field for _id
    get _id(): string {
        return this.id;
    }

    // Virtual field for address
    set address(value: any) {
        if (value) {
            this.addressFirstName = value.firstName;
            this.addressStreet = value.street;
            this.addressHouseNumber = value.houseNumber;
            this.addressAddition = value.addressAddition;
            this.addressZip = value.zip;
        }
    }

    get address(): any {
        return {
            firstName: this.addressFirstName,
            street: this.addressStreet,
            houseNumber: this.addressHouseNumber,
            addressAddition: this.addressAddition,
            zip: this.addressZip,
        };
    }

    // Custom serialization to include virtual fields and exclude flat address fields
    toJSON() {
        const { addressFirstName, addressStreet, addressHouseNumber, addressAddition, addressZip, ...rest } = this;
        return {
            ...rest,
            _id: this.id,
            address: this.address
        };
    }
}
