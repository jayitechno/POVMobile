// Contact Us Types
export type ContactUsRequest = {
  name: string;
  email: string;
  message: string;
};

export type ContactUsData = {
  name: string;
  email: string;
  message: string;
};

export type ContactUsResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: ContactUsData;
};

// Verification Details Types
export type VerificationUserDetails = {
  id: number;
  username: string;
  name: string;
  profile_image: string;
  email: string;
};

export type VerificationDetails = {
  user?: VerificationUserDetails;
  name: string;
  username: string;
  country: string;
  email: string;
  document_type: string | null;
  category: string | null;
  document_file: string | null;
  document_file_url?: string | null;
  is_drafted: boolean;
  is_requested: boolean;
};

export type CheckVerificationData = {
  status: string;
  user_details?: VerificationUserDetails;
  user_data?: VerificationUserDetails;
  verification_details: VerificationDetails;
};

export type CheckVerificationResponse = {
  success: boolean;
  status_code: number;
  message: string;
  data: CheckVerificationData;
};

// Countries Types
export type Country = {
  name: string;
  code: string;
};

export type GetAllCountriesResponse = {
  success: boolean;
  message: string;
  data: Country[];
};

// Request Verification Types
export type RequestVerificationRequest = {
  name: string;
  username: string;
  email: string;
  country: string;
  document_type: string;
  document_file: string | File | { uri: string; type: string; name: string };
  category: string;
};

export type RequestVerificationUser = {
  id: number;
  username: string;
  name: string;
  profile_image: string;
  email: string;
};

export type RequestVerificationData = {
  user: RequestVerificationUser;
  name: string;
  username: string;
  country: string;
  email: string;
  document_type: string;
  category: string;
  is_drafted: boolean;
  is_requested: boolean;
  document_file_url: string;
};

export type RequestVerificationResponse = {
  success: boolean;
  message: string;
  status_code: number;
  data: RequestVerificationData;
};
