package com.kanban.model;

import jakarta.persistence.*;

@Entity
@Table(name = "cards")
public class Card {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(length = 2000)
    private String description;

    @Column(nullable = false)
    private Integer position;

    @ManyToOne
    @JoinColumn(name = "list_id", nullable = false)
    private BoardList list;

    @ManyToOne
    @JoinColumn(name = "assignee_id")
    private User assignee;

    public Card() {}

    public Card(String title, String description, Integer position, BoardList list) {
        this.title = title;
        this.description = description;
        this.position = position;
        this.list = list;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Integer getPosition() { return position; }
    public void setPosition(Integer position) { this.position = position; }

    public BoardList getList() { return list; }
    public void setList(BoardList list) { this.list = list; }

    public User getAssignee() { return assignee; }
    public void setAssignee(User assignee) { this.assignee = assignee; }
}
