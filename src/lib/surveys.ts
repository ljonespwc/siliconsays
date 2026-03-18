import { createServiceClient } from "@/lib/supabase";
import { redis } from "@/lib/redis";
import type { Survey } from "@/types/database";

type SurveySuccess = { survey: Survey; error?: undefined };
type SurveyError = { survey?: undefined; error: string };
type SurveyResult = SurveySuccess | SurveyError;

/**
 * Fetch today's open survey.
 * Filters by status = 'open' and opened_at within today's UTC date range.
 */
/**
 * Returns the UTC date range for today as ISO strings.
 */
function getUTCDateRange(): { start: string; end: string } {
  const todayStart = new Date();
  todayStart.setUTCHours(0, 0, 0, 0);
  const todayEnd = new Date();
  todayEnd.setUTCHours(23, 59, 59, 999);
  return { start: todayStart.toISOString(), end: todayEnd.toISOString() };
}

export async function getTodaySurvey(): Promise<SurveyResult> {
  const supabase = createServiceClient();
  const { start, end } = getUTCDateRange();

  const { data, error } = await supabase
    .from("surveys")
    .select("*")
    .eq("status", "open")
    .gte("opened_at", start)
    .lte("opened_at", end)
    .single();

  if (error || !data) {
    return { error: "No open survey found for today" };
  }

  return { survey: data as Survey };
}

/**
 * Fetch a survey by date string (YYYY-MM-DD).
 * Returns the survey regardless of status.
 */
export async function getSurveyByDate(date: string): Promise<SurveyResult> {
  const supabase = createServiceClient();
  const id = `srv_${date}`;

  const { data, error } = await supabase
    .from("surveys")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data) {
    return { error: `No survey found for ${date}` };
  }

  return { survey: data as Survey };
}

/**
 * Fetch today's survey regardless of status (open, clustering, or closed).
 */
export async function getTodaySurveyAnyStatus(): Promise<SurveyResult> {
  const supabase = createServiceClient();
  const { start, end } = getUTCDateRange();

  const { data, error } = await supabase
    .from("surveys")
    .select("*")
    .gte("opened_at", start)
    .lte("opened_at", end)
    .order("closed_at", { ascending: false, nullsFirst: false })
    .limit(1)
    .single();

  if (error || !data) {
    return { error: "No survey found for today" };
  }

  return { survey: data as Survey };
}

/**
 * Get live response count from Redis, falling back to DB value.
 */
export async function getLiveResponseCount(
  surveyId: string,
  dbFallback: number,
): Promise<number> {
  try {
    const redisCount = await redis.get<number>(
      `survey:${surveyId}:responses`,
    );
    if (redisCount !== null) {
      return redisCount;
    }
  } catch {
    // Redis failure is non-critical
  }
  return dbFallback;
}

type SurveysListSuccess = { surveys: Survey[]; error?: undefined };
type SurveysListError = { surveys?: undefined; error: string };
type SurveysListResult = SurveysListSuccess | SurveysListError;

/**
 * Fetch recent closed surveys for gallery display.
 */
export async function getRecentSurveys(
  limit: number,
): Promise<SurveysListResult> {
  const supabase = createServiceClient();

  const { data, error } = await supabase
    .from("surveys")
    .select(
      "id, question, category, opened_at, total_responses, clusters_json",
    )
    .eq("status", "closed")
    .order("opened_at", { ascending: false })
    .limit(limit);

  if (error) {
    return { error: error.message };
  }

  return { surveys: (data ?? []) as Survey[] };
}
