package com.example.wallet.controller;

import com.example.wallet.dto.*;
import com.example.wallet.service.WalletService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/accounts")
@Validated
@CrossOrigin(origins = "http://localhost:5173")
public class WalletController {
    private final WalletService walletService;
    public WalletController(WalletService walletService) { this.walletService = walletService; }

    @GetMapping("/{accountId}")
    public AccountResponse getAccount(@PathVariable Long accountId) {
        return walletService.getAccount(accountId);
    }

    @PostMapping("/{accountId}/credit")
    public AccountResponse credit(@PathVariable Long accountId, @Valid @RequestBody AmountRequest request) {
        return walletService.credit(accountId, request);
    }

    @PostMapping("/{accountId}/debit")
    public AccountResponse debit(@PathVariable Long accountId, @Valid @RequestBody AmountRequest request) {
        return walletService.debit(accountId, request);
    }

    @GetMapping("/{accountId}/transactions")
    public PageResponse<TransactionResponse> transactions(
        @PathVariable Long accountId,
        @RequestParam(defaultValue = "0") @Min(0) int page,
        @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size) {
        return walletService.getTransactions(accountId, page, size);
    }
}
