-- Following a person (cast or crew member) is a per-user edge with a snapshot so
-- the following list renders without calling TMDB. Additive: creates the table
-- only; existing accounts are untouched.

-- CreateTable
CREATE TABLE "person_follows" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "person_tmdb_id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "profile_path" TEXT,
    "department" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "person_follows_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "person_follows_user_id_created_at_idx" ON "person_follows"("user_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "person_follows_user_id_person_tmdb_id_key" ON "person_follows"("user_id", "person_tmdb_id");

-- AddForeignKey
ALTER TABLE "person_follows" ADD CONSTRAINT "person_follows_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
