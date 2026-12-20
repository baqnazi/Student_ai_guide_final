-- Open the Query Tool in the student_ai_guide database before running this file.
BEGIN;

CREATE TABLE IF NOT EXISTS tools (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL CHECK (length(trim(name)) >= 2),
    category    VARCHAR(30) NOT NULL CHECK (category IN
                  ('chat-tools', 'study-tools', 'writing-tools', 'coding-tools')),
    kind        VARCHAR(30) NOT NULL CHECK (length(trim(kind)) > 0),
    description TEXT NOT NULL CHECK (length(trim(description)) BETWEEN 10 AND 300),
    url         TEXT UNIQUE NOT NULL CHECK (url ~* '^https?://[^[:space:]]+$'),
    image       TEXT,
    created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- A suggestion may refer to a tool that has never been in the catalogue.
CREATE TABLE IF NOT EXISTS suggestions (
    id         SERIAL PRIMARY KEY,
    full_name  VARCHAR(100) NOT NULL CHECK (length(trim(full_name)) >= 2),
    phone      VARCHAR(25) NOT NULL CHECK (length(trim(phone)) >= 11),
    email      VARCHAR(254) NOT NULL CHECK (position('@' in email) > 1),
    tool_name  VARCHAR(100) NOT NULL CHECK (length(trim(tool_name)) >= 2),
    tool_url   TEXT NOT NULL CHECK (tool_url ~* '^https?://[^[:space:]]+$'),
    category   VARCHAR(30) NOT NULL CHECK (category IN
                 ('chat-tools', 'study-tools', 'writing-tools', 'coding-tools', 'other')),
    message    TEXT NOT NULL CHECK (length(trim(message)) BETWEEN 10 AND 300),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

COMMIT;
