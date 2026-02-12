// Return type for getSingleOptions
export type getSingleOptions = {
    lean?: boolean;
    request?: any;
};

// Return type for getListOptions
export type getListOptions = {
    lean?: boolean;
    request?: any;
    isSort?: boolean;
    additionalParams?: any;
    searchable?: Array<any>;
};

// Return type for createOptions
export type updateOptions = {
    lean?: boolean;
    upsert?: boolean;
    returnNewDocument?: boolean;
};

// Common Interface
interface ICommon {
    _id?: string;
    isActive?: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}

// OTP Interface
export interface IOTP extends ICommon {
    // Relations fields
    userId?: string;

    // OTP details
    otp?: string;
    type?: string;
    email?: string;
    otpId?: string;
    expiryAt?: Date;
    createdAt?: Date;
    isVerified?: boolean;
}

export interface IUserFcmToken {
    userId: string;
    fcmToken: string;
    deviceType?: string;
    isActive?: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}

// User Interface
export interface IUser extends ICommon {
    // Personal details
    name?: string;
    role?: string;
    email?: string;
    
    // Login details
    password?: string;
    lastLoggedIn?: Date;// Additional details
    profileImage?: string;
    ipAddress?: string;

    // Bank details
    bic?: string;
    iban?: string;

    // Address details
    address?: {
        firstName?: string;
        street?: string;
        houseNumber?: string;
        addressAddition?: string;
        zip?: string;
    };
    
    // Verification details
    isIdVerified?: boolean;
    isBankVerified?: boolean;
    isEmailVerified?: boolean;
}
