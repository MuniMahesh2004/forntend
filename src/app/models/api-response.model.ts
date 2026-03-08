// Standardized API Response Model
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  errors?: string[];
  timestamp: number;
  statusCode: number;
}

export interface PagedResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  pagination: {
    currentPage: number;
    pageSize: number;
    totalElements: number;
    totalPages: number;
  };
  errors?: string[];
  timestamp: number;
  statusCode: number;
}

export interface ErrorResponse {
  success: false;
  message: string;
  errors: {
    field: string;
    message: string;
  }[];
  timestamp: number;
  statusCode: number;
}
