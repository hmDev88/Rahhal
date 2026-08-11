-- CreateTable
CREATE TABLE "Place" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nameAr" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "region" TEXT NOT NULL,
    "latitude" REAL NOT NULL,
    "longitude" REAL NOT NULL,
    "image" TEXT NOT NULL,
    "estimatedCost" INTEGER NOT NULL,
    "visitDurationMinutes" INTEGER NOT NULL,
    "openingHours" TEXT NOT NULL,
    "accessibility" TEXT NOT NULL,
    "availability" TEXT NOT NULL,
    "sourceType" TEXT NOT NULL,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Trip" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "goal" TEXT NOT NULL,
    "pace" TEXT NOT NULL,
    "budget" TEXT NOT NULL,
    "companions" TEXT NOT NULL,
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,
    "estimatedCost" INTEGER NOT NULL,
    "totalDurationMinutes" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'active',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "TripStop" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tripId" TEXT NOT NULL,
    "placeId" TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    "arrivalTime" TEXT NOT NULL,
    "durationMinutes" INTEGER NOT NULL,
    "travelTimeMinutes" INTEGER NOT NULL,
    "estimatedCost" INTEGER NOT NULL,
    "reasonAr" TEXT NOT NULL,
    "reasonEn" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'scheduled',
    CONSTRAINT "TripStop_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "TripStop_placeId_fkey" FOREIGN KEY ("placeId") REFERENCES "Place" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "UserPreferences" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tripId" TEXT NOT NULL,
    "goal" TEXT NOT NULL,
    "interests" TEXT NOT NULL,
    "availableTime" TEXT NOT NULL,
    "budget" TEXT NOT NULL,
    "companions" TEXT NOT NULL,
    "pace" TEXT NOT NULL,
    "constraints" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "UserPreferences_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ContextSuggestion" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tripId" TEXT NOT NULL,
    "placeId" TEXT,
    "suggest" BOOLEAN NOT NULL,
    "distanceMinutes" INTEGER,
    "requiredTimeMinutes" INTEGER,
    "remainingTimeMinutes" INTEGER,
    "affectsNextStop" BOOLEAN,
    "goalMatch" BOOLEAN,
    "reasonAr" TEXT,
    "reasonEn" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ContextSuggestion_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ContextSuggestion_placeId_fkey" FOREIGN KEY ("placeId") REFERENCES "Place" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TripAdaptation" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tripId" TEXT NOT NULL,
    "affectedStopId" TEXT NOT NULL,
    "replacementPlaceId" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "impact" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'proposed',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "confirmedAt" DATETIME,
    CONSTRAINT "TripAdaptation_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "TripAdaptation_replacementPlaceId_fkey" FOREIGN KEY ("replacementPlaceId") REFERENCES "Place" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "Place_city_idx" ON "Place"("city");

-- CreateIndex
CREATE INDEX "Place_region_idx" ON "Place"("region");

-- CreateIndex
CREATE INDEX "Place_category_idx" ON "Place"("category");

-- CreateIndex
CREATE INDEX "Place_availability_idx" ON "Place"("availability");

-- CreateIndex
CREATE INDEX "TripStop_tripId_idx" ON "TripStop"("tripId");

-- CreateIndex
CREATE INDEX "TripStop_placeId_idx" ON "TripStop"("placeId");

-- CreateIndex
CREATE UNIQUE INDEX "TripStop_tripId_order_key" ON "TripStop"("tripId", "order");

-- CreateIndex
CREATE UNIQUE INDEX "UserPreferences_tripId_key" ON "UserPreferences"("tripId");

-- CreateIndex
CREATE INDEX "ContextSuggestion_tripId_idx" ON "ContextSuggestion"("tripId");

-- CreateIndex
CREATE INDEX "TripAdaptation_tripId_idx" ON "TripAdaptation"("tripId");

-- CreateIndex
CREATE INDEX "TripAdaptation_status_idx" ON "TripAdaptation"("status");
