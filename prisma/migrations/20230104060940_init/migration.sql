/*
  Warnings:

  - You are about to drop the column `playlistId` on the `Media` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "Media" DROP CONSTRAINT "Media_playlistId_fkey";

-- AlterTable
ALTER TABLE "Media" DROP COLUMN "playlistId";

-- CreateTable
CREATE TABLE "_MediaToPlaylist" (
    "A" BIGINT NOT NULL,
    "B" BIGINT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "_MediaToPlaylist_AB_unique" ON "_MediaToPlaylist"("A", "B");

-- CreateIndex
CREATE INDEX "_MediaToPlaylist_B_index" ON "_MediaToPlaylist"("B");

-- AddForeignKey
ALTER TABLE "_MediaToPlaylist" ADD CONSTRAINT "_MediaToPlaylist_A_fkey" FOREIGN KEY ("A") REFERENCES "Media"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_MediaToPlaylist" ADD CONSTRAINT "_MediaToPlaylist_B_fkey" FOREIGN KEY ("B") REFERENCES "Playlist"("id") ON DELETE CASCADE ON UPDATE CASCADE;
