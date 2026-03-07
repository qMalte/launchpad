CREATE TABLE `build_number_log` (
	`id` int AUTO_INCREMENT NOT NULL,
	`project_id` int NOT NULL,
	`previous_build_number` int NOT NULL,
	`new_build_number` int NOT NULL,
	`incremented_at` timestamp(3) NOT NULL DEFAULT (now()),
	`client_info` text,
	CONSTRAINT `build_number_log_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `config` (
	`id` int AUTO_INCREMENT NOT NULL,
	`uuid` varchar(36) NOT NULL,
	`tag` varchar(100) NOT NULL,
	`content` json NOT NULL,
	`user_id` varchar(36) NOT NULL,
	`created_at` timestamp(3) NOT NULL DEFAULT (now()),
	`updated_at` timestamp(3) NOT NULL DEFAULT (now()),
	CONSTRAINT `config_id` PRIMARY KEY(`id`),
	CONSTRAINT `config_uuid_tag_unique` UNIQUE(`uuid`,`tag`)
);
--> statement-breakpoint
CREATE TABLE `project` (
	`id` int AUTO_INCREMENT NOT NULL,
	`uuid` varchar(36) NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`build_number` int NOT NULL DEFAULT 0,
	`parent_id` int,
	`user_id` varchar(36) NOT NULL,
	`created_at` timestamp(3) NOT NULL DEFAULT (now()),
	`updated_at` timestamp(3) NOT NULL DEFAULT (now()),
	CONSTRAINT `project_id` PRIMARY KEY(`id`),
	CONSTRAINT `project_uuid_unique` UNIQUE(`uuid`)
);
--> statement-breakpoint
CREATE TABLE `release` (
	`id` int AUTO_INCREMENT NOT NULL,
	`uuid` varchar(36) NOT NULL,
	`name` varchar(255),
	`version` varchar(50) NOT NULL,
	`notes` text,
	`user_id` varchar(36) NOT NULL,
	`created_at` timestamp(3) NOT NULL DEFAULT (now()),
	`updated_at` timestamp(3) NOT NULL DEFAULT (now()),
	CONSTRAINT `release_id` PRIMARY KEY(`id`),
	CONSTRAINT `release_uuid_unique` UNIQUE(`uuid`)
);
--> statement-breakpoint
CREATE TABLE `release_project` (
	`id` int AUTO_INCREMENT NOT NULL,
	`release_id` int NOT NULL,
	`project_id` int NOT NULL,
	`created_at` timestamp(3) NOT NULL DEFAULT (now()),
	CONSTRAINT `release_project_id` PRIMARY KEY(`id`),
	CONSTRAINT `release_project_unique` UNIQUE(`release_id`,`project_id`)
);
--> statement-breakpoint
ALTER TABLE `build_number_log` ADD CONSTRAINT `build_number_log_project_id_project_id_fk` FOREIGN KEY (`project_id`) REFERENCES `project`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `config` ADD CONSTRAINT `config_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `project` ADD CONSTRAINT `project_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `release` ADD CONSTRAINT `release_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `release_project` ADD CONSTRAINT `release_project_release_id_release_id_fk` FOREIGN KEY (`release_id`) REFERENCES `release`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `release_project` ADD CONSTRAINT `release_project_project_id_project_id_fk` FOREIGN KEY (`project_id`) REFERENCES `project`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `build_number_log_projectId_idx` ON `build_number_log` (`project_id`);--> statement-breakpoint
CREATE INDEX `config_userId_idx` ON `config` (`user_id`);--> statement-breakpoint
CREATE INDEX `config_uuid_idx` ON `config` (`uuid`);--> statement-breakpoint
CREATE INDEX `project_userId_idx` ON `project` (`user_id`);--> statement-breakpoint
CREATE INDEX `project_parentId_idx` ON `project` (`parent_id`);--> statement-breakpoint
CREATE INDEX `project_uuid_idx` ON `project` (`uuid`);--> statement-breakpoint
CREATE INDEX `release_userId_idx` ON `release` (`user_id`);--> statement-breakpoint
CREATE INDEX `release_uuid_idx` ON `release` (`uuid`);--> statement-breakpoint
CREATE INDEX `release_project_releaseId_idx` ON `release_project` (`release_id`);--> statement-breakpoint
CREATE INDEX `release_project_projectId_idx` ON `release_project` (`project_id`);