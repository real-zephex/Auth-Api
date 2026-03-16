CREATE TABLE `users` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`email` text,
	`password` text,
	`timestamp` text DEFAULT 'Mon Mar 16 2026 21:26:05 GMT+0530 (India Standard Time)' NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);--> statement-breakpoint
CREATE UNIQUE INDEX `users_password_unique` ON `users` (`password`);