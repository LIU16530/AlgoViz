-- CreateTable
CREATE TABLE "sys_user" (
    "user_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "username" TEXT NOT NULL,
    "email" TEXT,
    "password" TEXT NOT NULL,
    "role" INTEGER NOT NULL DEFAULT 1,
    "avatar" TEXT,
    "last_login_time" DATETIME,
    "create_time" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "update_time" DATETIME,
    "is_delete" INTEGER NOT NULL DEFAULT 0
);

-- CreateTable
CREATE TABLE "algorithm_template" (
    "template_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "algorithm_type" INTEGER NOT NULL,
    "algorithm_name" TEXT NOT NULL,
    "algorithm_code" TEXT NOT NULL,
    "template_code" TEXT NOT NULL,
    "description" TEXT,
    "difficulty" INTEGER NOT NULL DEFAULT 1,
    "create_time" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "update_time" DATETIME,
    "is_delete" INTEGER NOT NULL DEFAULT 0
);

-- CreateTable
CREATE TABLE "user_code_record" (
    "record_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user_id" INTEGER NOT NULL,
    "template_id" INTEGER NOT NULL,
    "user_code" TEXT NOT NULL,
    "save_name" TEXT,
    "description" TEXT,
    "is_public" INTEGER NOT NULL DEFAULT 0,
    "like_count" INTEGER NOT NULL DEFAULT 0,
    "create_time" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "update_time" DATETIME,
    "is_delete" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "user_code_record_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "sys_user" ("user_id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "user_code_record_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "algorithm_template" ("template_id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "teacher_case" (
    "case_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user_id" INTEGER NOT NULL,
    "template_id" INTEGER NOT NULL,
    "case_name" TEXT NOT NULL,
    "category" TEXT,
    "custom_config" TEXT NOT NULL,
    "custom_code" TEXT,
    "teaching_notes" TEXT,
    "create_time" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "update_time" DATETIME,
    "is_delete" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "teacher_case_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "sys_user" ("user_id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "teacher_case_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "algorithm_template" ("template_id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "share_link" (
    "share_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "case_id" INTEGER NOT NULL,
    "share_code" TEXT NOT NULL,
    "visit_count" INTEGER NOT NULL DEFAULT 0,
    "last_visit_time" DATETIME,
    "total_duration" INTEGER NOT NULL DEFAULT 0,
    "create_time" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expire_time" DATETIME,
    "is_valid" INTEGER NOT NULL DEFAULT 1,
    CONSTRAINT "share_link_case_id_fkey" FOREIGN KEY ("case_id") REFERENCES "teacher_case" ("case_id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "visit_log" (
    "log_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "share_id" INTEGER NOT NULL,
    "ip_address" TEXT,
    "user_agent" TEXT,
    "visit_time" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "duration" INTEGER,
    CONSTRAINT "visit_log_share_id_fkey" FOREIGN KEY ("share_id") REFERENCES "share_link" ("share_id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "sys_user_username_key" ON "sys_user"("username");

-- CreateIndex
CREATE UNIQUE INDEX "sys_user_email_key" ON "sys_user"("email");

-- CreateIndex
CREATE INDEX "sys_user_role_idx" ON "sys_user"("role");

-- CreateIndex
CREATE UNIQUE INDEX "algorithm_template_algorithm_code_key" ON "algorithm_template"("algorithm_code");

-- CreateIndex
CREATE INDEX "algorithm_template_algorithm_type_idx" ON "algorithm_template"("algorithm_type");

-- CreateIndex
CREATE INDEX "user_code_record_user_id_idx" ON "user_code_record"("user_id");

-- CreateIndex
CREATE INDEX "user_code_record_template_id_idx" ON "user_code_record"("template_id");

-- CreateIndex
CREATE INDEX "user_code_record_is_public_idx" ON "user_code_record"("is_public");

-- CreateIndex
CREATE INDEX "teacher_case_user_id_idx" ON "teacher_case"("user_id");

-- CreateIndex
CREATE INDEX "teacher_case_template_id_idx" ON "teacher_case"("template_id");

-- CreateIndex
CREATE INDEX "teacher_case_category_idx" ON "teacher_case"("category");

-- CreateIndex
CREATE UNIQUE INDEX "share_link_share_code_key" ON "share_link"("share_code");

-- CreateIndex
CREATE INDEX "share_link_case_id_idx" ON "share_link"("case_id");

-- CreateIndex
CREATE INDEX "visit_log_share_id_idx" ON "visit_log"("share_id");

-- CreateIndex
CREATE INDEX "visit_log_visit_time_idx" ON "visit_log"("visit_time");
