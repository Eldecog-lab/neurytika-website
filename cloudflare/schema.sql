CREATE TABLE IF NOT EXISTS daily_counts (
 day TEXT NOT NULL, branch TEXT NOT NULL, language TEXT NOT NULL,
 page TEXT NOT NULL, audience TEXT NOT NULL CHECK(audience IN ('unclassified','known_bot')),
 views INTEGER NOT NULL DEFAULT 0,
 PRIMARY KEY(day, branch, language, page, audience)
) WITHOUT ROWID;
