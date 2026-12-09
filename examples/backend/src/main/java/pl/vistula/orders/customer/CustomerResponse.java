package pl.vistula.orders.customer;

import java.time.OffsetDateTime;

public record CustomerResponse(
        Long id,
        String firstName,
        String lastName,
        String email,
        OffsetDateTime createdAt,
        long orderCount
) {
}
