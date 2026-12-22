CREATE TABLE "lesson_completions" (
	"learner_id" uuid,
	"lesson_id" text,
	"completed_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "lesson_completions_pkey" PRIMARY KEY("learner_id","lesson_id")
);
--> statement-breakpoint
CREATE TABLE "quiz_attempts" (
	"learner_id" uuid,
	"attempt_id" uuid,
	"quiz_id" text NOT NULL,
	"score" integer NOT NULL,
	"total" integer NOT NULL,
	"completed_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "quiz_attempts_pkey" PRIMARY KEY("learner_id","attempt_id")
);
