package demo.usercart.dto;

import demo.usercart.model.UserRole;

public record CurrentUserResponse(
        Integer id,
        String username,
        String name,
        UserRole role
) {
}
