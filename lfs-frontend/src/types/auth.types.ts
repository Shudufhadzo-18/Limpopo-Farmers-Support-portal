import type { LandTenureType, UserRole } from "./enums";

export interface LoginDto {
    email: string;
    password: string;
}

export interface RegisterFarmerDto {
    email: string;
    password: string;
    fullName: string;
    phone: string;
    idNumber: string;
    dateOfBirth: string;
    districtId: number;
    ward: string;
    address: string;
    latitude?: number | null;
    longitude?: number | null;
    landTenure: LandTenureType;
    farmSizeHectares: number;
}
export interface CreateStaffUserDto {
    email: string;
    password: string;
    fullName: string;
    phone: string;
    role: Exclude<UserRole, "Farmer">; // the backend rejects Farmer here, so the compiler should too

}
export interface AuthResponseDto {
    token: string;
    email: string;
    fullName: string;
    role: UserRole;
    farmerId?: number | null;


}


        

        