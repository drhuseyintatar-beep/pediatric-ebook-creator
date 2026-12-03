CREATE TABLE `ebooks` (
	`id` varchar(36) NOT NULL,
	`userId` int NOT NULL,
	`title` varchar(300) NOT NULL,
	`topic` varchar(300) NOT NULL,
	`language` varchar(8) NOT NULL,
	`ageGroup` varchar(16) NOT NULL,
	`style` varchar(32) NOT NULL,
	`complexity` varchar(32) NOT NULL,
	`visualLevel` varchar(32) NOT NULL,
	`contentLength` varchar(16) NOT NULL,
	`region` varchar(16) NOT NULL,
	`childName` varchar(100),
	`content` mediumtext NOT NULL,
	`wordCount` int NOT NULL DEFAULT 0,
	`medicallyReviewed` boolean NOT NULL DEFAULT false,
	`reviewedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `ebooks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `ebooks_user_created_idx` ON `ebooks` (`userId`,`createdAt`);