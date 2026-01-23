# Data Model: Multi-User Backend Access

## User

- id (string)
- email (string)
- display_name (string)
- avatar_url (string, optional)
- created_at (timestamp)
- updated_at (timestamp)

## Session

- id (string)
- user_id (string, foreign key to User)
- created_at (timestamp)
- expires_at (timestamp)
- revoked_at (timestamp, optional)

## Conversation

- id (string)
- user_id (string, foreign key to User)
- title (string)
- created_at (timestamp)
- updated_at (timestamp)

## Message

- id (string)
- conversation_id (string, foreign key to Conversation)
- role (enum: user, model)
- content (text)
- created_at (timestamp)

## Presentation

- id (string)
- user_id (string, foreign key to User)
- title (string)
- template_id (string)
- content_html (text)
- source (enum: generated, uploaded)
- created_at (timestamp)
- updated_at (timestamp)

## Validation Rules

- User email must be unique.
- Session expires_at must be in the future at creation time.
- Conversation and Presentation records must be owned by the requesting user.
- Presentation content_html must be non-empty and below size limits.

## Relationships

- User 1..* Session
- User 1..* Conversation
- Conversation 1..* Message
- User 1..* Presentation
