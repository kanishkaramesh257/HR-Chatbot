import { INITIAL_EMPLOYEES } from '../data/employeeDb';

const USERS_STORAGE_KEY = 'hr_chatbot_users_db_v2';
const SESSION_STORAGE_KEY = 'hr_chatbot_current_user_v2';
const DEFAULT_PASSWORD = 'Password123!';

class AuthService {
  constructor() {
    this.init();
  }

  init() {
    const existingUsers = localStorage.getItem(USERS_STORAGE_KEY);
    if (!existingUsers) {
      const initialWithPasswords = INITIAL_EMPLOYEES.map(emp => ({
        ...emp,
        password: DEFAULT_PASSWORD
      }));
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(initialWithPasswords));
    }
  }

  getUsers() {
    try {
      const stored = localStorage.getItem(USERS_STORAGE_KEY);
      if (stored) {
        const users = JSON.parse(stored);
        return users.map(u => ({ ...u, password: u.password || DEFAULT_PASSWORD }));
      }
    } catch (err) {
      console.error('Failed to parse stored users:', err);
    }
    return INITIAL_EMPLOYEES.map(emp => ({ ...emp, password: DEFAULT_PASSWORD }));
  }

  saveUsers(users) {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  }

  getCurrentUser() {
    try {
      const storedUser = localStorage.getItem(SESSION_STORAGE_KEY);
      if (storedUser) {
        const user = JSON.parse(storedUser);
        const latestFromDb = this.getUsers().find(u => u.id === user.id);
        return latestFromDb || user;
      }
    } catch (err) {
      console.error('Failed to parse session user:', err);
    }
    return null;
  }

  setCurrentUser(user) {
    if (user) {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    }
  }

  login(email, password) {
    const users = this.getUsers();
    const cleanEmail = email.trim().toLowerCase();
    const found = users.find(u => u.email.toLowerCase() === cleanEmail);

    if (!found) {
      throw new Error('No registered employee found with this email address.');
    }

    const expectedPassword = found.password || DEFAULT_PASSWORD;
    if (password !== expectedPassword) {
      throw new Error('Incorrect password. Please try again.');
    }

    this.setCurrentUser(found);
    return found;
  }

  register(userData) {
    const users = this.getUsers();
    const cleanEmail = userData.email.trim().toLowerCase();

    if (!userData.password || userData.password.length < 4) {
      throw new Error('Password must be at least 4 characters long.');
    }

    const existing = users.find(u => u.email.toLowerCase() === cleanEmail);
    if (existing) {
      throw new Error('An employee account with this email address already exists.');
    }

    const newId = `EMP-${Math.floor(1000 + Math.random() * 9000)}`;
    const newUser = {
      id: newId,
      name: userData.name.trim(),
      email: userData.email.trim(),
      password: userData.password,
      role: userData.role || 'Software Engineer',
      department: userData.department || 'Engineering',
      tenureYears: 0.1,
      workMode: userData.workMode || 'Hybrid',
      ptoBalance: {
        annualTotal: 22,
        used: 0,
        remaining: 22,
        carriedOver: 0,
        sickRemaining: 10
      },
      learningStipend: {
        allocated: 1500,
        spent: 0,
        remaining: 1500
      },
      wellnessStipend: {
        quarterlyLimit: 300,
        spentCurrentQuarter: 0
      },
      tickets: [],
      leaveHistory: []
    };

    const updatedUsers = [...users, newUser];
    this.saveUsers(updatedUsers);
    this.setCurrentUser(newUser);
    return newUser;
  }

  changePassword(userId, currentPassword, newPassword) {
    const users = this.getUsers();
    const userIndex = users.findIndex(u => u.id === userId);

    if (userIndex === -1) {
      throw new Error('User not found.');
    }

    const user = users[userIndex];
    const expectedPassword = user.password || DEFAULT_PASSWORD;

    if (currentPassword !== expectedPassword) {
      throw new Error('Current password is incorrect.');
    }

    if (!newPassword || newPassword.length < 4) {
      throw new Error('New password must be at least 4 characters long.');
    }

    if (newPassword === currentPassword) {
      throw new Error('New password must be different from current password.');
    }

    users[userIndex].password = newPassword;
    this.saveUsers(users);
    this.setCurrentUser(users[userIndex]);
    return users[userIndex];
  }

  logout() {
    this.setCurrentUser(null);
  }
}

export const authService = new AuthService();
