package com.kanban.security;

import com.kanban.exception.ForbiddenException;
import com.kanban.repository.BoardMemberRepository;
import org.springframework.stereotype.Component;

@Component
public class BoardAccessGuard {

    private final BoardMemberRepository boardMemberRepository;

    public BoardAccessGuard(BoardMemberRepository boardMemberRepository) {
        this.boardMemberRepository = boardMemberRepository;
    }

    // Throws 403 unless the given user is a member of the given board.
    public void requireMember(Long boardId, Long userId) {
        boolean isMember = boardMemberRepository.findByBoardIdAndUserId(boardId, userId).isPresent();
        if (!isMember) {
            throw new ForbiddenException("You are not a member of this board");
        }
    }
}
