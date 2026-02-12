import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1730000000000 implements MigrationInterface {
    name = "InitialSchema1730000000000";

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE \`users\` (
                \`id\` varchar(36) NOT NULL,
                \`name\` varchar(255) NULL,
                \`email\` varchar(255) NULL,
                \`role\` varchar(255) NOT NULL DEFAULT 'USER',
                \`lastLoggedIn\` datetime NULL,
                \`ipAddress\` varchar(255) NULL,
                \`password\` varchar(255) NULL,
                \`profileImage\` varchar(255) NULL,
                \`bic\` varchar(255) NULL,
                \`iban\` varchar(255) NULL,
                \`addressFirstName\` varchar(255) NULL,
                \`addressStreet\` varchar(255) NULL,
                \`addressHouseNumber\` varchar(255) NULL,
                \`addressAddition\` varchar(255) NULL,
                \`addressZip\` varchar(255) NULL,
                \`isIdVerified\` tinyint NOT NULL DEFAULT 0,
                \`isBankVerified\` tinyint NOT NULL DEFAULT 0,
                \`isEmailVerified\` tinyint NOT NULL DEFAULT 0,
                \`isActive\` tinyint NOT NULL DEFAULT 1,
                \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
                \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
                PRIMARY KEY (\`id\`),
                UNIQUE KEY \`UQ_users_email\` (\`email\`)
            ) ENGINE=InnoDB
        `);

        await queryRunner.query(`
            CREATE TABLE \`otps\` (
                \`id\` varchar(36) NOT NULL,
                \`expiryAt\` datetime NULL,
                \`otp\` varchar(255) NULL,
                \`type\` varchar(255) NULL,
                \`otpId\` varchar(255) NULL,
                \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
                \`isVerified\` tinyint NOT NULL DEFAULT 0,
                \`email\` varchar(255) NULL,
                \`userId\` varchar(36) NULL,
                PRIMARY KEY (\`id\`),
                KEY \`IDX_otp_otpId\` (\`otpId\`),
                KEY \`IDX_otp_email_type\` (\`email\`, \`type\`),
                KEY \`IDX_otp_userId\` (\`userId\`),
                KEY \`FK_otps_userId\` (\`userId\`),
                CONSTRAINT \`FK_otps_userId\` FOREIGN KEY (\`userId\`) REFERENCES \`users\` (\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION
            ) ENGINE=InnoDB
        `);

        await queryRunner.query(`
            CREATE TABLE \`user_fcm_tokens\` (
                \`id\` varchar(36) NOT NULL,
                \`userId\` varchar(36) NOT NULL,
                \`fcmToken\` varchar(255) NOT NULL,
                \`deviceType\` varchar(255) NULL,
                \`isActive\` tinyint NOT NULL DEFAULT 1,
                \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
                \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
                PRIMARY KEY (\`id\`),
                KEY \`FK_user_fcm_tokens_userId\` (\`userId\`),
                CONSTRAINT \`FK_user_fcm_tokens_userId\` FOREIGN KEY (\`userId\`) REFERENCES \`users\` (\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION
            ) ENGINE=InnoDB
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE IF EXISTS \`user_fcm_tokens\``);
        await queryRunner.query(`DROP TABLE IF EXISTS \`otps\``);
        await queryRunner.query(`DROP TABLE IF EXISTS \`users\``);
    }
}
