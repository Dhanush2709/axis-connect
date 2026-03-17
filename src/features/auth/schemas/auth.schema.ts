import type { LoginFormValues, RegisterWizardValues } from '../types/auth.types';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const loginFormDefaults: LoginFormValues = {
  email: '',
  password: '',
};

export const registerFormDefaults: RegisterWizardValues = {
  role: 'CUSTOMER',
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  customerProfile: {
    companyName: '',
    industry: '',
    gstNumber: '',
    city: '',
    state: '',
    contactPerson: '',
    phone: '',
  },
  vendorProfile: {
    businessName: '',
    yearEstablished: new Date().getFullYear(),
    city: '',
    state: '',
    services: [],
    certFileUrl: '',
  },
};

export function validateEmail(email: string) {
  return emailPattern.test(email.trim());
}

export function validatePassword(password: string) {
  return password.trim().length >= 8;
}

export function isLoginFormValid(values: LoginFormValues) {
  return validateEmail(values.email) && validatePassword(values.password);
}

export function isRegisterFormValid(values: RegisterWizardValues) {
  return validateEmail(values.email) && validatePassword(values.password) && values.name.trim().length > 1;
}
