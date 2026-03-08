import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

interface MenuItem {
  label: string;
  icon: string;
  route?: string;
  action?: () => void;
  notificationCount?: number;
  messageCount?: number;
}

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent implements OnInit, OnDestroy {
  isCollapsed = false;
  isLoggedIn = false;
  currentUsername = '';
  showNotifications = false;
  unreadNotifications = 0;
  unreadMessages = 0;
  showPostModal = false;
  private destroy$ = new Subject<void>();

  menuItems: MenuItem[] = [
    { label: 'Home', icon: 'home', route: '/app' },
    { label: 'Explore', icon: 'explore', route: '/app/search' },
    { label: 'Following', icon: 'following', route: '/app/follows' },
    { label: 'Profile', icon: 'profile', route: '/app/profile' },
    { label: 'Logout', icon: 'logout', action: () => this.handleLogout() },
    { label: 'More', icon: 'more', action: () => this.showMoreOptions() }
  ];

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.checkAuthStatus();
    this.loadNotifications();
    
    // Subscribe to authentication state changes to reactively update isLoggedIn
    // This ensures Post button appears as soon as user is authenticated (after register/login)
    this.authService.isAuthenticated$
      .pipe(takeUntil(this.destroy$))
      .subscribe((isAuth) => {
        this.isLoggedIn = isAuth || this.authService.isAuthenticated();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  checkAuthStatus(): void {
    // Check if user is authenticated - returns boolean
    this.isLoggedIn = this.authService.isAuthenticated();

    // Get current user - returns CurrentUser | null
    const user = this.authService.getCurrentUser();
    if (user && user.username) {
      this.currentUsername = user.username;
    }
  }

  navigateToMenu(item: MenuItem): void {
    if (item.route) {
      this.router.navigate([item.route]);
      this.closeMobileMenu();
    } else if (item.action) {
      item.action();
    }
  }

  navigateToHome(): void {
    this.router.navigate(['/app']);
  }

  navigateToSearch(): void {
    this.router.navigate(['/app/search']);
  }

  navigateToNotifications(): void {
    this.router.navigate(['/app/notifications']);
    this.unreadNotifications = 0;
  }

  navigateToMessages(): void {
    this.router.navigate(['/app/messages']);
    this.unreadMessages = 0;
  }

  navigateToBookmarks(): void {
    this.router.navigate(['/app/bookmarks']);
  }

  navigateToProfile(): void {
    this.router.navigate(['/app/profile']);
  }

  navigateToFollows(): void {
    this.router.navigate(['/app/follows']);
  }

  logout(): void {
    if (confirm('Are you sure you want to logout?')) {
      // Call AuthService logout which attempts backend notification then clears session
      this.authService.logout().subscribe(
        () => {
          // Logout successful - session cleared and redirected
          this.router.navigate(['/']);
        },
        (error: any) => {
          // Even if backend call fails, session is cleared locally
          console.error('Logout error:', error);
          this.router.navigate(['/']);
        }
      );
    }
  }

  handleLogout(): void {
    // Direct local logout without confirmation
    this.authService.logoutLocal();
    this.router.navigate(['/']);
  }

  openPostModal(): void {
    this.showPostModal = true;
  }

  closePostModal(): void {
    this.showPostModal = false;
  }

  toggleSidebar(): void {
    this.isCollapsed = !this.isCollapsed;
  }

  closeMobileMenu(): void {
    // For mobile devices, close menu after navigation
    if (window.innerWidth < 768) {
      this.isCollapsed = true;
    }
  }

  loadNotifications(): void {
    // Mock notification loading - replace with actual service call
    const mockNotifications = localStorage.getItem('unreadNotifications');
    this.unreadNotifications = mockNotifications ? parseInt(mockNotifications) : 0;

    const mockMessages = localStorage.getItem('unreadMessages');
    this.unreadMessages = mockMessages ? parseInt(mockMessages) : 0;
  }

  showMoreOptions(): void {
    const options = ['Settings', 'Help', 'Cancel'];
    const choice = prompt(`Choose an option:\n${options.join('\n')}`);
    
    if (choice === 'Settings') {
      this.router.navigate(['/settings']);
    } else if (choice === 'Help') {
      alert('Help: Contact support@twitter-clone.com');
    }
  }
}
