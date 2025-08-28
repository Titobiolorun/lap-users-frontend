import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatIconModule } from '@angular/material/icon';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';

import { AppComponent } from './app.component';
import { UserService, User } from './services/user.service';

describe('AppComponent', () => {
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let mockUserService: jasmine.SpyObj<UserService>;

  // Mock user data for testing
  const mockUsers: User[] = [
    {
      id: 1,
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      phone: '123-456-7890',
      gender: 1,
      role: 1,
      nationality: 'American',
      dob: new Date('1990-01-01'),
      pictureUrl: 'https://example.com/john.jpg'
    },
    {
      id: 2,
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane.smith@example.com',
      phone: '098-765-4321',
      gender: 2,
      role: 2,
      nationality: 'British',
      dob: new Date('1985-05-15'),
      pictureUrl: 'https://example.com/jane.jpg'
    },
    {
      id: 3,
      firstName: 'Bob',
      lastName: 'Johnson',
      email: 'bob.johnson@example.com',
      phone: '555-123-4567',
      gender: 1,
      role: 1,
      nationality: 'Canadian',
      dob: new Date('1992-12-20'),
      pictureUrl: ''
    }
  ];

  beforeEach(async () => {
    // Create spy object for UserService
    const spy = jasmine.createSpyObj('UserService', [
      'getUsers',
      'createUser',
      'updateUser',
      'deleteUser',
      'deleteUsers'
    ]);

    await TestBed.configureTestingModule({
      declarations: [AppComponent],
      imports: [
        FormsModule,
        BrowserAnimationsModule,
        MatToolbarModule,
        MatButtonModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatCheckboxModule,
        MatProgressBarModule,
        MatIconModule
      ],
      providers: [
        { provide: UserService, useValue: spy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    mockUserService = TestBed.inject(UserService) as jasmine.SpyObj<UserService>;

    // Default mock behavior
    mockUserService.getUsers.and.returnValue(of(mockUsers));
  });

  describe('Component Initialization', () => {
    it('should create the component', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize with default values', () => {
      expect(component.users).toEqual([]);
      expect(component.filteredUsers).toEqual([]);
      expect(component.selectedUsers).toEqual([]);
      expect(component.isLoading).toBe(false);
      expect(component.isFormVisible).toBe(false);
      expect(component.searchTerm).toBe('');
      expect(component.selectedRole).toBe('');
      expect(component.selectedGender).toBe('');
    });

    it('should load users on init', () => {
      component.ngOnInit();
      expect(mockUserService.getUsers).toHaveBeenCalled();
      expect(component.users).toEqual(mockUsers);
      expect(component.filteredUsers).toEqual(mockUsers);
    });

    it('should handle error when loading users fails', () => {
      spyOn(console, 'error');
      mockUserService.getUsers.and.returnValue(throwError('Service error'));
      
      component.ngOnInit();
      
      expect(component.isLoading).toBe(false);
      expect(console.error).toHaveBeenCalledWith('Error fetching users', 'Service error');
    });
  });

  describe('Search Functionality', () => {
    beforeEach(() => {
      component.users = mockUsers;
      component.filteredUsers = mockUsers;
    });

    it('should filter users by first name', () => {
      component.searchTerm = 'john';
      component.onSearchChange();
      
      expect(component.filteredUsers.length).toBe(1);
      expect(component.filteredUsers[0].firstName).toBe('John');
    });

    it('should filter users by last name', () => {
      component.searchTerm = 'smith';
      component.onSearchChange();
      
      expect(component.filteredUsers.length).toBe(1);
      expect(component.filteredUsers[0].lastName).toBe('Smith');
    });

    it('should filter users by email', () => {
      component.searchTerm = 'jane.smith';
      component.onSearchChange();
      
      expect(component.filteredUsers.length).toBe(1);
      expect(component.filteredUsers[0].email).toBe('jane.smith@example.com');
    });

    it('should filter users by phone', () => {
      component.searchTerm = '555-123';
      component.onSearchChange();
      
      expect(component.filteredUsers.length).toBe(1);
      expect(component.filteredUsers[0].phone).toBe('555-123-4567');
    });

    it('should filter users by nationality', () => {
      component.searchTerm = 'canadian';
      component.onSearchChange();
      
      expect(component.filteredUsers.length).toBe(1);
      expect(component.filteredUsers[0].nationality).toBe('Canadian');
    });

    it('should filter users by full name', () => {
      component.searchTerm = 'jane smith';
      component.onSearchChange();
      
      expect(component.filteredUsers.length).toBe(1);
      expect(component.filteredUsers[0].firstName).toBe('Jane');
      expect(component.filteredUsers[0].lastName).toBe('Smith');
    });

    it('should filter users by role', () => {
      component.selectedRole = '2'; // Admin role
      component.onSearchChange();
      
      expect(component.filteredUsers.length).toBe(1);
      expect(component.filteredUsers[0].role).toBe(2);
    });

    it('should filter users by gender', () => {
      component.selectedGender = '2'; // Female
      component.onSearchChange();
      
      expect(component.filteredUsers.length).toBe(1);
      expect(component.filteredUsers[0].gender).toBe(2);
    });

    it('should combine multiple filters', () => {
      component.searchTerm = 'john';
      component.selectedRole = '1'; // User role
      component.selectedGender = '1'; // Male
      component.onSearchChange();
      
      expect(component.filteredUsers.length).toBe(1);
      expect(component.filteredUsers[0].firstName).toBe('John');
    });

    it('should return no results when no matches found', () => {
      component.searchTerm = 'nonexistent';
      component.onSearchChange();
      
      expect(component.filteredUsers.length).toBe(0);
    });

    it('should clear selected users when search changes', () => {
      component.selectedUsers = [1, 2];
      component.onSearchChange();
      
      expect(component.selectedUsers).toEqual([]);
    });

    it('should clear all filters', () => {
      component.searchTerm = 'test';
      component.selectedRole = '1';
      component.selectedGender = '2';
      component.selectedUsers = [1];
      
      component.clearSearch();
      
      expect(component.searchTerm).toBe('');
      expect(component.selectedRole).toBe('');
      expect(component.selectedGender).toBe('');
      expect(component.selectedUsers).toEqual([]);
      expect(component.filteredUsers).toEqual(mockUsers);
    });

    it('should detect active filters correctly', () => {
      expect(component.hasActiveFilters()).toBe(false);
      
      component.searchTerm = 'test';
      expect(component.hasActiveFilters()).toBe(true);
      
      component.searchTerm = '';
      component.selectedRole = '1';
      expect(component.hasActiveFilters()).toBe(true);
      
      component.selectedRole = '';
      component.selectedGender = '2';
      expect(component.hasActiveFilters()).toBe(true);
    });
  });

  describe('Form Management', () => {
    it('should show form for adding new user', () => {
      component.showFormForAdd();
      
      expect(component.isFormVisible).toBe(true);
      expect(component.editingUser).toBeNull();
      expect(component.formData.role).toBe(1);
      expect(component.formData.pictureUrl).toBe('');
    });

    it('should show form for editing existing user', () => {
      const user = mockUsers[0];
      component.editUser(user);
      
      expect(component.isFormVisible).toBe(true);
      expect(component.editingUser).toBe(user);
      expect(component.formData.firstName).toBe(user.firstName);
      expect(component.formData.lastName).toBe(user.lastName);
      expect(component.formData.email).toBe(user.email);
    });

    it('should cancel form', () => {
      component.isFormVisible = true;
      component.editingUser = mockUsers[0];
      component.formData = { firstName: 'Test' };
      
      component.cancelForm();
      
      expect(component.isFormVisible).toBe(false);
      expect(component.editingUser).toBeNull();
      expect(component.formData).toEqual({});
    });

    it('should validate required fields before saving', () => {
      spyOn(window, 'alert');
      component.formData = { firstName: '', lastName: '', email: '' };
      
      component.saveUser();
      
      expect(window.alert).toHaveBeenCalledWith('Please fill required fields (first name, last name, email).');
    });
  });

  describe('User CRUD Operations', () => {
    beforeEach(() => {
      component.users = [...mockUsers];
      component.filteredUsers = [...mockUsers];
    });

    it('should create new user', () => {
      const newUser: User = {
        id: 4,
        firstName: 'New',
        lastName: 'User',
        email: 'new@example.com',
        phone: '111-222-3333',
        gender: 1,
        role: 1,
        nationality: 'Test',
        dob: new Date('2000-01-01')
      };
      
      mockUserService.createUser.and.returnValue(of(newUser));
      component.formData = { ...newUser };
      delete (component.formData as any).id; // Remove id for creation
      
      component.saveUser();
      
      expect(mockUserService.createUser).toHaveBeenCalled();
      expect(component.users.length).toBe(4);
      expect(component.users[3]).toEqual(newUser);
    });

    it('should update existing user', () => {
      spyOn(window, 'alert');
      const updatedUser = { ...mockUsers[0], firstName: 'Updated' };
      mockUserService.updateUser.and.returnValue(of(updatedUser));
      
      component.editingUser = mockUsers[0];
      component.formData = { firstName: 'Updated' };
      
      component.saveUser();
      
      expect(mockUserService.updateUser).toHaveBeenCalledWith(1, jasmine.any(Object));
      expect(window.alert).toHaveBeenCalledWith('User Updated Successfully.');
      expect(component.users[0].firstName).toBe('Updated');
    });

    it('should delete single user', () => {
      spyOn(window, 'confirm').and.returnValue(true);
      mockUserService.deleteUser.and.returnValue(of(void 0));
      
      component.deleteUser(1);
      
      expect(mockUserService.deleteUser).toHaveBeenCalledWith(1);
      expect(component.users.length).toBe(2);
      expect(component.users.find(u => u.id === 1)).toBeUndefined();
    });

    it('should not delete user when confirmation is cancelled', () => {
      spyOn(window, 'confirm').and.returnValue(false);
      
      component.deleteUser(1);
      
      expect(mockUserService.deleteUser).not.toHaveBeenCalled();
      expect(component.users.length).toBe(3);
    });

    it('should delete multiple selected users', () => {
      spyOn(window, 'confirm').and.returnValue(true);
      mockUserService.deleteUsers.and.returnValue(of(void 0));
      component.selectedUsers = [1, 2];
      
      component.deleteSelected();
      
      expect(mockUserService.deleteUsers).toHaveBeenCalledWith([1, 2]);
      expect(component.users.length).toBe(1);
      expect(component.selectedUsers).toEqual([]);
    });

    it('should show alert when no users selected for deletion', () => {
      spyOn(window, 'alert');
      component.selectedUsers = [];
      
      component.deleteSelected();
      
      expect(window.alert).toHaveBeenCalledWith('No users selected');
      expect(mockUserService.deleteUsers).not.toHaveBeenCalled();
    });

    it('should handle delete error', () => {
      spyOn(console, 'error');
      spyOn(window, 'confirm').and.returnValue(true);
      mockUserService.deleteUser.and.returnValue(throwError('Delete error'));
      
      component.deleteUser(1);
      
      expect(console.error).toHaveBeenCalledWith('Error deleting user', 'Delete error');
    });
  });

  describe('User Selection', () => {
    it('should toggle user selection', () => {
      component.toggleUserSelection(1);
      expect(component.selectedUsers).toContain(1);
      
      component.toggleUserSelection(1);
      expect(component.selectedUsers).not.toContain(1);
    });

    it('should handle multiple user selections', () => {
      component.toggleUserSelection(1);
      component.toggleUserSelection(2);
      
      expect(component.selectedUsers).toEqual([1, 2]);
    });
  });

  describe('File Handling', () => {
    it('should handle file selection', () => {
      const mockFile = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
      const mockFileReader = {
        onload: null as any,
        result: 'data:image/jpeg;base64,test123',
        readAsDataURL: jasmine.createSpy('readAsDataURL').and.callFake(function() {
          this.onload();
        })
      };
      
      spyOn(window, 'FileReader').and.returnValue(mockFileReader as any);
      
      const event = {
        target: {
          files: [mockFile]
        }
      } as any;
      
      component.onFileSelected(event);
      
      expect(mockFileReader.readAsDataURL).toHaveBeenCalledWith(mockFile);
      expect(component.formData.pictureUrl).toBe('data:image/jpeg;base64,test123');
    });

    it('should handle empty file selection', () => {
      const event = {
        target: {
          files: []
        }
      } as any;
      
      component.onFileSelected(event);
      
      expect(component.formData.pictureUrl).toBeUndefined();
    });
  });

  describe('Helper Methods', () => {
    it('should get role list', () => {
      const roles = component.getRoleList();
      expect(roles).toEqual([
        { roleId: 1, role: 'User' },
        { roleId: 2, role: 'Admin' }
      ]);
    });

    it('should get role name by ID', () => {
      expect(component.getRoleName(1)).toBe('User');
      expect(component.getRoleName(2)).toBe('Admin');
      expect(component.getRoleName(999)).toBe('N/A');
      expect(component.getRoleName(null)).toBe('N/A');
    });

    it('should get gender name by ID', () => {
      expect(component.getGenderName(1)).toBe('Male');
      expect(component.getGenderName(2)).toBe('Female');
      expect(component.getGenderName(3)).toBe('Other');
      expect(component.getGenderName(999)).toBe('N/A');
      expect(component.getGenderName(null)).toBe('N/A');
    });
  });

  describe('Integration with Filtering', () => {
    beforeEach(() => {
      component.users = [...mockUsers];
      component.filteredUsers = [...mockUsers];
    });

    it('should re-filter users after creating new user', () => {
      const newUser: User = {
        id: 4,
        firstName: 'Test',
        lastName: 'User',
        email: 'test@example.com',
        phone: '000-000-0000',
        gender: 1,
        role: 1,
        nationality: 'Test',
        dob: new Date('2000-01-01')
      };
      
      mockUserService.createUser.and.returnValue(of(newUser));
      component.searchTerm = 'test';
      component.formData = { ...newUser };
      delete (component.formData as any).id;
      
      component.saveUser();
      
      expect(component.filteredUsers.length).toBe(1);
      expect(component.filteredUsers[0].firstName).toBe('Test');
    });

    it('should re-filter users after updating user', () => {
      spyOn(window, 'alert');
      const updatedUser = { ...mockUsers[0], firstName: 'SearchTest' };
      mockUserService.updateUser.and.returnValue(of(updatedUser));
      
      component.searchTerm = 'searchtest';
      component.editingUser = mockUsers[0];
      component.formData = { firstName: 'SearchTest' };
      
      component.saveUser();
      
      expect(component.filteredUsers.length).toBe(1);
      expect(component.filteredUsers[0].firstName).toBe('SearchTest');
    });

    it('should re-filter users after deletion', () => {
      spyOn(window, 'confirm').and.returnValue(true);
      mockUserService.deleteUser.and.returnValue(of(void 0));
      
      component.searchTerm = 'john';
      component.onSearchChange(); // Set initial filter
      expect(component.filteredUsers.length).toBe(1);
      
      component.deleteUser(1); // Delete John
      
      expect(component.filteredUsers.length).toBe(0);
    });
  });
});