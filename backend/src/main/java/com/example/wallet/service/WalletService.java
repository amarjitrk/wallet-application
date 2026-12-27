package com.example.wallet.service;

import com.example.wallet.dto.*;
import com.example.wallet.exception.InsufficientFundsException;
import com.example.wallet.exception.ResourceNotFoundException;
import com.example.wallet.model.*;
import com.example.wallet.repository.*;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;

@Service
public class WalletService {
    private final AccountRepository accountRepository;
    private final WalletTransactionRepository transactionRepository;

    public WalletService(AccountRepository accountRepository, WalletTransactionRepository transactionRepository) {
        this.accountRepository = accountRepository;
        this.transactionRepository = transactionRepository;
    }

    @Transactional(readOnly = true)
    public AccountResponse getAccount(Long accountId) {
        Account account = accountRepository.findById(accountId)
            .orElseThrow(() -> new ResourceNotFoundException("Account " + accountId + " not found."));
        return toAccountResponse(account);
    }

    @Transactional
    public AccountResponse credit(Long accountId, AmountRequest request) {
        Account account = lockedAccount(accountId);
        BigDecimal updated = account.getBalance().add(request.amount());
        account.setBalance(updated);
        transactionRepository.save(new WalletTransaction(account, TransactionType.CREDIT,
            request.amount(), updated, request.description()));
        return toAccountResponse(account);
    }

    @Transactional
    public AccountResponse debit(Long accountId, AmountRequest request) {
        Account account = lockedAccount(accountId);
        if (account.getBalance().compareTo(request.amount()) < 0) {
            throw new InsufficientFundsException();
        }
        BigDecimal updated = account.getBalance().subtract(request.amount());
        account.setBalance(updated);
        transactionRepository.save(new WalletTransaction(account, TransactionType.DEBIT,
            request.amount(), updated, request.description()));
        return toAccountResponse(account);
    }

    @Transactional(readOnly = true)
    public PageResponse<TransactionResponse> getTransactions(Long accountId, int page, int size) {
        if (!accountRepository.existsById(accountId)) {
            throw new ResourceNotFoundException("Account " + accountId + " not found.");
        }
        Pageable pageable = PageRequest.of(page, size);
        Page<WalletTransaction> result =
            transactionRepository.findByAccount_IdOrderByCreatedAtDescIdDesc(accountId, pageable);
        return new PageResponse<>(result.getContent().stream().map(this::toTransactionResponse).toList(),
            result.getNumber(), result.getSize(), result.getTotalElements(), result.getTotalPages());
    }

    private Account lockedAccount(Long id) {
        return accountRepository.findByIdForUpdate(id)
            .orElseThrow(() -> new ResourceNotFoundException("Account " + id + " not found."));
    }

    private AccountResponse toAccountResponse(Account a) {
        return new AccountResponse(a.getId(), a.getAccountNumber(), a.getBalance(), a.getCreatedAt());
    }

    private TransactionResponse toTransactionResponse(WalletTransaction t) {
        return new TransactionResponse(t.getId(), t.getType(), t.getAmount(),
            t.getBalanceAfter(), t.getDescription(), t.getCreatedAt());
    }
}
