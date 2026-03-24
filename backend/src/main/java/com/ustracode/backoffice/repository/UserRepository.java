package com.ustracode.backoffice.repository;

import com.ustracode.backoffice.domain.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    // 기존 코드 유지, 아래 한 줄만 추가
    boolean existsByEmailAndTenant_Id(String email, Long tenantId);

    @Query("SELECT u FROM User u WHERE " +
            "(:keyword IS NULL OR :keyword = '' OR " +
            "LOWER(u.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(u.email) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(u.company) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(u.project) LIKE LOWER(CONCAT('%', :keyword, '%'))) AND " +
            "(:role IS NULL OR u.role = :role) AND " +
            "(:active IS NULL OR u.active = :active)")
    Page<User> searchWithFilter(
            @Param("keyword") String keyword,
            @Param("role") User.Role role,
            @Param("active") Boolean active,
            Pageable pageable);
}