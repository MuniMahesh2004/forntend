import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { UserService } from '../../services/user.service';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { ModalService } from '../../services/modal.service';
import { Observable, of } from 'rxjs';
import { map, catchError, debounceTime, first } from 'rxjs/operators';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  registerForm: FormGroup;
  message: string = '';
  passwordMismatch: boolean = false;
  passwordStrength: number = 0;
  passwordStrengthColor: string = '';
  passwordStrengthText: string = '';
  showPasswordRequirements: boolean = false;
  passwordRequirements = {
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    special: false
  };

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private authService: AuthService,
    private router: Router,
    private modalService: ModalService
  ) {
    this.registerForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.pattern('^[A-Z][a-zA-Z ]*$')]],
      username: ['', [Validators.required, Validators.minLength(3)], [this.checkUsernameExists.bind(this)]],
      email: ['', [Validators.required, this.emailValidator]],
      password: ['', [Validators.required, this.passwordValidator.bind(this)]],
      confirmPassword: ['', [Validators.required]]
    });

    // Watch password changes for strength indicator
    this.registerForm.get('password')?.valueChanges.subscribe((password) => {
      this.calculatePasswordStrength(password);
      this.checkPassword();
    });

    // Watch confirm password changes
    this.registerForm.get('confirmPassword')?.valueChanges.subscribe(() => {
      this.checkPassword();
    });
  }

  // Custom validator for email structure
  emailValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) {
      return null;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(control.value) ? null : { invalidEmail: true };
  }

  // Custom validator for password (8-16 chars, uppercase, lowercase, number, special)
  passwordValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) {
      return null;
    }

    const password = control.value;
    const requirements = {
      length: password.length >= 8 && password.length <= 16,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
    };

    const isValid = Object.values(requirements).every(req => req === true);
    return isValid ? null : { passwordInvalid: true };
  }

  // Calculate password strength
  calculatePasswordStrength(password: string): void {
    if (!password) {
      this.passwordStrength = 0;
      this.passwordStrengthColor = '';
      this.passwordStrengthText = '';
      return;
    }

    this.passwordRequirements = {
      length: password.length >= 8 && password.length <= 16,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
    };

    const metRequirements = Object.values(this.passwordRequirements).filter(req => req).length;

    // Calculate strength percentage
    this.passwordStrength = (metRequirements / 5) * 100;

    // Set color and text based on strength
    if (this.passwordStrength <= 40) {
      this.passwordStrengthColor = '#ff6b6b'; // Red
      this.passwordStrengthText = 'Weak';
    } else if (this.passwordStrength <= 80) {
      this.passwordStrengthColor = '#ffa94d'; // Orange
      this.passwordStrengthText = 'Medium';
    } else {
      this.passwordStrengthColor = '#51cf66'; // Green
      this.passwordStrengthText = 'Strong';
    }
  }

  // Async validator to check if username exists
  checkUsernameExists(control: AbstractControl): Observable<ValidationErrors | null> {
    if (!control.value) {
      return of(null);
    }

    return this.userService.checkUsernameExists(control.value).pipe(
      debounceTime(300),
      map((response: any) => {
        // Backend returns success: true if username is available, false if taken
        return response.success === false ? { usernameTaken: true } : null;
      }),
      catchError(() => of(null)),
      first()
    );
  }

  checkPassword(): void {
    const password = this.registerForm.get('password')?.value;
    const confirmPassword = this.registerForm.get('confirmPassword')?.value;
    if (password && confirmPassword && password !== confirmPassword) {
      this.passwordMismatch = true;
    } else {
      this.passwordMismatch = false;
    }
  }

  onSubmit(): void {
    if (this.registerForm.invalid || this.passwordMismatch) {
      return;
    }

    // Only send required fields: firstName, userName, emailId, password
    // Other fields (lastName, bio, location, website, dob) are NULL on registration
    // These can be updated later through the Edit Profile feature
    const userData = {
      firstName: this.registerForm.value.firstName,
      userName: this.registerForm.value.username,
      emailId: this.registerForm.value.email,
      password: this.registerForm.value.password
    };

    this.userService.registerUser(userData).subscribe((res: any) => {
      this.message = 'User Registered Successfully';
      this.registerForm.reset();
      
      // Store user ID and basic info in local storage
      if (res && res.userId) {
        localStorage.setItem('userId', res.userId.toString());
        localStorage.setItem('userName', res.userName);
        localStorage.setItem('emailId', res.emailId);
        localStorage.setItem('firstName', res.firstName);
        if (res.lastName) {
          localStorage.setItem('lastName', res.lastName);
        }
      }
      
      // Set current user in AuthService (this will also auto-mark as authenticated if token exists)
      const currentUser = {
        id: res?.userId,
        email: res?.emailId,
        firstName: res?.firstName,
        username: res?.userName
      };
      this.authService.setCurrentUser(currentUser);
      
      // If backend returns an auth token, store it
      if (res && res.token) {
        localStorage.setItem('authToken', res.token);
        if (res.expiresIn) {
          const expiresAt = Date.now() + (res.expiresIn * 1000);
          localStorage.setItem('tokenExpiresAt', expiresAt.toString());
        }
      }
      
      setTimeout(() => {
        this.modalService.closeModal();
        this.router.navigate(['/profile-setup']);
      }, 1000);
    }, (error) => {
      this.message = 'Registration failed: ' + (error.error?.message || error.message);
      console.error('Registration error:', error);
    });
  }

  closeModal(): void {
    this.modalService.closeModal();
  }
}


