/*
  Warnings:

  - You are about to drop the `_MediaToPlaylist` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "_MediaToPlaylist" DROP CONSTRAINT "_MediaToPlaylist_A_fkey";

-- DropForeignKey
ALTER TABLE "_MediaToPlaylist" DROP CONSTRAINT "_MediaToPlaylist_B_fkey";

-- AlterTable
ALTER TABLE "Playlist" ADD COLUMN     "items" BIGINT[];

-- DropTable
DROP TABLE "_MediaToPlaylist";
