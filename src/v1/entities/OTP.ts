import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from "typeorm";
import { User } from "./User";

@Entity("otps")
@Index(["otpId"])
@Index(["email", "type"])
@Index(["userId"])
export class OTP {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column({ nullable: true })
    expiryAt: Date;

    @Column({ nullable: true })
    otp: string;

    @Column({ nullable: true })
    type: string;

    @Column({ nullable: true })
    otpId: string;

    @CreateDateColumn()
    createdAt: Date;

    @Column({ default: false })
    isVerified: boolean;

    @Column({ nullable: true })
    email: string;

    @Column({ nullable: true })
    userId: string;

    @ManyToOne(() => User, (user) => user.otps, { onDelete: "CASCADE" })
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
