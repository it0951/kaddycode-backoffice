package com.kaddycode.backoffice.domain.code;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CodeRelationRepository extends JpaRepository<CodeRelation, Long> {

    // 부모 코드 ID 기준 자식 목록
    List<CodeRelation> findByParentCodeId(Long parentCodeId);

    // 자식 코드 ID 기준 부모 목록
    List<CodeRelation> findByChildCodeId(Long childCodeId);

    // 그룹 간 관계 목록 (예: COMPANY → DEPARTMENT)
    @Query("SELECT r FROM CodeRelation r " +
            "WHERE r.parentCode.codeGroup.groupCode = :parentGroupCode " +
            "AND r.childCode.codeGroup.groupCode = :childGroupCode")
    List<CodeRelation> findByParentGroupCodeAndChildGroupCode(
            @Param("parentGroupCode") String parentGroupCode,
            @Param("childGroupCode") String childGroupCode);

    // 중복 체크
    boolean existsByParentCodeIdAndChildCodeId(Long parentCodeId, Long childCodeId);

    // 부모 코드 삭제 시 연쇄 삭제
    @Modifying
    void deleteByParentCodeId(Long parentCodeId);

    // 자식 코드 삭제 시 연쇄 삭제
    @Modifying
    void deleteByChildCodeId(Long childCodeId);
}