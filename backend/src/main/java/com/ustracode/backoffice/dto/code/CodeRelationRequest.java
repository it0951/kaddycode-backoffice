package com.ustracode.backoffice.dto.code;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CodeRelationRequest {
    private Long parentCodeId;
    private Long childCodeId;
}