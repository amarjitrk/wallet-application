package com.example.wallet.dto;

import com.example.wallet.model.TransactionType;
import java.math.BigDecimal;
import java.time.Instant;

public record TransactionResponse(Long id, TransactionType type, BigDecimal amount,
                                  BigDecimal balanceAfter, String description, Instant createdAt) {}
