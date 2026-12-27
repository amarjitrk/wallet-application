package com.example.wallet.repository;

import com.example.wallet.model.WalletTransaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WalletTransactionRepository extends JpaRepository<WalletTransaction, Long> {
    Page<WalletTransaction> findByAccount_IdOrderByCreatedAtDescIdDesc(Long accountId, Pageable pageable);
}
