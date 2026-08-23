CREATE TABLE `contact_rate_limits` (
	`ip_hash` text PRIMARY KEY NOT NULL,
	`window_start` text NOT NULL,
	`request_count` integer DEFAULT 0 NOT NULL,
	`last_fingerprint` text,
	`last_submitted_at` text
);
--> statement-breakpoint
CREATE INDEX `idx_inquiries_created_at` ON `inquiries` (`created_at`);--> statement-breakpoint
CREATE INDEX `idx_inquiries_handled_created` ON `inquiries` (`handled`,`created_at`);