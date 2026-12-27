package com.example.wallet.service;

import com.example.wallet.dto.AmountRequest;
import com.example.wallet.exception.InsufficientFundsException;
import com.example.wallet.model.Account;
import com.example.wallet.repository.AccountRepository;
import com.example.wallet.repository.WalletTransactionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import java.math.BigDecimal;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class WalletServiceTest {
    @Mock AccountRepository accounts;
    @Mock WalletTransactionRepository transactions;
    @InjectMocks WalletService service;
    Account account;

    @BeforeEach void setUp() {
        account = new Account("WALLET-1001", new BigDecimal("100.00"));
        when(accounts.findByIdForUpdate(1L)).thenReturn(Optional.of(account));
    }

    @Test void creditIncreasesBalanceAndPersistsTransaction() {
        var result = service.credit(1L, new AmountRequest(new BigDecimal("25.50"), "Top up"));
        assertEquals(0, new BigDecimal("125.50").compareTo(result.balance()));
        verify(transactions).save(any());
    }

    @Test void debitDecreasesBalanceAndPersistsTransaction() {
        var result = service.debit(1L, new AmountRequest(new BigDecimal("40.00"), "Coffee"));
        assertEquals(0, new BigDecimal("60.00").compareTo(result.balance()));
        verify(transactions).save(any());
    }

    @Test void debitRejectsInsufficientFundsWithoutChangingBalance() {
        assertThrows(InsufficientFundsException.class,
            () -> service.debit(1L, new AmountRequest(new BigDecimal("100.01"), "Too much")));
        assertEquals(0, new BigDecimal("100.00").compareTo(account.getBalance()));
        verify(transactions, never()).save(any());
    }
}
