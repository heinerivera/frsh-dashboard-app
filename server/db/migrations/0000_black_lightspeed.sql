CREATE TABLE "financial_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entity_code" text NOT NULL,
	"location_id" uuid,
	"event_type" text NOT NULL,
	"amount" numeric(12, 2) NOT NULL,
	"currency" text NOT NULL,
	"occurred_at" timestamp with time zone NOT NULL,
	"external_ref" text,
	"memo" text,
	"source" text NOT NULL,
	"source_id" text,
	"source_ref" text,
	"ingested_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ingestion_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source" text NOT NULL,
	"event_type" text NOT NULL,
	"source_ref" text,
	"status" text NOT NULL,
	"row_count" integer,
	"bytes" integer,
	"actor" text,
	"error" text,
	"metadata" jsonb,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "inventory" (
	"sku" text NOT NULL,
	"location_id" uuid NOT NULL,
	"quantity" integer DEFAULT 0 NOT NULL,
	"health" text,
	"source" text NOT NULL,
	"source_id" text,
	"source_ref" text,
	"ingested_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "inventory_sku_location_id_pk" PRIMARY KEY("sku","location_id")
);
--> statement-breakpoint
CREATE TABLE "locations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"type" text NOT NULL,
	"currency" text NOT NULL,
	"timezone" text NOT NULL,
	"entity_code" text NOT NULL,
	"shopify_location_id" text,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "locations_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "orchestrator_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"timestamp" timestamp with time zone DEFAULT now() NOT NULL,
	"type" text NOT NULL,
	"message" text NOT NULL,
	"details" jsonb
);
--> statement-breakpoint
CREATE TABLE "products" (
	"sku" text PRIMARY KEY NOT NULL,
	"ref" integer NOT NULL,
	"name" text NOT NULL,
	"category" text NOT NULL,
	"color" text NOT NULL,
	"material" text NOT NULL,
	"unit_cost_eur" numeric(10, 2) NOT NULL,
	"retail_price_usd" numeric(10, 2) NOT NULL,
	"season" text NOT NULL,
	"launch_date" text NOT NULL,
	"lifecycle" text NOT NULL,
	"notes" text DEFAULT '' NOT NULL,
	"source" text NOT NULL,
	"source_id" text,
	"source_ref" text,
	"ingested_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "purchase_order_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_number" integer NOT NULL,
	"sku" text,
	"ref" text NOT NULL,
	"color" text NOT NULL,
	"product_name" text NOT NULL,
	"ordered_qty" integer DEFAULT 0 NOT NULL,
	"received_qty" integer DEFAULT 0 NOT NULL,
	"seeded_qty" integer DEFAULT 0 NOT NULL,
	"faulty_qty" integer DEFAULT 0 NOT NULL,
	"claim_status" text,
	"status" text NOT NULL,
	"source" text NOT NULL,
	"source_id" text,
	"source_ref" text,
	"ingested_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "purchase_orders" (
	"order_number" integer PRIMARY KEY NOT NULL,
	"supplier" text,
	"order_date" text,
	"ship_date" text,
	"status" text NOT NULL,
	"notes" text,
	"source" text NOT NULL,
	"source_id" text,
	"source_ref" text,
	"ingested_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sales" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"location_id" uuid NOT NULL,
	"sku" text,
	"sold_at" timestamp with time zone NOT NULL,
	"quantity" integer NOT NULL,
	"unit_price" numeric(10, 2) NOT NULL,
	"currency" text NOT NULL,
	"order_ref" text,
	"customer" text,
	"line_index" integer,
	"source" text NOT NULL,
	"source_id" text,
	"source_ref" text,
	"ingested_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"data" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "shopify_order_items_raw" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"shopify_order_id" text NOT NULL,
	"line_id" text NOT NULL,
	"sku" text,
	"qty" integer NOT NULL,
	"price" numeric(10, 2) NOT NULL,
	"currency" text
);
--> statement-breakpoint
CREATE TABLE "shopify_orders_raw" (
	"shopify_order_id" text PRIMARY KEY NOT NULL,
	"shop_domain" text NOT NULL,
	"number" text,
	"customer" text,
	"ordered_at" timestamp with time zone,
	"total" numeric(10, 2),
	"currency" text,
	"status" text,
	"payment_status" text,
	"shopify_location_id" text,
	"payload" jsonb NOT NULL,
	"webhook_topic" text,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "size_matrix" (
	"order_number" integer NOT NULL,
	"ref" integer NOT NULL,
	"color" text NOT NULL,
	"xs" integer DEFAULT 0 NOT NULL,
	"s" integer DEFAULT 0 NOT NULL,
	"m" integer DEFAULT 0 NOT NULL,
	"l" integer DEFAULT 0 NOT NULL,
	"xl" integer DEFAULT 0 NOT NULL,
	"xxl" integer DEFAULT 0 NOT NULL,
	"status" text,
	"ship_date" text,
	"source" text NOT NULL,
	"source_id" text,
	"source_ref" text,
	"ingested_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "size_matrix_order_number_ref_color_pk" PRIMARY KEY("order_number","ref","color")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"password_hash" text,
	"role" text DEFAULT 'viewer' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "financial_events" ADD CONSTRAINT "financial_events_location_id_locations_id_fk" FOREIGN KEY ("location_id") REFERENCES "public"."locations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory" ADD CONSTRAINT "inventory_sku_products_sku_fk" FOREIGN KEY ("sku") REFERENCES "public"."products"("sku") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory" ADD CONSTRAINT "inventory_location_id_locations_id_fk" FOREIGN KEY ("location_id") REFERENCES "public"."locations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchase_order_items" ADD CONSTRAINT "purchase_order_items_order_number_purchase_orders_order_number_fk" FOREIGN KEY ("order_number") REFERENCES "public"."purchase_orders"("order_number") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchase_order_items" ADD CONSTRAINT "purchase_order_items_sku_products_sku_fk" FOREIGN KEY ("sku") REFERENCES "public"."products"("sku") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales" ADD CONSTRAINT "sales_location_id_locations_id_fk" FOREIGN KEY ("location_id") REFERENCES "public"."locations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales" ADD CONSTRAINT "sales_sku_products_sku_fk" FOREIGN KEY ("sku") REFERENCES "public"."products"("sku") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shopify_order_items_raw" ADD CONSTRAINT "shopify_order_items_raw_shopify_order_id_shopify_orders_raw_shopify_order_id_fk" FOREIGN KEY ("shopify_order_id") REFERENCES "public"."shopify_orders_raw"("shopify_order_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "size_matrix" ADD CONSTRAINT "size_matrix_order_number_purchase_orders_order_number_fk" FOREIGN KEY ("order_number") REFERENCES "public"."purchase_orders"("order_number") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "finevents_source_idx" ON "financial_events" USING btree ("source","source_id");--> statement-breakpoint
CREATE INDEX "finevents_occurred_idx" ON "financial_events" USING btree ("occurred_at");--> statement-breakpoint
CREATE INDEX "finevents_entity_idx" ON "financial_events" USING btree ("entity_code");--> statement-breakpoint
CREATE INDEX "ingestion_log_status_idx" ON "ingestion_log" USING btree ("status");--> statement-breakpoint
CREATE INDEX "ingestion_log_started_idx" ON "ingestion_log" USING btree ("started_at");--> statement-breakpoint
CREATE INDEX "logs_timestamp_idx" ON "orchestrator_logs" USING btree ("timestamp");--> statement-breakpoint
CREATE UNIQUE INDEX "products_ref_color_idx" ON "products" USING btree ("ref","color");--> statement-breakpoint
CREATE UNIQUE INDEX "po_items_order_ref_color_idx" ON "purchase_order_items" USING btree ("order_number","ref","color");--> statement-breakpoint
CREATE UNIQUE INDEX "sales_source_line_idx" ON "sales" USING btree ("source","source_id","line_index");--> statement-breakpoint
CREATE INDEX "sales_sold_at_idx" ON "sales" USING btree ("sold_at");--> statement-breakpoint
CREATE INDEX "sales_location_idx" ON "sales" USING btree ("location_id");--> statement-breakpoint
CREATE INDEX "sales_sku_idx" ON "sales" USING btree ("sku");--> statement-breakpoint
CREATE INDEX "sessions_user_idx" ON "sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "sessions_expires_idx" ON "sessions" USING btree ("expires_at");--> statement-breakpoint
CREATE UNIQUE INDEX "shopify_items_order_line_idx" ON "shopify_order_items_raw" USING btree ("shopify_order_id","line_id");