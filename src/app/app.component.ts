import { Component, OnInit } from '@angular/core';
import { UserService } from './services/user.service';
import { User } from './services/user.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  users: User[] = [];
  filteredUsers: User[] = []; // New property for filtered results
  selectedUsers: number[] = []; // ids for bulk delete
  isLoading = false;

  // Search properties
  searchTerm = '';
  selectedRole = '';
  selectedGender = '';

  // form UI state
  isFormVisible = false;
  editingUser: User | null = null;
  formData: Partial<User & { pictureUrl?: string; role?: number }> = {};

  // placeholder image when no picture exists
  placeholderImage = 'https://via.placeholder.com/40';

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.getUsers();
  }

  /**
   * Fetches all users from the service
   */
  getUsers(): void {
    this.isLoading = true;
    this.userService.getUsers().subscribe({
      next: (data: User[]) => {
        this.users = data;
        this.filteredUsers = data; // Initialize filtered users
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error fetching users', err);
        this.isLoading = false;
      }
    });
  }

  /**
   * Handles search input changes and filters users
   */
  onSearchChange(): void {
    this.filterUsers();
    // Clear selected users when search changes to avoid confusion
    this.selectedUsers = [];
  }

  /**
   * Filters users based on search criteria
   */
  private filterUsers(): void {
    let filtered = this.users;

    // Filter by search term (name, email, phone, nationality)
    if (this.searchTerm && this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase().trim();
      filtered = filtered.filter(user => 
        user.firstName?.toLowerCase().includes(term) ||
        user.lastName?.toLowerCase().includes(term) ||
        user.email?.toLowerCase().includes(term) ||
        user.phone?.toLowerCase().includes(term) ||
        user.nationality?.toLowerCase().includes(term) ||
        // Search full name
        `${user.firstName} ${user.lastName}`.toLowerCase().includes(term)
      );
    }

    // Filter by role
    if (this.selectedRole) {
      filtered = filtered.filter(user => user.role?.toString() === this.selectedRole);
    }

    // Filter by gender
    if (this.selectedGender) {
      filtered = filtered.filter(user => user.gender?.toString() === this.selectedGender);
    }

    this.filteredUsers = filtered;
  }

  /**
   * Clears all search filters and shows all users
   */
  clearSearch(): void {
    this.searchTerm = '';
    this.selectedRole = '';
    this.selectedGender = '';
    this.filteredUsers = this.users;
    this.selectedUsers = [];
  }

  /**
   * Checks if any search filters are active
   */
  hasActiveFilters(): boolean {
    return !!(this.searchTerm || this.selectedRole || this.selectedGender);
  }

  /**
   * Shows empty form for adding new user
   */
  showFormForAdd(): void {
    this.isFormVisible = true;
    this.editingUser = null;
    this.formData = {
      role: 1, // sensible default
      pictureUrl: ''
    };
  }

  /**
   * Handles file input, converts to base64 for preview & sending
   */
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const file = input.files[0];
    const reader = new FileReader();
    reader.onload = () => {
      // reader.result is a data URL (base64). We store it directly in formData.picture
      this.formData.pictureUrl = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  /**
   * Saves user data (create or update)
   */
  saveUser(): void {
    // Basic validation
    if (!this.formData.firstName || !this.formData.lastName || !this.formData.email) {
      alert('Please fill required fields (first name, last name, email).');
      return;
    }

    if (this.editingUser && this.editingUser.id != null) {
      // Update existing user
      const updates = { ...this.editingUser, ...this.formData } as User;
      this.userService.updateUser(this.editingUser.id, updates).subscribe({
        next: (updated) => {
          // Replace in local array
          alert('User Updated Successfully.');
          this.users = this.users.map(u => (u.id === updated.id ? updated : u));
          // Re-apply filters to show updated user in filtered list
          this.filterUsers();
          this.cancelForm();
        },
        error: err => console.error('Error updating user', err)
      });
    } else {
      // Create new user
      const payload = this.formData as User;
      this.userService.createUser(payload).subscribe({
        next: (created) => {
          alert('User Added Successfully.');
          this.users.push(created);
          // Re-apply filters to potentially show new user
          this.filterUsers();
          this.cancelForm();
        },
        error: err => console.error('Error creating user', err)
      });
    }
  }

  /**
   * Opens form for editing existing user
   */
  editUser(user: User): void {
    this.isFormVisible = true;
    this.editingUser = user;
    // Copy fields to formData (so edits don't mutate the array before save)
    this.formData = { ...user };
  }

  /**
   * Cancels form editing and hides form
   */
  cancelForm(): void {
    this.isFormVisible = false;
    this.editingUser = null;
    this.formData = {};
  }

  /**
   * Deletes a single user
   */
  deleteUser(id: number): void {
    if (!confirm('Are you sure you want to delete this user?')) return;
    
    this.userService.deleteUser(id).subscribe({
      next: () => {
        alert('User Deleted Successfully.');
        this.users = this.users.filter(u => u.id !== id);
        // Re-apply filters after deletion
        this.filterUsers();
        // Remove from selected users if it was selected
        this.selectedUsers = this.selectedUsers.filter(userId => userId !== id);
      },
      error: err => console.error('Error deleting user', err)
    });
  }

  /**
   * Deletes multiple selected users
   */
  deleteSelected(): void {
    if (this.selectedUsers.length === 0) {
      alert('No users selected');
      return;
    }
    if (!confirm(`Delete ${this.selectedUsers.length} user(s)?`)) return;

    this.userService.deleteUsers(this.selectedUsers).subscribe({
      next: () => {
        alert('Users Deleted Successfully.');
        this.users = this.users.filter(u => !this.selectedUsers.includes(u.id!));
        // Re-apply filters after bulk deletion
        this.filterUsers();
        this.selectedUsers = [];
      },
      error: err => console.error('Error deleting users', err)
    });
  }

  /**
   * Toggles user selection for bulk operations
   */
  toggleUserSelection(id: number): void {
    if (this.selectedUsers.includes(id)) {
      this.selectedUsers = this.selectedUsers.filter(x => x !== id);
    } else {
      this.selectedUsers.push(id);
    }
  }

  /**
   * Returns list of available roles
   */
  getRoleList() {
    let list: any = [
      { 'roleId': 1, 'role': 'User' },
      { 'roleId': 2, 'role': 'Admin' },
    ];
    return list;
  }

  /**
   * Gets role name by role ID
   */
  getRoleName(id: any) {
    let roles = this.getRoleList();
    let item = roles.find((x: { roleId: any; }) => x.roleId == id);
    return item == null ? 'N/A' : item.role;
  }

  /**
   * Gets gender name by gender ID
   */
  getGenderName(id: any): string {
    const genders: { [key: string]: string } = {
      '1': 'Male',
      '2': 'Female',
      '3': 'Other'
    };
    return genders[id?.toString()] || 'N/A';
  }
}