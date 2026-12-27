package com.example.wallet.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record AmountRequest(
    @NotNull @DecimalMin(value = "0.00", inclusive = false, message = "Amount must be greater than zero")
    @Digits(integer = 17, fraction = 2, message = "Amount can have at most two decimal places")
    BigDecimal amount,
    @Size(max = 255, message = "Description must be 255 characters or fewer")
    String description
) {}
