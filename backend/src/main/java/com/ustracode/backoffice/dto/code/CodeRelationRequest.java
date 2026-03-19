package com.ustracode.backoffice.dto.code;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CodeRelationRequest {

    private String parentGroupCode;
    private String parentCode;
    private String childGroupCode;
    private String childCode;
}