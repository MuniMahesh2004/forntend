// Custom Validators for SRS Requirements
import { AbstractControl, ValidationErrors, ValidatorFn, AsyncValidatorFn } from '@angular/forms';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

/**
 * Validates that name contains only English alphabets and is properly formatted
 * - Minimum 1 word
 * - Each word's first letter capitalized
 * - Only English letters and spaces allowed
 */
export function nameValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null;
    }

    const value = control.value.trim();
    
    // Check if contains only letters and spaces
    if (!/^[a-zA-Z\s]+$/.test(value)) {
      return { invalidName: { value: control.value } };
    }

    // Check if each word starts with capital letter
    const words = value.split(/\s+/).filter((word: string) => word.length > 0);
    
    if (words.length === 0) {
      return { invalidName: { value: control.value } };
    }

    for (const word of words) {
      if (!/^[A-Z]/.test(word)) {
        return { nameNotCapitalized: { value: control.value } };
      }
    }

    return null;
  };
}

/**
 * Validates email format according to SRS
 * - Valid email format
 * - Domains: com, org, in, etc.
 */
export function emailValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null;
    }

    // RFC 5322 simplified email regex
    const emailPattern = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
    
    if (!emailPattern.test(control.value)) {
      return { invalidEmail: { value: control.value } };
    }

    return null;
  };
}

/**
 * Validates password according to SRS requirements
 * - Minimum 8, maximum 16 characters
 * - At least one lowercase letter
 * - At least one uppercase letter
 * - At least one digit
 * - At least one special character
 */
export function passwordValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null;
    }

    const password = control.value;
    const errors: ValidationErrors = {};

    // Check length
    if (password.length < 8) {
      errors['passwordMinLength'] = true;
    }
    if (password.length > 16) {
      errors['passwordMaxLength'] = true;
    }

    // Check for lowercase
    if (!/[a-z]/.test(password)) {
      errors['passwordNoLowercase'] = true;
    }

    // Check for uppercase
    if (!/[A-Z]/.test(password)) {
      errors['passwordNoUppercase'] = true;
    }

    // Check for digits
    if (!/[0-9]/.test(password)) {
      errors['passwordNoDigit'] = true;
    }

    // Check for special characters
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      errors['passwordNoSpecial'] = true;
    }

    return Object.keys(errors).length > 0 ? errors : null;
  };
}

/**
 * Validates that confirm password matches password field
 */
export function passwordMatchValidator(passwordFieldName: string = 'password'): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.parent) {
      return null;
    }

    const password = control.parent.get(passwordFieldName);
    
    if (!password) {
      return null;
    }

    if (control.value !== password.value) {
      return { passwordMismatch: { value: control.value } };
    }

    return null;
  };
}

/**
 * Validates username format
 * - 3-20 characters
 * - Only alphanumeric and underscore
 * - Must start with letter
 */
export function usernameValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null;
    }

    const username = control.value;

    if (username.length < 3 || username.length > 20) {
      return { invalidUsernameLength: { value: username } };
    }

    if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(username)) {
      return { invalidUsernameFormat: { value: username } };
    }

    return null;
  };
}

/**
 * Validates bio length (max 280 characters as per SRS)
 */
export function bioValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null;
    }

    if (control.value.length > 280) {
      return { bioTooLong: { value: control.value } };
    }

    return null;
  };
}

/**
 * Validates website URL format
 */
export function websiteValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null; // Optional field
    }

    try {
      new URL(control.value);
      return null;
    } catch {
      return { invalidWebsite: { value: control.value } };
    }
  };
}

/**
 * Validates file size
 */
export function fileSizeValidator(maxSizeInMB: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null;
    }

    const file = control.value as File;
    const maxSizeInBytes = maxSizeInMB * 1024 * 1024;

    if (file.size > maxSizeInBytes) {
      return { fileTooLarge: { value: file.name } };
    }

    return null;
  };
}

/**
 * Validates file type
 */
export function fileTypeValidator(allowedTypes: string[]): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null;
    }

    const file = control.value as File;

    if (!allowedTypes.includes(file.type)) {
      return { invalidFileType: { value: file.name } };
    }

    return null;
  };
}

/**
 * Async validator to check if email already exists (requires service injection)
 */
export function emailExistsValidator(authService: any): AsyncValidatorFn {
  return (control: AbstractControl): Observable<ValidationErrors | null> => {
    if (!control.value) {
      return of(null);
    }

    return authService.checkEmailExists(control.value).pipe(
      map(exists => exists ? { emailAlreadyExists: { value: control.value } } : null),
      catchError(() => of(null))
    );
  };
}

/**
 * Async validator to check if username already exists (requires service injection)
 */
export function usernameExistsValidator(userService: any): AsyncValidatorFn {
  return (control: AbstractControl): Observable<ValidationErrors | null> => {
    if (!control.value) {
      return of(null);
    }

    return userService.checkUsernameExists(control.value).pipe(
      map(exists => exists ? { usernameAlreadyExists: { value: control.value } } : null),
      catchError(() => of(null))
    );
  };
}

// Helper class for validation error messages
export class ValidationErrorMessages {
  static getErrorMessage(control: AbstractControl): string {
    if (!control.errors) {
      return '';
    }

    const errors = control.errors;

    // Name validation errors
    if (errors['invalidName']) return 'Please enter a valid name with only letters';
    if (errors['nameNotCapitalized']) return 'First letter of each word must be capitalized';

    // Email validation errors
    if (errors['invalidEmail']) return 'Please provide a valid email address';
    if (errors['emailAlreadyExists']) return 'Email is already associated with an existing account';
    if (errors['required']) return 'Email is required';

    // Password validation errors
    if (errors['passwordMinLength']) return 'Password must be at least 8 characters';
    if (errors['passwordMaxLength']) return 'Password must not exceed 16 characters';
    if (errors['passwordNoLowercase']) return 'Password must contain at least one lowercase letter';
    if (errors['passwordNoUppercase']) return 'Password must contain at least one uppercase letter';
    if (errors['passwordNoDigit']) return 'Password must contain at least one digit';
    if (errors['passwordNoSpecial']) return 'Password must contain at least one special character';
    if (errors['passwordMismatch']) return 'Passwords do not match';

    // Username validation errors
    if (errors['invalidUsernameLength']) return 'Username must be 3-20 characters';
    if (errors['invalidUsernameFormat']) return 'Username must start with letter and contain only letters, numbers, and underscore';
    if (errors['usernameAlreadyExists']) return 'Username is already taken';

    // Bio validation errors
    if (errors['bioTooLong']) return 'Bio must not exceed 280 characters';

    // Website validation errors
    if (errors['invalidWebsite']) return 'Please provide a valid website URL';

    // File validation errors
    if (errors['fileTooLarge']) return 'File size exceeds maximum limit';
    if (errors['invalidFileType']) return 'Invalid file type. Please upload a valid file';

    return 'Please provide valid information';
  }
}
