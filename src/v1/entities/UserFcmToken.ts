import { User } from "@src/v1/entities/User";
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from "typeorm";

/**
 * UserFcmToken entity storing device tokens for push notifications.
 * Helps target notifications per user across devices with activity tracking.
 */
@Entity("user_fcm_tokens")
export class UserFcmToken {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column()
	userId: string;

	@Column()
	fcmToken: string;

	@Column({ nullable: true })
	deviceType: string;

	@Column({ default: true })
	isActive: boolean;

	@CreateDateColumn()
	createdAt: Date;

	@UpdateDateColumn()
	updatedAt: Date;

	@ManyToOne(() => User, (user) => user.fcmTokens, { onDelete: "CASCADE" })
	@JoinColumn({ name: "userId" })
	user: User;
}
