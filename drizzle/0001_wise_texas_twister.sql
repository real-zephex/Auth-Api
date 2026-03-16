DROP INDEX "users_email_unique";--> statement-breakpoint
DROP INDEX "users_password_unique";--> statement-breakpoint
ALTER TABLE `users` ALTER COLUMN "email" TO "email" text NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);--> statement-breakpoint
CREATE UNIQUE INDEX `users_password_unique` ON `users` (`password`);--> statement-breakpoint
ALTER TABLE `users` ALTER COLUMN "password" TO "password" text NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ALTER COLUMN "timestamp" TO "timestamp" text NOT NULL DEFAULT 'Mon Mar 16 2026 21:42:01 GMT+0530 (India Standard Time)';