CREATE TABLE `cargos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nome` varchar(128) NOT NULL,
	`nivel` int NOT NULL,
	`descricao` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `cargos_id` PRIMARY KEY(`id`),
	CONSTRAINT `cargos_nome_unique` UNIQUE(`nome`)
);
--> statement-breakpoint
CREATE TABLE `forum_posts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`topico_id` int NOT NULL,
	`user_id` int NOT NULL,
	`conteudo` longtext NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `forum_posts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `forum_topicos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`titulo` varchar(255) NOT NULL,
	`descricao` text,
	`categoria` enum('anuncios','discussoes_gerais','casos_juridicos','suporte') NOT NULL,
	`user_id` int NOT NULL,
	`views_count` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `forum_topicos_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `historico_cargos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`cargo_anterior_id` int,
	`cargo_novo_id` int NOT NULL,
	`data_mudanca` timestamp NOT NULL DEFAULT (now()),
	`responsavel_id` int,
	`motivo` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `historico_cargos_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `mensagens_privadas` (
	`id` int AUTO_INCREMENT NOT NULL,
	`remetente_id` int NOT NULL,
	`destinatario_id` int NOT NULL,
	`conteudo` longtext NOT NULL,
	`lido` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `mensagens_privadas_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `nick` varchar(64) NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `habboId` varchar(64) NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `avatarUrl` text;--> statement-breakpoint
ALTER TABLE `users` ADD `senhaHash` varchar(255);--> statement-breakpoint
ALTER TABLE `users` ADD `cargoId` int;--> statement-breakpoint
ALTER TABLE `users` ADD `isActive` boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD CONSTRAINT `users_nick_unique` UNIQUE(`nick`);--> statement-breakpoint
ALTER TABLE `users` ADD CONSTRAINT `users_habboId_unique` UNIQUE(`habboId`);--> statement-breakpoint
ALTER TABLE `users` DROP COLUMN `name`;