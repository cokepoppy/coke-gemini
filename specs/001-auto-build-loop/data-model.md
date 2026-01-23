# Data Model: Auto Build Loop

## BuildLoop

- command (string)
- retryLimit (number)
- retryDelaySeconds (number)
- logPath (string)

## LogFile

- name (string)
- path (string)
- category (enum: build, frontend, backend)

## Validation Rules

- Retry limit must be >= 0.
- Log path must be writable.
