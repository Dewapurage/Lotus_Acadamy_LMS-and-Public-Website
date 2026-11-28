package lk.lotusacademy.shared.enums;

public enum UserRole {
    ADMIN,
    LECTURER,
    STUDENT,
    PARENT;

    public String toAuthority() {
        return "ROLE_" + this.name();
    }
}
