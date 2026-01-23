# Data Model: One-Click Dev Setup

## RunScript

- name (string)
- description (string)
- ports (array of number)
- logFiles (array of string)
- commands (array of string)

## LogFile

- name (string)
- path (string)
- service (enum: frontend, backend)

## EnvConfig

- frontendEnvFile (string)
- backendEnvFile (string)
- requiredKeys (array of string)

## PortConfig

- frontendPort (number)
- backendPort (number)
- mysqlPort (number)

## Validation Rules

- Ports must be unique and valid (1-65535).
- Log files must be writable in logs/.
- Required env keys must be present before start.
