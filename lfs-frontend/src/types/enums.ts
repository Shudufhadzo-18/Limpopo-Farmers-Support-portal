//this code limit the string you can use, it prevent the spelling error;

export type UserRole = "Farmer" | "ExtensionOfficer" | "DistrictCoordinator" | "ProvincialAdmin";

export type ApplicationStatus = "Submitted" | "UnderReview" | "SiteVisitScheduled" | "Approved" | "Rejected" | "Disbursed";

export type VisitStatus = "Scheduled" | "Completed" | "Missed";

export type ProduceType = "Crop" | "Livestock";

export type LandTenureType = "Owned" | "PermissionToOccupy" | "Leased";

export type GrantType = "Infrastructure" | "Training" | "ProductionInputs";


export type FarmerStatus = "PendingVerification" | "Verified" | "Inactive";

export type FarmerDocumentType = "IdCopy" | "ProofOfLandRights" | "Other";


    