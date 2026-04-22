CREATE TABLE "shopify_shops" (
	"shop_domain" text PRIMARY KEY NOT NULL,
	"encrypted_access_token" text NOT NULL,
	"scope" text NOT NULL,
	"installed_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_poll_at" timestamp with time zone,
	"uninstalled_at" timestamp with time zone
);
