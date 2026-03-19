import api from './api';

export interface CodeRelationDto {
    id: number;
    parentGroupCode: string;
    parentCode: string;
    childGroupCode: string;
    childCode: string;
    parentGroupName: string;
    parentCodeName: string;
    childGroupName: string;
    childCodeName: string;
    createdAt: string;
}

export interface CodeRelationRequest {
    parentGroupCode: string;
    parentCode: string;
    childGroupCode: string;
    childCode: string;
}

export const codeRelationApi = {
    getAll: () =>
        api.get<CodeRelationDto[]>('/code-relations').then(r => r.data),

    getByGroupRelation: (parentGroupCode: string, childGroupCode: string) =>
        api.get<CodeRelationDto[]>('/code-relations/by-group', {
            params: { parentGroupCode, childGroupCode }
        }).then(r => r.data),

    getChildren: (parentGroupCode: string, parentCode: string) =>
        api.get<CodeRelationDto[]>('/code-relations/children', {
            params: { parentGroupCode, parentCode }
        }).then(r => r.data),

    create: (req: CodeRelationRequest) =>
        api.post<CodeRelationDto>('/code-relations', req).then(r => r.data),

    delete: (id: number) =>
        api.delete(`/code-relations/${id}`),
};