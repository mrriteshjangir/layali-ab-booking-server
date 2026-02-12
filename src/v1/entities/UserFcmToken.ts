import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from "typeorm";
import { User } from "./User";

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

    // Virtual field for _id
    get _id(): string {
        return this.id;
    }

    toJSON() {
        return {
            ...this,
            _id: this.id
        };
    }
}
