export const ROLES = {
    PATIENT: "patient",
    DOCTOR: "doctor",
    ADMIN: "admin"
};

export const DEFAULT_ROLE = ROLES.PATIENT;

export function isDoctor(user) {
    return user && user.role === ROLES.DOCTOR;
}

export function isPatient(user) {
    return user && user.role === ROLES.PATIENT;
}

export function isAdmin(user) {
    return user && user.role === ROLES.ADMIN;
}
