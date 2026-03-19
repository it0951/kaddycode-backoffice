package com.ustracode.backoffice.domain.code;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CodeRelationRepository extends JpaRepository<CodeRelation, Long> {

    // 특정 부모의 자식 목록
    List<CodeRelation> findByParentGroupCodeAndParentCode(
            String parentGroupCode, String parentCode
    );

    // 특정 그룹 간 관계 목록
    List<CodeRelation> findByParentGroupCodeAndChildGroupCode(
            String parentGroupCode, String childGroupCode
    );

    // 특정 자식의 부모 찾기
    List<CodeRelation> findByChildGroupCodeAndChildCode(
            String childGroupCode, String childCode
    );

    // 중복 체크
    boolean existsByParentGroupCodeAndParentCodeAndChildGroupCodeAndChildCode(
            String parentGroupCode, String parentCode,
            String childGroupCode, String childCode
    );

    // 부모 그룹 기준 전체 삭제 (부모 코드 삭제 시 연쇄)
    void deleteByParentGroupCodeAndParentCode(String parentGroupCode, String parentCode);

    // 자식 그룹 기준 전체 삭제
    void deleteByChildGroupCodeAndChildCode(String childGroupCode, String childCode);

    // 특정 그룹이 포함된 모든 관계
    @Query("SELECT r FROM CodeRelation r WHERE r.parentGroupCode = :groupCode OR r.childGroupCode = :groupCode")
    List<CodeRelation> findAllByGroupCode(@Param("groupCode") String groupCode);
}