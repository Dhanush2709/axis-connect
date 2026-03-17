export function buildSeedUsers(passwordHash: string) {
  return [
    { email: "admin@axis-connect.local", name: "Axis Admin", role: "admin", isActive: true, passwordHash },
    { email: "customer@axis-connect.local", name: "Axis Customer", role: "customer", isActive: true, passwordHash },
    { email: "vendor@axis-connect.local", name: "Axis Vendor", role: "vendor", isActive: false, passwordHash },
    { email: "employee@axis-connect.local", name: "Axis Employee", role: "employee", isActive: true, passwordHash },
  ] as const;
}