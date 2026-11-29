package app.forma.domain;

import jakarta.validation.constraints.*;

public record ChecklistItem(
    @NotNull @Pattern(regexp = "[0-9a-fA-F-]{36}") String id,
    @NotBlank @Size(max = 300) String title,
    boolean completed) {}
