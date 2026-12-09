package com.kanban.dto;

import jakarta.validation.constraints.NotBlank;

public class BoardDtos {

    public record CreateBoardRequest(@NotBlank String name) {}

    public record CreateListRequest(@NotBlank String name) {}

    public record CreateCardRequest(@NotBlank String title, String description) {}

    public record UpdateCardRequest(String title, String description, Long assigneeId) {}

    public record MoveCardRequest(Long targetListId, Integer targetPosition) {}

    public record AddMemberRequest(@NotBlank String email) {}

    public record MemberResponse(Long userId, String email, String displayName) {}

    public record CardResponse(Long id, String title, String description, Integer position,
                                Long listId, Long assigneeId, String assigneeName) {}

    public record ListResponse(Long id, String name, Integer position, java.util.List<CardResponse> cards) {}

    public record BoardResponse(Long id, String name, Long ownerId,
                                 java.util.List<ListResponse> lists,
                                 java.util.List<MemberResponse> members) {}

    public record BoardSummary(Long id, String name, Long ownerId) {}
}
