import { OTP } from "@src/v1/entities/otp";
import { Listing } from "@src/v1/entities/listing";
import { UserFcmToken } from "@src/v1/entities/userFcmToken";
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from "typeorm";

/**
 * User entity representing application accounts.
 * Stores credentials, verification flags, and relations to listings and notifications.
 */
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

	@Column({ nullable: true })
	addressName: string;

	@Column({ nullable: true })
	addressStreet: string;

	@Column({ nullable: true })
	addressHouseNo: string;

	@Column({ nullable: true })
	addressExt: string;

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
}
